import { pilot, type Scenario } from './scenario.js';
import type { TestCaseModel } from './validate.js';

// Rubrica local do protocolo. Aplicada apenas depois da validação estrutural.
export function evaluatePilot(scenario: Scenario, result: TestCaseModel) {
  if (scenario.id !== pilot) throw new Error('Rubrica exclusiva do piloto.');
  const errors: string[] = [];
  if (scenario.title !== result.testCase) errors.push('Título divergente.');
  if (result.modules.length !== scenario.urls.length) errors.push('Quantidade de visitas divergente.');
  const observed: string[] = [];
  for (const [index, module] of result.modules.entries()) {
    if (module.url !== scenario.urls[index]) errors.push(`URL divergente na visita ${index + 1}.`);
    for (const { step } of module.execution_steps) {
      observed.push(step.trim().replace(/^\d+\.\s+/, ''));
      const expectedVisit = observed.length <= 4 ? 0 : 1;
      if (index !== expectedVisit) errors.push(`Posição ${observed.length} na visita incorreta.`);
    }
  }
  const counts = scenario.steps.map(step => observed.filter(text => text === step).length);
  const missing = counts.flatMap((count, i) => count === 0 ? [i + 1] : []);
  const duplicated = counts.flatMap((count, i) => count > 1 ? [i + 1] : []);
  const extra = observed.filter(text => !scenario.steps.includes(text)).length;
  if (observed.length !== scenario.steps.length || observed.some((step, i) => step !== scenario.steps[i])) {
    errors.push('Sequência ou texto dos passos divergente.');
  }
  return {
    passed: errors.length === 0, errors, missing, duplicated, extra,
    coverage: (counts.length - missing.length) / counts.length,
    checksCovered: [3, 5, 8].filter(number => counts[number - 1] > 0),
    purposeReview: 'pending',
  };
}
