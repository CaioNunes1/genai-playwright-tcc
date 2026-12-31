# Orientações permanentes da pesquisa

TCC de Ciência da Computação da UFRPE — **Adaptação e Avaliação da Abordagem GenIA-E2ETest para Geração de Testes End-to-End com Playwright e TypeScript**. Escreva documentação em português e preserve o idioma dos materiais de pesquisa.

## Escopo

1. Modularizar o cenário por página em JSON, mantendo ações, verificações e ordem.
2. Extrair e refinar elementos da interface.
3. Gerar testes com Playwright e TypeScript.

A etapa atual implementa o Nível 1. O piloto é `App1-TestCase3` (TC03 do AutomationExercise). Siga [o protocolo](docs/nivel-1.md) antes de ampliar o conjunto ou iniciar outros níveis. Prefira módulos pequenos em TypeScript e validações locais determinísticas.

## Integridade experimental

- Trate `references/genia-original`, `references/genia-platform` e `applications/projeto-cinema` como somente leitura. Use os commits fixados. Registre qualquer mudança de versão e seu impacto antes de atualizar cópias.
- Leia apenas o cenário selecionado em `dataset/automation-exercise/` ou `dataset/projeto-cinema/`. Use o nome completo do arquivo como chave, inclusive no caso do filtro por estado. Consulte [a procedência](dataset/README.md).
- Nunca injete JSONs, respostas, seletores, scripts ou resultados dos autores em prompts, exemplos, testes de regressão ou critérios de correção. Evite incluir diretórios inteiros no contexto do modelo. Derive os critérios do texto de entrada independentemente.
- Preserve prompts de referência e licenças. Versione adaptações separadamente. Não altere passos, URLs ou mensagens silenciosamente. Diferencie uma variante do cenário de uma nova repetição experimental.
- Mantenha saídas próprias em `runs/<modo>/<run-id>/<id>/`, fora do corpus. Registre entradas, versões, parâmetros, falhas, intervenções e dados de medição. Nunca invente casos, respostas ou resultados.
- Execute `node scripts/check-materials.mjs` na raiz após mudanças nos materiais. O verificador acessa as fontes para auditoria e deve ficar fora da geração.

## Credenciais e execução

- Preserve o `.env` local. Não leia nem imprima segredos. Use somente nomes de variáveis em exemplos e exclua chaves, cabeçalhos e dados pessoais dos logs.
- Exija autorização explícita para chamadas pagas, inclusive testes de conexão, repetições e correções automáticas. Apenas `--live` ativa a integração no CLI. Mantenha as importações livres de efeitos de rede. Use `npm run level1`, `npm run level1 -- --simulate`, `npm test` e `npm run typecheck` para conferências locais.
- A configuração inicial informada é Claude Haiku 5.5 via Anthropic. Registre o identificador efetivo de cada execução. Mantenha o piloto local independente de credenciais e de navegador.

## Avaliação

Considere a abordagem do SBES 2025 e a plataforma de 2026, que já suporta Playwright e TypeScript. Investigue preservação de contexto, localização semântica e avaliação controlada. Meça correção, completude, esforço de adaptação, robustez, flakiness, tempo, tokens e custo conforme a fase. Distinga evidência de inspeção estática, execução observada e hipóteses.
