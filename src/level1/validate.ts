export interface ExecutionStepModel {
  step: string;
  extracted_data: [];
}

export interface ModuleModel {
  url: string;
  purpose: string;
  execution_steps: ExecutionStepModel[];
}

export interface TestCaseModel {
  testCase: string;
  modules: ModuleModel[];
}

export type Validation =
  | { valid: true; value: TestCaseModel }
  | { valid: false; kind: 'invalid_json' | 'invalid_structure' | 'incomplete'; errors: string[] };

export function validate(raw: string): Validation {
  let candidate: unknown;
  try {
    candidate = JSON.parse(raw);
  } catch {
    return { valid: false, kind: 'invalid_json', errors: ['JSON inválido ou texto adicional.'] };
  }

  const errors: string[] = [];
  function fields(value: unknown, path: string, keys: string[]): value is Record<string, unknown> {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
      errors.push(path + ': objeto esperado.');
      return false;
    }
    for (const key of keys) {
      if (!Object.hasOwn(value, key)) errors.push(path + '.' + key + ': campo obrigatório ausente.');
    }
    if (Object.keys(value).some(key => !keys.includes(key))) errors.push(path + ': campo inesperado.');
    return true;
  }

  function nonEmpty(value: unknown, path: string): value is string {
    if (typeof value === 'string' && value.trim()) return true;
    errors.push(path + ': texto não vazio esperado.');
    return false;
  }

  function list(value: unknown, path: string): value is unknown[] {
    if (Array.isArray(value) && value.length) return true;
    errors.push(path + ': lista não vazia esperada.');
    return false;
  }

  if (fields(candidate, '$', ['testCase', 'modules'])) {
    nonEmpty(candidate.testCase, '$.testCase');
    if (list(candidate.modules, '$.modules')) {
      candidate.modules.forEach((module, index) => {
        const path = `$.modules[${index}]`;
        if (!fields(module, path, ['url', 'purpose', 'execution_steps'])) return;
        if (nonEmpty(module.url, path + '.url') &&
            (!/^https?:\/\//.test(module.url) || !URL.canParse(module.url))) {
          errors.push(path + '.url: URL HTTP ou HTTPS completa esperada.');
        }
        nonEmpty(module.purpose, path + '.purpose');
        if (!list(module.execution_steps, path + '.execution_steps')) return;
        module.execution_steps.forEach((step, i) => {
          const stepPath = `${path}.execution_steps[${i}]`;
          if (!fields(step, stepPath, ['step', 'extracted_data'])) return;
          nonEmpty(step.step, stepPath + '.step');
          if (!Array.isArray(step.extracted_data) || step.extracted_data.length !== 0) {
            errors.push(stepPath + '.extracted_data: lista vazia obrigatória.');
          }
        });
      });
    }
  }
  if (errors.length) return { valid: false, kind: 'invalid_structure', errors };
  return { valid: true, value: candidate as TestCaseModel };
}
