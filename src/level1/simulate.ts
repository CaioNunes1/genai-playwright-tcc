import type { Generation } from '../llm/provider.js';
import { pilot, type Scenario } from './scenario.js';
import type { TestCaseModel } from './validate.js';

// Simulação determinística derivada exclusivamente da descrição limpa do piloto.
export function simulate(scenario: Scenario): Generation {
  if (scenario.id !== pilot) throw new Error('Simulação disponível apenas para o piloto.');
  const example: TestCaseModel = {
    testCase: scenario.title,
    modules: scenario.urls.map((url, i) => ({
      url,
      purpose: i === 0 ? 'Open the login page from home' : 'Verify the invalid login error',
      execution_steps: scenario.steps.slice(i * 4, (i + 1) * 4)
        .map(step => ({ step, extracted_data: [] })),
    })),
  };
  return {
    text: JSON.stringify(example), complete: true, stopReason: null, model: null,
    inputTokens: null, outputTokens: null, cacheReadTokens: null, cacheWriteTokens: null,
  };
}
