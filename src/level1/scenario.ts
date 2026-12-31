import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const pilot = 'App1-TestCase3';
export const templatePath = 'prompts/level-1/modularization-v1.txt';

export interface Scenario {
  id: string;
  source: string;
  urls: string[];
  title: string;
  steps: string[];
}

export function readScenario(id: string): Scenario {
  const match = /^App([12])-TestCase([1-6])$/.exec(id);
  if (!match) throw new Error('ID fora do catálogo.');
  const application = match[1] === '1' ? 'automation-exercise' : 'projeto-cinema';
  const source = readFileSync(join('dataset', application, id + '.feature'), 'utf8');
  const [header, blank, heading, ...lines] = source.trimEnd().split(/\r?\n/);
  const title = /^Test Case \d+: (.+)$/.exec(heading)?.[1].trim();
  if (!header.startsWith('urls = ') || blank !== '' || !title || !lines.length) {
    throw new Error('Cabeçalho ou descrição inválida.');
  }
  const urls: unknown = JSON.parse(header.slice('urls = '.length));
  if (!Array.isArray(urls) || !urls.length ||
      !urls.every(url => typeof url === 'string' && /^https?:\/\//.test(url) && URL.canParse(url))) {
    throw new Error('Lista de URLs inválida.');
  }
  const steps = lines.map((line, index) => {
    const prefix = `${index + 1}. `;
    if (!line.startsWith(prefix) || !line.slice(prefix.length).trim()) {
      throw new Error(`Passo inválido ou conteúdo residual na linha ${index + 4}.`);
    }
    return line.slice(prefix.length).trim();
  });
  return { id, source, urls, title, steps };
}

export function composePrompt(scenario: Scenario) {
  const template = readFileSync(templatePath, 'utf8');
  const parts = template.split('{Test_Case}');
  if (parts.length !== 2) throw new Error('O template exige exatamente um marcador de cenário.');
  return { template, prompt: parts[0] + scenario.source + parts[1] };
}
