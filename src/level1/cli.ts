import { run } from './run.js';

async function main() {
  const args = process.argv.slice(2);
  const mode = args[0] ?? '--dry-run';
  if (args.length > 1 || !['--dry-run', '--simulate', '--live'].includes(mode)) {
    throw new Error('Uso: npm run level1 -- [--dry-run | --simulate | --live]');
  }
  if (mode === '--live') {
    const { createAnthropicProvider } = await import('../llm/anthropic.js');
    return run({ mode: 'live', provider: createAnthropicProvider() });
  }
  return run({ mode: mode === '--simulate' ? 'simulate' : 'dry-run' });
}

main().then(({ directory, metrics }) => {
  console.log(`Modo: ${metrics.mode} | Estado: ${metrics.status} | Pasta: ${directory}`);
  if (metrics.status === 'invalid' || metrics.status === 'provider_error') process.exitCode = 1;
}).catch((error: unknown) => {
  const safe = error instanceof Error && /^(Uso:|Configure ANTHROPIC_API_KEY)/.test(error.message);
  console.error(safe ? error.message :
    'Falha na preparação ou gravação. Confira Git, materiais locais, permissões e configuração do modo selecionado.');
  process.exitCode = 1;
});
