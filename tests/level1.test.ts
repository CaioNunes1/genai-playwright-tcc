import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { sha256 } from '../src/level1/artifacts.js';
import { evaluatePilot } from '../src/level1/evaluate.js';
import { run } from '../src/level1/run.js';
import { composePrompt, pilot, readScenario } from '../src/level1/scenario.js';
import { simulate } from '../src/level1/simulate.js';
import { validate, type TestCaseModel } from '../src/level1/validate.js';

const root = mkdtempSync(join(tmpdir(), 'genia-level1-'));
after(() => rmSync(root, { recursive: true, force: true }));
const scenario = readScenario(pilot);
const simulated = simulate(scenario);
function sample(): TestCaseModel {
  return JSON.parse(simulated.text);
}

test('o piloto fornece o único bloco interpolado e preserva URLs e passos', () => {
  assert.equal(scenario.steps.length, 8);
  assert.deepEqual(scenario.urls, ['http://automationexercise.com', 'https://automationexercise.com/login']);
  assert.throws(() => readScenario('../App1-TestCase3'));
  const { template, prompt } = composePrompt(scenario);
  assert.equal(prompt.replace(scenario.source, '{Test_Case}'), template);
  assert.equal(prompt.split(scenario.source).length, 2);
  assert(!prompt.includes(simulated.text));
  assert(!template.includes(scenario.title));
});

test('dry-run padrão salva a mensagem e não processa resposta', async () => {
  const { directory, metrics } = await run({ mode: 'dry-run', root });
  const config = JSON.parse(readFileSync(join(directory, 'config.json'), 'utf8'));
  assert.equal(config.promptSha256, sha256(composePrompt(scenario).prompt));
  assert.equal(metrics.status, 'prepared');
  assert.equal(metrics.validationSuccess, null);
  assert(!existsSync(join(directory, 'raw.txt')));
});

test('JSON válido, simulação identificada, fidelidade dos bytes e diretórios exclusivos', async () => {
  const text = ' \n' + simulated.text + '\n';
  const first = await run({ root, mode: 'simulate', mock: () => ({ ...simulated, text }) });
  const second = await run({ root, mode: 'simulate' });
  assert.notEqual(first.directory, second.directory);
  assert.equal(readFileSync(join(first.directory, 'raw.txt'), 'utf8'), text);
  assert.deepEqual(JSON.parse(readFileSync(join(first.directory, 'validated.json'), 'utf8')), sample());
  const evaluation = JSON.parse(readFileSync(join(first.directory, 'evaluation.json'), 'utf8'));
  assert.equal(evaluation.passed, true);
  assert.equal(evaluation.coverage, 1);
  const metrics = JSON.parse(readFileSync(join(first.directory, 'metrics.json'), 'utf8'));
  assert.equal(metrics.mode, 'simulate');
  assert.equal(metrics.validationSuccess, true);
  for (const key of ['model', 'generationMs', 'inputTokens', 'outputTokens', 'estimatedCost']) {
    assert.equal(metrics[key], null);
  }
});

for (const [label, text] of [
  ['JSON truncado', simulated.text.slice(0, -1)],
  ['Markdown sem reparo automático', '```json\n' + simulated.text + '\n```'],
  ['texto residual', simulated.text + ' fim'],
]) {
  test(label, () => {
    const result = validate(text);
    assert(!result.valid);
    assert.equal(result.kind, 'invalid_json');
  });
}

const mutations: [string, (data: TestCaseModel) => void, string][] = [
  ['campo ausente', data => { Reflect.deleteProperty(data, 'testCase'); }, '$.testCase'],
  ['campo inesperado', data => { Object.assign(data.modules[0], { other: true }); }, '$.modules[0]'],
  ['módulos vazios', data => { data.modules = []; }, '$.modules'],
  ['estrutura incorreta', data => { Object.assign(data, { modules: {} }); }, '$.modules'],
  ['tipo incorreto', data => { Object.assign(data.modules[0], { purpose: 7 }); }, '.purpose'],
  ['URL relativa', data => { data.modules[0].url = '/login'; }, '.url'],
  ['passo em branco', data => { data.modules[0].execution_steps[0].step = ' '; }, '.step'],
  ['lista de passos vazia', data => { data.modules[0].execution_steps = []; }, '.execution_steps'],
  ['extracted_data ausente', data => {
    Reflect.deleteProperty(data.modules[0].execution_steps[0], 'extracted_data');
  }, '.extracted_data'],
  ['extracted_data preenchido', data => {
    Object.assign(data.modules[0].execution_steps[0], { extracted_data: [{}] });
  }, '.extracted_data'],
];
for (const [label, mutate, path] of mutations) {
  test(label, () => {
    const data = sample();
    mutate(data);
    const result = validate(JSON.stringify(data));
    assert(!result.valid);
    assert.equal(result.kind, 'invalid_structure');
    assert(result.errors.some(message => message.includes(path)));
  });
}

test('perdas, repetições, inversões e fronteiras incorretas passam pela estrutura e falham na avaliação', () => {
  const mutations = [
    (data: TestCaseModel) => data.modules[0].execution_steps.splice(2, 1),
    (data: TestCaseModel) => data.modules[0].execution_steps.push(data.modules[0].execution_steps[0]),
    (data: TestCaseModel) => data.modules[1].execution_steps.reverse(),
    (data: TestCaseModel) => data.modules[1].execution_steps.unshift(data.modules[0].execution_steps.pop()!),
    (data: TestCaseModel) => { data.modules[0].url = scenario.urls[1]; },
  ];
  for (const mutate of mutations) {
    const data = sample();
    mutate(data);
    const validation = validate(JSON.stringify(data));
    assert(validation.valid);
    assert.equal(evaluatePilot(scenario, validation.value).passed, false);
  }
});

test('uma omissão é registrada separadamente do sucesso estrutural', async () => {
  const data = sample();
  data.modules[1].execution_steps.pop();
  const { directory, metrics } = await run({
    mode: 'simulate', root, mock: () => ({ ...simulated, text: JSON.stringify(data) }),
  });
  assert.equal(metrics.validationSuccess, true);
  const evaluation = JSON.parse(readFileSync(join(directory, 'evaluation.json'), 'utf8'));
  assert.deepEqual(evaluation.missing, [8]);
  assert.equal(evaluation.coverage, 7 / 8);
  assert.deepEqual(evaluation.checksCovered, [3, 5]);
  assert.equal(evaluation.passed, false);
});

test('falhas de JSON, estrutura e interrupção preservam resposta sem criar validated.json', async () => {
  for (const [text, kind] of [['{', 'invalid_json'], ['{}', 'invalid_structure'], [simulated.text, 'incomplete']]) {
    const { directory, metrics } = await run({
      mode: 'simulate', root, mock: () => ({ ...simulated, text, complete: kind !== 'incomplete' }),
    });
    assert.equal(metrics.validationSuccess, false);
    assert.equal(metrics.validationFailure, kind);
    assert.equal(readFileSync(join(directory, 'raw.txt'), 'utf8'), text);
    assert(existsSync(join(directory, 'validation.json')));
    assert(!existsSync(join(directory, 'validated.json')));
    assert(!existsSync(join(directory, 'evaluation.json')));
  }
});

test('falha de comunicação é registrada uma única vez sem propagar dados do erro', async () => {
  let calls = 0;
  const { directory, metrics } = await run({
    mode: 'simulate', root, mock: async () => {
      calls++;
      throw new Error('informação reservada');
    },
  });
  assert.equal(calls, 1);
  assert.equal(metrics.status, 'provider_error');
  assert.equal(metrics.validationSuccess, null);
  assert(!readFileSync(join(directory, 'failure.json'), 'utf8').includes('reservada'));
  assert(!existsSync(join(directory, 'raw.txt')));
});

test('falha de gravação interrompe a rodada antes da geração', async () => {
  const file = join(root, 'occupied');
  writeFileSync(file, 'preservar');
  let called = false;
  await assert.rejects(run({ mode: 'simulate', root: file, mock: () => {
    called = true;
    return simulated;
  } }));
  assert.equal(called, false);
  assert.equal(readFileSync(file, 'utf8'), 'preservar');
});
