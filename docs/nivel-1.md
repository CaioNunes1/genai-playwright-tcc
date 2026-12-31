# Plano incremental do Nível 1

**Pergunta do piloto** — A modularização do [TC03 do AutomationExercise](../dataset/automation-exercise/App1-TestCase3.feature) em JSON preserva os oito passos, sua ordem, os textos de verificação e as duas URLs originais?

O piloto servirá para desenvolver e depurar o método. Identificar esse caso separadamente na avaliação dos 12 cenários, pois o desenvolvimento usa conhecimento prévio dele.

## Contrato proposto

Adotar o vocabulário dos [prompts de estruturação](../prompts/README.md). Guardar o ID do arquivo e a numeração dos passos nos metadados locais para rastrear cada item até o trecho de origem.

| Campo | Regra de aceitação no piloto |
| --- | --- |
| `testCase` | Título original em inglês após o prefixo numérico |
| `modules` | Lista ordenada de visitas, com duas entradas para o piloto |
| `url` | URL declarada para a visita, preservando esquema, caminho e barra final |
| `purpose` | Descrição não vazia do papel da página, com revisão humana da coerência |
| `execution_steps` | Lista ordenada e não vazia por módulo |
| `step` | Texto de um passo original. Remover apenas numeração e espaços periféricos para comparar |
| `extracted_data` | Lista vazia em cada passo |

Exigir um único objeto JSON com os tipos e campos acima. Identificar texto extra, blocos Markdown, campos imprevistos e truncamento. Preservar a resposta bruta. Registrar cada reparo como nova tentativa.

### Critérios derivados da descrição

- **Página inicial** — `http://automationexercise.com`, passos 1–4. Vincular o lançamento à primeira página. O clique em `Signup / Login` encerra o módulo de origem.
- **Login** — `https://automationexercise.com/login`, passos 5–8. Manter a verificação do formulário, o preenchimento de credenciais incorretas, o envio e a mensagem literal `Your email or password is incorrect!`.
- Exigir os oito passos uma única vez, em ordem. Preservar as verificações 3, 5 e 8. Rejeitar credenciais concretas inventadas, ações adicionais ou localizadores. O cenário omite valores de e-mail e senha.

Manter a divisão esperada, a contagem esperada e a rubrica de correção fora da mensagem enviada ao modelo. Esses critérios são exclusivos do avaliador.

## Ordem de implementação

1. **Leitor local.** Criar `src/level1/scenario.ts`. Resolver o ID em uma lista fechada de arquivos do catálogo. Ler um único UTF-8, separar cabeçalho, título e passos, preservar a ordem e URLs repetidas. Recusar texto residual ou mais de uma descrição. Conferir o piloto e depois a leitura dos demais arquivos offline.
2. **Contrato e verificação.** Em `src/level1/validate.ts`, separar a validação estrutural em tempo de execução da comparação com o cenário. Derivar testes do próprio texto usando remoção, duplicação e inversão de passos em memória. Restringir essas mutações aos testes locais. Conferir a divisão de páginas mesmo quando o JSON é válido.
3. **Prompt e simulação local.** Versionar uma adaptação em `prompts/level-1/`. Preservar as URLs fornecidas, explicitar a fronteira de navegação e exigir o texto dos passos. Montar a mensagem apenas com o template e o cenário. Conferir o conteúdo, calcular seu SHA-256 e encerrar antes de carregar o cliente. Esse será o modo padrão.
4. **Adaptador e registro.** Extrair uma função assíncrona em `src/llm/` com cliente inicializado sob demanda. Isolar o teste de conexão existente antes de reutilizá-lo. Em `src/level1/run.ts`, coordenar leitura, mensagem, chamada opcional, validação e gravação. Testar offline falha de rede simulada, truncamento e falha de escrita. Desativar novas tentativas automáticas e preservar execuções anteriores.
5. **Primeira geração autorizada.** Definir modelo, limite de saída, parâmetros aceitos, teto de custo e número de chamadas. Com autorização explícita, executar uma tentativa para `App1-TestCase3`. Cronometrar a chamada e a rodada separadamente. Armazenar a resposta, validar e revisar o propósito dos módulos. Interromper ao atingir o limite aprovado.
6. **Congelamento e extensão.** Registrar decisões do piloto antes de aplicar o mesmo protocolo aos demais casos. Definir previamente o tratamento de páginas sem URL declarada e visitas repetidas, em particular App1-TestCase5 e App1-TestCase6. Permitir que uma URL reapareça em outra visita. Marcar incertezas sem inventar rotas. Manter as duas aplicações e os dois TC03 identificados separadamente.

## Registro de cada tentativa

Criar um diretório exclusivo em `runs/<modo>/<run-id>/<id>/` por tentativa. Gravar a configuração antes da chamada, depois a resposta bruta, o JSON validado quando disponível e o relatório de verificação. Preservar tentativas interrompidas com estado incompleto.

### Decisões de implementação do piloto

- A versão [modularization-v1](../prompts/level-1/modularization-v1.txt) usa o template de 2025 como referência. O [histórico de adaptações](../prompts/README.md) explica as mudanças. O formato de transporte é uma mensagem de usuário e a validação ocorre localmente, após a resposta. Essa condição deve ser identificada nas comparações com a implementação Python.
- A simulação produz um objeto determinístico derivado do texto do TC03. Ela verifica o encadeamento de leitura, armazenamento, validação e avaliação. Excluir `simulate` e `dry-run` dos denominadores de desempenho do modelo.
- Na primeira rodada autorizada, o adaptador solicita até 4.096 tokens de saída e deixa os demais parâmetros de amostragem nos padrões do provedor. Registrar o modelo retornado, revisar o teto financeiro previamente e contabilizar uma tentativa por execução. A restrição de tamanho é uma decisão do piloto sujeita a revisão após observar o motivo de parada.
- A validação estrutural exige os campos do esquema, objetos sem campos extras, textos e listas de módulos e passos não vazios, URLs HTTP(S) completas e listas de extração vazias. Respostas truncadas, mesmo que contenham JSON analisável, ficam registradas como incompletas. A avaliação textual e o parecer humano sobre `purpose` são independentes.
- Revisar `raw.txt`, `validated.json` e `evaluation.json` após a geração autorizada. Anotar a coerência dos propósitos, intervenções e minutos de revisão em `review.md` da mesma rodada. A ausência da revisão mantém o parecer humano pendente.

### Dados a registrar

- Registrar ID, horário UTC, versão do código, revisões dos submódulos, versões de Node e SDK, hashes da entrada, do template e da mensagem enviada.
- Anotar provedor, modelo solicitado e retornado, parâmetros efetivos, limite de saída, motivo de parada, duração em ms e estado da tentativa.
- Separar tokens de entrada e saída, leitura e escrita de cache quando disponíveis, tarifário com data, moeda e custo calculado por categoria. Marcar valores indisponíveis como ausentes. Registrar falhas e cobranças associadas a cada tentativa.
- Guardar diagnóstico automático, revisão humana, tempo de correção e alterações manuais. Manter o original separado de qualquer versão corrigida. Excluir credenciais e cabeçalhos de autenticação.

## Reavaliação offline do TC03

Em 31/12/2026 a primeira geração de `App1-TestCase3` com `claude-haiku-5-5` terminou em `end_turn`. O envelope continha `thinking` seguido de `text`. A condição anterior exigia que todos os blocos fossem textuais. O bloco auxiliar fez a geração receber `complete: false`. O pipeline gravou `invalid` e `incomplete` antes de analisar o JSON. O texto extraído coincidiu integralmente com `raw.txt`.

O [extrator compartilhado](../src/llm/anthropic-response.ts) exige `end_turn` e pelo menos um texto com conteúdo. Ele aceita `thinking` e `redacted_thinking` como auxiliares, lê apenas o campo `text` dos blocos textuais e concatena esses trechos em ordem sem separadores. A conferência de espaços em branco serve apenas para detectar ausência de texto. O validador recebe o texto integral. Outras paradas, inclusive recusa e limite de tokens, bem como chamadas de ferramentas e blocos desconhecidos, continuam classificadas como `incomplete`. Um texto completo com sintaxe inválida segue para `invalid_json`. Não há reparo de JSON.

| Registro | Identificador | Resultado |
| --- | --- | --- |
| Geração original em `runs/live/` | `838dfc99-4861-4e14-b3e1-a7406ea2ec0d` | `invalid` com `incomplete` na regra anterior |
| Reavaliação em `runs/replay/` | `d6446c6c-c9f9-443e-8f90-594b1edf43d0` | `validated`, com aprovação na rubrica automática |

A reavaliação encontrou dois módulos com quatro passos cada, cobertura de 8/8, verificações 3, 5 e 8 e todas as listas `extracted_data` vazias. A sequência, as URLs e as fronteiras passaram na conferência. A revisão humana de `purpose` permanece pendente. O erro observado pertence ao tratamento local do envelope. A revisão mantém a mesma unidade experimental e o mesmo texto gerado.

O [comando de reavaliação](../src/level1/replay.ts) registra o UUID de origem, as versões de código, os tipos dos blocos, a classificação anterior e os hashes SHA-256 do cenário, mensagem, resposta e texto bruto. Os valores de consumo pertencem exclusivamente à geração original. Contar essa geração uma vez e identificar a mudança de regra ao relatar a validade estrutural. A reavaliação usa os dados arquivados e mantém as métricas de geração em `null`.

## Medições e decisão de avanço

| Dimensão | Medição proposta |
| --- | --- |
| Estrutura | Fração das tentativas com JSON analisável e fração que satisfaz o contrato, incluindo falhas no denominador |
| Completude | Passos de origem cobertos ao menos uma vez / passos de origem. Contar duplicações, omissões e acréscimos à parte. Medir também a cobertura das verificações |
| Correção | Conferir sequência, URL atribuída a cada passo, fronteiras e propósito. Registrar erros de conteúdo mesmo com JSON válido |
| Adaptação | Minutos ativos e quantidade de intervenções por caso, distinguindo mudanças de prompt, de saída e de ambiente |
| Eficiência | Tempo de geração, tempo total, tokens por categoria e custo por tentativa e por caso aceito, incluindo falhas e novas tentativas |

Avançar para uma rodada maior após validar localmente os materiais, demonstrar que o leitor e o validador detectam perdas de contexto e revisar uma geração autorizada com os oito passos distribuídos corretamente. Registrar falhas do piloto antes de ajustar qualquer regra. Uma mudança de prompt inicia nova condição experimental.

## Comparação com a plataforma de 2026

O [catálogo da plataforma](../references/genia-platform/backend/domain/frameworks.py) já inclui Playwright e TypeScript. A [extração](../prompts/reference/genia-platform/backend/prompts/extraction.txt) exemplifica XPath, o [refinamento](../prompts/reference/genia-platform/backend/prompts/refinement.txt) recebe o contexto do módulo e o HTML, e a [geração](../prompts/reference/genia-platform/backend/prompts/generation/playwright.txt) orienta o uso de localizadores Playwright. Essas instruções motivam três perguntas para o estudo.

1. **Preservação de contexto.** Quanto da sequência e das verificações sobrevive à modularização e, futuramente, às transições entre níveis? Comparar o rastreamento por passo com a estruturação de referência. Reportar alterações de modelo, contrato e prompt para delimitar a comparação.
2. **Localização semântica.** Em etapa futura, comparar estratégias por papel e nome acessível, rótulo e texto com a estratégia observada na plataforma. Registrar ambiguidade, seletores alternativos, sucesso e esforço de reparo sob mudanças controladas de interface.
3. **Robustez e flakiness.** Fixar previamente repetições, navegador, dados, estado inicial e versão da aplicação. Medir robustez pela manutenção do comportamento após mudanças definidas. Medir flakiness pela alternância entre sucesso e falha do mesmo script em condições equivalentes. Separar variação entre gerações, efeitos de rede e indisponibilidade do site.

Para comparações pareadas, usar a mesma entrada limpa, modelo e orçamento quando compatíveis. Identificar a execução integral da plataforma e a adaptação de um template como condições distintas. Registrar o estado observado do site público. A execução de interface pertence à avaliação posterior.
