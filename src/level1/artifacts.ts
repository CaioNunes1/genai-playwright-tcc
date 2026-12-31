import { execFileSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export function sha256(text: string) {
  return createHash('sha256').update(text).digest('hex');
}

export function versions() {
  const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim();
  const revisions = git('ls-tree', 'HEAD', 'references/genia-original',
    'references/genia-platform', 'applications/projeto-cinema');
  const files = readdirSync('src', { recursive: true, encoding: 'utf8' })
    .filter(file => file.endsWith('.ts')).sort();
  const code = files.map(file => [file.replaceAll('\\', '/'), sha256(readFileSync(join('src', file), 'utf8'))]);
  return {
    node: process.version, commit: git('rev-parse', 'HEAD'), sourceSha256: sha256(JSON.stringify(code)),
    submodules: Object.fromEntries(revisions.split('\n').map(line => {
      const [entry, path] = line.split('\t');
      return [path, entry.split(' ')[2]];
    })),
  };
}

export function createRun(root: string, mode: string, id: string) {
  const runId = randomUUID();
  const parent = join(root, mode);
  mkdirSync(parent, { recursive: true });
  const run = join(parent, runId);
  mkdirSync(run);
  const directory = join(run, id);
  mkdirSync(directory);

  function save(file: string, value: unknown) {
    const content = typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '\n';
    writeFileSync(join(directory, file), content, { flag: 'wx' });
  }
  return { runId, directory, save };
}
