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

Preencha localmente `ANTHROPIC_API_KEY` e `LLM_MODEL` com a chave e o identificador exato do modelo autorizado. O modelo inicial informado é Claude Haiku 5.5. O Git ignora `.env`. O programa [anthropic.ts](src/llm/anthropic.ts) executa um teste de conexão faturável ao ser carregado. Seu limite de 50 tokens se aplica ao teste de conexão. Reserve chamadas para rodadas autorizadas.

## Estado do projeto

| Caminho | Uso |
| --- | --- |
| [dataset](dataset/README.md) | Catálogo, IDs, procedência, divergências e descrições em inglês |
| [prompts](prompts/README.md) | Modelos textuais dos autores, isolados por versão |
| [scripts/check-materials.mjs](scripts/check-materials.mjs) | Conferência local dos materiais e revisões |
| [docs/nivel-1.md](docs/nivel-1.md) | Plano do piloto, critérios de aceitação e medições |
| [AGENTS.md](AGENTS.md) | Contexto e regras de trabalho para futuras sessões |

O projeto usa CommonJS, TypeScript, tsx, Playwright Test, dotenv e o SDK da Anthropic. O lockfile fixa as dependências. A configuração TypeScript dedicada, o pipeline do Nível 1 e a suíte Playwright estão pendentes. O comando `npm test` ainda é o padrão de inicialização do npm. A validação disponível nesta fase é a conferência dos materiais.

## Referências e perguntas de pesquisa

- Júnior, Valejo, Valverde-Rebaza e Neves. *GenIA-E2ETest: A Generative AI-Based Approach for End-to-End Test Automation*. SBES 2025. O fluxo usa modularização, extração e refinamento de UI e geração para Robot Framework com SeleniumLibrary. [Artigo local](references/genia-original/GenIA-E2ETest.pdf) · [Artefato](references/genia-original/README.md)
- Júnior, Amaro, Ferreira e Neves. *GenIA-E2ETest: A Generative AI-Based Platform for End-to-End Test Automation*. O README do artefato informa aceite na trilha de ferramentas do SBES 2026. A plataforma inclui validação, execução e refatoração, com Playwright e TypeScript no catálogo. [Artigo local](references/genia-platform/GenIA-E2ETest-Platform.pdf) · [Catálogo](references/genia-platform/backend/domain/frameworks.py)

O estudo pretende medir a preservação de passos e contexto entre níveis, comparar formas de localizar elementos e quantificar o esforço de adaptação. O [plano experimental](docs/nivel-1.md) distingue métricas de geração das métricas que exigem execução repetida de scripts.
