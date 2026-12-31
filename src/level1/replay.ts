import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { extractAnthropicText, type AnthropicResponse } from '../llm/anthropic-response.js';
import { createRun, sha256, versions } from './artifacts.js';
import { validateAndSave } from './run.js';
import { pilot, readScenario } from './scenario.js';

export function replay(sourceRunId: string, root = 'runs') {
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(sourceRunId)) {
    throw new Error('Identificador inválido.');
  }
  const scenario = readScenario(pilot);
  const source = join(root, 'live', sourceRunId, pilot);
  const read = (file: string) => readFileSync(join(source, file), 'utf8');
  const config = JSON.parse(read('config.json'));
  const original = JSON.parse(read('metrics.json'));
  const body = read('response.json');
  const response: AnthropicResponse = JSON.parse(body);
  const result = extractAnthropicText(response);
  if (config.runId !== sourceRunId || original.runId !== sourceRunId ||
      config.mode !== 'live' || config.provider !== 'anthropic' || config.scenarioId !== pilot ||
      original.stopReason !== response.stop_reason || sha256(scenario.source) !== config.scenarioSha256 ||
      sha256(read('prompt.txt')) !== config.promptSha256 || result.text !== read('raw.txt')) {
    throw new Error('Divergência nos artefatos de origem.');
  }

  const { directory, runId, save } = createRun(root, 'replay', pilot);
  const startedAt = new Date().toISOString();
  save('config.json', {
    runId, mode: 'replay', startedAt, scenarioId: pilot, versions: versions(),
    sourceRunId, sourceMode: 'live', sourceVersions: config.versions,
    scenarioSha256: config.scenarioSha256, promptSha256: config.promptSha256,
    responseSha256: sha256(body), rawSha256: sha256(result.text),
    blockTypes: response.content.map(block => block.type), stopReason: response.stop_reason,
    originalStatus: original.status, originalValidationFailure: original.validationFailure,
  });
  const validation = validateAndSave(scenario, result, save);
  const metrics = {
    runId, startedAt, mode: 'replay', scenarioId: pilot, sourceRunId,
    status: validation.valid ? 'validated' : 'invalid',
    validationSuccess: validation.valid,
    validationFailure: validation.valid ? null : validation.kind,
    generationMs: null, inputTokens: null, outputTokens: null, estimatedCost: null,
  };
  save('metrics.json', metrics);
  return { directory, metrics };
}

if (require.main === module) {
  try {
    if (process.argv.length !== 3) throw new Error('Informe somente o UUID de origem.');
    const { directory, metrics } = replay(process.argv[2]);
    console.log(`Reavaliação local | Estado: ${metrics.status} | Pasta: ${directory}`);
    if (!metrics.validationSuccess) process.exitCode = 1;
  } catch {
    // O erro de leitura ou de parse pode conter partes do corpo original.
    console.error('Falha na reavaliação. Confira o UUID, a integridade dos arquivos e as permissões locais.');
    process.exitCode = 1;
  }
}
