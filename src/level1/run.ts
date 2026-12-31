import { performance } from 'node:perf_hooks';
import type { Generation, Provider } from '../llm/provider.js';
import { createRun, sha256, versions } from './artifacts.js';
import { estimateCost } from './cost.js';
import { evaluatePilot } from './evaluate.js';
import { composePrompt, pilot, readScenario, templatePath, type Scenario } from './scenario.js';
import { simulate } from './simulate.js';
import { validate, type Validation } from './validate.js';

type Options = (
  | { mode: 'dry-run' }
  | { mode: 'simulate'; mock?: (scenario: Scenario) => Generation | Promise<Generation> }
  | { mode: 'live'; provider: Provider }
) & { root?: string };

const maxTokens = 4096;

export async function run(options: Options = { mode: 'dry-run' }) {
  const start = performance.now();
  const startedAt = new Date().toISOString();
  const scenario = readScenario(pilot);
  const { template, prompt } = composePrompt(scenario);
  const { mode } = options;
  const provider = options.mode === 'live' ? options.provider : null;
  const { runId, directory, save } = createRun(options.root ?? 'runs', mode, scenario.id);
  const config = {
    runId, startedAt, mode, scenarioId: scenario.id, versions: versions(),
    scenarioSha256: sha256(scenario.source), templatePath, templateSha256: sha256(template),
    promptSha256: sha256(prompt), role: 'user',
    provider: provider?.name ?? null, requestedModel: provider?.model ?? null,
    sdkVersion: provider?.sdkVersion ?? null, maxTokens: provider ? maxTokens : null,
    retries: 0,
  };
  save('config.json', config);
  save('prompt.txt', prompt);

  let generationMs: number | null = null;
  let result: Generation | undefined;
  function finish(status: 'prepared' | 'provider_error' | 'invalid' | 'validated', validation: Validation | null) {
    const metrics = {
      runId, startedAt, mode, scenarioId: scenario.id, status,
      provider: config.provider, requestedModel: config.requestedModel, model: result?.model ?? null,
      stopReason: result?.stopReason ?? null,
      inputTokens: result?.inputTokens ?? null, outputTokens: result?.outputTokens ?? null,
      cacheReadTokens: result?.cacheReadTokens ?? null, cacheWriteTokens: result?.cacheWriteTokens ?? null,
      generationMs, totalMs: performance.now() - start,
      ...estimateCost(config.provider, result),
      validationSuccess: validation?.valid ?? null,
      validationFailure: validation && !validation.valid ? validation.kind : null,
    };
    save('metrics.json', metrics);
    return { directory, metrics };
  }
  if (options.mode === 'dry-run') return finish('prepared', null);

  try {
    if (options.mode === 'simulate') {
      result = await (options.mock ?? simulate)(scenario);
    } else {
      const before = performance.now();
      try {
        result = await options.provider.generate(prompt, maxTokens);
      } finally {
        generationMs = performance.now() - before;
      }
    }
  } catch {
    // Erros do SDK podem conter cabeçalhos e dados sensíveis.
    save('failure.json', { stage: 'provider', reason: 'generation_failed' });
    return finish('provider_error', null);
  }

  save('raw.txt', result.text);
  if (result.response !== undefined) save('response.json', result.response);
  const validation = validateAndSave(scenario, result, save);
  return finish(validation.valid ? 'validated' : 'invalid', validation);
}

export function validateAndSave(
  scenario: Scenario,
  result: Pick<Generation, 'text' | 'complete'>,
  save: ReturnType<typeof createRun>['save'],
) {
  const validation: Validation = result.complete
    ? validate(result.text)
    : { valid: false, kind: 'incomplete', errors: ['Parada inesperada, bloco incompatível ou texto ausente.'] };
  if (!validation.valid) {
    save('validation.json', validation);
    return validation;
  }
  save('validated.json', validation.value);
  save('validation.json', { valid: true, errors: [] });
  save('evaluation.json', evaluatePilot(scenario, validation.value));
  return validation;
}
