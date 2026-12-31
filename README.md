# GenIA-E2ETest com Playwright e TypeScript

TCC de Ciência da Computação da UFRPE — **Adaptação e Avaliação da Abordagem GenIA-E2ETest para Geração de Testes End-to-End com Playwright e TypeScript**.

O trabalho investiga como preservar o contexto dos cenários ao modularizá-los em JSON, identificar elementos da interface e gerar testes E2E. A base experimental tem seis cenários do [AutomationExercise](https://automationexercise.com) e seis do Projeto Cinema. O primeiro piloto será o login inválido do AutomationExercise, com oito passos.

## Configuração local

Use Git com submódulos e Node.js com npm. O verificador usa `Dirent.parentPath` e pode ser executado com Node 22.14 ou superior. A preparação foi conferida com Node 26.3.0.

```sh
git clone --recurse-submodules https://github.com/CaioNunes1/genai-playwright-tcc.git
cd genai-playwright-tcc
npm ci
git submodule status
node scripts/check-materials.mjs
```

Em um clone existente com submódulos pendentes, execute `git submodule update --init --recursive` na raiz. Use os commits fixados pelo projeto. O verificador depende apenas de Node e Git, lê os objetos Git locais e confere 12 entradas, 20 prompts e três licenças. Para recriar somente cópias ausentes, use `node scripts/check-materials.mjs --create`. Arquivos divergentes interrompem a conferência.

O preparo dos materiais dispensa API, navegadores e aplicações em execução. Para uma futura etapa E2E, instale o Chromium com `npx playwright install chromium`. O Cinema usa Vite em `http://localhost:5173/`. Quando necessário, prepare uma cópia de trabalho separada no commit indicado no [catálogo](dataset/README.md) e execute nela `npm ci` e `npm run dev -- --port 5173 --strictPort`.

### Configuração opcional da Anthropic

Se precisar configurar o acesso no PowerShell, preserve qualquer arquivo existente.

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Preencha localmente `ANTHROPIC_API_KEY` e `LLM_MODEL` com a chave e o identificador exato do modelo autorizado. O Git ignora `.env` e `runs/`. Somente o modo `--live` carrega a configuração da Anthropic. A importação do adaptador é livre de chamadas.

## Nível 1 — Modularização de cenários

Execute os comandos na raiz do clone Git após `npm ci`. O piloto usa [App1-TestCase3.feature](dataset/automation-exercise/App1-TestCase3.feature). O preparo e a simulação local funcionam sem chave, navegador ou acesso ao site.

| Comando | Efeito |
| --- | --- |
| `npm run level1` ou `npm run level1 -- --dry-run` | Prepara o prompt e salva configuração e métricas locais. Encerra em `prepared`. |
| `npm run level1 -- --simulate` | Processa uma resposta determinística construída localmente a partir do texto do piloto e grava os artefatos. |
| `npm run level1:replay -- <uuid>` | Reavalia offline uma resposta Anthropic arquivada do piloto. Grava o diagnóstico em uma nova pasta `runs/replay/`. |
| `npm test` | Exercita o leitor, composição, validação, avaliação, persistência e falhas com dados simulados em pasta temporária. |
| `npm run typecheck` | Verifica os tipos TypeScript de código e testes. |
| `node scripts/check-materials.mjs` | Audita as entradas e os materiais de referência nos commits fixados. |

### Geração após autorização

Antes da rodada, revise o `prompt.txt` do modo padrão e defina modelo, orçamento e autorização para **uma chamada**. O comando a seguir ativa a API paga, com limite de 4.096 tokens de saída e zero novas tentativas automáticas.

```sh
npm run level1 -- --live
```

O limite de saída controla tokens gerados. O orçamento financeiro é conferido pelo pesquisador antes da chamada. Cada nova execução com `--live` requer autorização. Falhas do provedor e respostas inválidas retornam código de saída 1. Os diagnósticos de comunicação omitem o conteúdo das exceções do SDK.

### Reavaliação local de uma geração

Para reproduzir a análise do primeiro TC03, execute na raiz do projeto com os artefatos locais disponíveis.

```sh
npm run level1:replay -- 838dfc99-4861-4e14-b3e1-a7406ea2ec0d
```

O comando lê `runs/live/<uuid>/App1-TestCase3/` e confere o vínculo com o cenário, o hash da mensagem original e a igualdade exata entre o texto extraído de `response.json` e `raw.txt`. A única mensagem processada é a resposta salva. O processo dispensa credenciais e usa o mesmo extrator e validador da geração.

A pasta `runs/replay/<novo-uuid>/App1-TestCase3/` guarda a procedência em `config.json`, a decisão estrutural em `validation.json` e o estado em `metrics.json`. Quando a estrutura passa, também grava `validated.json` e `evaluation.json`. O corpo integral continua em `live`. Para análise estatística, associe a revisão à geração por `sourceRunId` e contabilize tempo de geração, tokens e custo uma única vez na tentativa de origem. Consulte o [registro da correção do TC03](docs/nivel-1.md#reavaliação-offline-do-tc03).

### Artefatos por execução

Cada tentativa recebe um UUID exclusivo em `runs/<modo>/<uuid>/App1-TestCase3/`. As pastas `dry-run`, `simulate` e `live` identificam a origem. Use apenas `live` nas análises experimentais. A escrita exclusiva protege arquivos anteriores. Uma tentativa sem `metrics.json` final deve ser tratada como incompleta.

| Arquivo | Conteúdo e condição |
| --- | --- |
| `config.json` e `prompt.txt` | Configuração antes da geração, versões, SHA-256 do código, cenário, template e mensagem, além da mensagem exata |
| `raw.txt` | Texto original recebido, inclusive JSON inválido, comentários ou truncamento |
| `response.json` | Corpo da resposta retornada pelo SDK quando disponível, incluindo blocos e uso |
| `validation.json` | Resultado estrutural, com caminhos dos campos divergentes quando aplicável |
| `validated.json` | Objeto reserializado apenas após validação estrutural bem-sucedida. O texto original permanece em `raw.txt` |
| `evaluation.json` | Comparação independente de título, visitas, URLs, passos, ordem, omissões, repetições e verificações. O sentido de cada `purpose` requer revisão humana |
| `failure.json` | Falha de comunicação ou geração, quando ocorrer |
| `metrics.json` | Identificação, data UTC, modo, modelos solicitado e retornado, tokens, motivo de parada, tempo, custo e estado da validação |

O estado `validated` indica conformidade estrutural. Verifique `evaluation.json` para a fidelidade ao texto e a divisão entre páginas. O avaliador aceita numeração inicial e espaços periféricos ao comparar passos. Uma paráfrase pode falhar nessa comparação literal. Só a resposta bruta preserva a formatação original.

`totalMs` mede o intervalo local até a preparação das métricas. `generationMs` mede a chamada ao provedor, incluindo o tempo até uma falha. Em modos locais, modelo, tokens, latência de geração e custo ficam `null`. O registro de falha do provedor deixa `validationSuccess` em `null` quando falta resposta para validar.

O [cálculo de custo](src/level1/cost.ts) usa tarifas verificadas em USD por milhão de tokens do modelo retornado. O catálogo começa vazio. Registre provedor, identificador exato, fonte, data de conferência e preços antes de estimar. A ausência de tarifa, uso desconhecido ou cache sem preço aplicável produz `estimatedCost: null` e uma justificativa. Preserve os registros de falhas e mantenha intervenções manuais em arquivo próprio na pasta da rodada.

## Estado do projeto

| Caminho | Uso |
| --- | --- |
| [dataset](dataset/README.md) | Catálogo, IDs, procedência, divergências e descrições em inglês |
| [prompts](prompts/README.md) | Modelos textuais dos autores, isolados por versão |
| [scripts/check-materials.mjs](scripts/check-materials.mjs) | Conferência local dos materiais e revisões |
| [docs/nivel-1.md](docs/nivel-1.md) | Plano do piloto, critérios de aceitação e medições |
| [AGENTS.md](AGENTS.md) | Contexto e regras de trabalho para futuras sessões |
| [src/level1](src/level1) | Leitura e composição (`scenario.ts`), execução (`cli.ts`, `run.ts`), simulação, validação, avaliação, persistência e custo |
| [src/llm](src/llm) | Contrato independente do fornecedor e adaptador Anthropic com inicialização sob demanda |
| [tests/level1.test.ts](tests/level1.test.ts) | Testes locais com o executor nativo de Node e tsx |

O projeto usa CommonJS, TypeScript, tsx, Playwright Test, dotenv e o SDK da Anthropic. O lockfile fixa as dependências. A execução e a rubrica estão restritas ao piloto do AutomationExercise. Os níveis 2 e 3 dependem da revisão experimental.

## Referências e perguntas de pesquisa

- Júnior, Valejo, Valverde-Rebaza e Neves. *GenIA-E2ETest: A Generative AI-Based Approach for End-to-End Test Automation*. SBES 2025. O fluxo usa modularização, extração e refinamento de UI e geração para Robot Framework com SeleniumLibrary. [Artigo local](references/genia-original/GenIA-E2ETest.pdf) · [Artefato](references/genia-original/README.md)
- Júnior, Amaro, Ferreira e Neves. *GenIA-E2ETest: A Generative AI-Based Platform for End-to-End Test Automation*. O README do artefato informa aceite na trilha de ferramentas do SBES 2026. A plataforma inclui validação, execução e refatoração, com Playwright e TypeScript no catálogo. [Artigo local](references/genia-platform/GenIA-E2ETest-Platform.pdf) · [Catálogo](references/genia-platform/backend/domain/frameworks.py)

O estudo pretende medir a preservação de passos e contexto entre níveis, comparar formas de localizar elementos e quantificar o esforço de adaptação. O [plano experimental](docs/nivel-1.md) distingue métricas de geração das métricas que exigem execução repetida de scripts.
