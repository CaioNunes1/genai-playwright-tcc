import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
const create = process.argv[2] === '--create';
const original = 'references/genia-original';
const platform = 'references/genia-platform';
const revisions = {
  [original]: '813e798a3a33c026d18428224622f4a7cbce1f75',
  [platform]: '48cad9d065a36e1e2e6b79c62f31e6ece9407e86',
  'applications/projeto-cinema': '0d73bda657ae8351d84d78a870f5428f3e8c379b',
};

function git(repo, ...args) {
  return execFileSync('git', ['-C', repo, ...args]);
}

function blob(repo, path) {
  return git(repo, 'cat-file', 'blob', `${revisions[repo]}:${path}`);
}

function check(path, bytes) {
  if (create && !existsSync(path)) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, bytes, { flag: 'wx' });
  }
  assert(readFileSync(path).equals(bytes), `Conteúdo divergente em ${path}`);
}

function checkFiles(directory, expected) {
  const actual = readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter(entry => !entry.isDirectory())
    .map(entry => entry.parentPath + '/' + entry.name)
    .map(path => path.replaceAll('\\', '/'));
  assert.deepEqual(actual.sort(), expected.slice().sort(), directory);
}

for (const [repo, revision] of Object.entries(revisions)) {
  assert.equal(git(repo, 'rev-parse', 'HEAD').toString().trim(), revision, repo);
}

check('dataset/LICENSE', blob(original, 'LICENSE'));
const scenarios = [];
for (const [app, directory] of [[1, 'automation-exercise'], [2, 'projeto-cinema']]) {
  for (let number = 1; number <= 6; number++) {
    const name = `App${app}-TestCase${number}.feature`;
    const path = `dataset/${directory}/${name}`;
    const source = blob(original, 'TestCaseExamples/' + name).toString('utf8');
    // Apenas o primeiro bloco do TC03. Preservar os espaços e a quebra final.
    const input = name === 'App1-TestCase3.feature'
      ? source.split('\n').slice(0, 11).join('\n') + '\n'
      : source;
    const lines = input.trimEnd().split('\n');
    const urls = JSON.parse(lines[0].replace(/^urls = /, ''));
    assert(urls.length && urls.every(url => /^https?:\/\//.test(url)), name);
    assert.equal(lines[1], '', name);
    assert.match(lines[2], /^Test Case \d+: .+$/);
    const steps = lines.slice(3);
    assert(steps.length > 0 && steps.every((step, i) => step.startsWith(`${i + 1}. `)), name);
    check(path, Buffer.from(input));
    scenarios.push(path);
  }
  checkFiles('dataset/' + directory, scenarios.filter(path => path.startsWith('dataset/' + directory + '/')));
}

let promptCount = 0;
for (const [repo, folder] of [[original, 'Prompts'], [platform, 'backend/prompts']]) {
  const paths = git(repo, 'ls-tree', '-r', '--name-only', revisions[repo], folder)
    .toString().trimEnd().split('\n');
  const destination = 'prompts/reference/' + repo.split('/')[1];
  const copies = ['LICENSE', ...paths].map(path => {
    const copy = destination + '/' + path;
    check(copy, blob(repo, path));
    return copy;
  });
  checkFiles(destination, copies);
  promptCount += paths.length;
}
console.log(`Verificados ${scenarios.length} cenários, ${promptCount} prompts e 3 licenças.`);
