# Prompts de referência

Os arquivos em `reference/` são cópias byte a byte dos objetos Git dos autores, incluindo espaços, nomes, exemplos internos e quebras de linha. Cada árvore inclui a licença MIT da respectiva versão. O [verificador local](../scripts/check-materials.mjs) compara arquivos e revisões sem carregar o SDK.

| Artefato | Revisão | Arquivos de texto |
| --- | --- | ---: |
| [GenIA-E2ETest de 2025](reference/genia-original/Prompts) | `813e798a3a33c026d18428224622f4a7cbce1f75` | 4 |
| [GenIA-E2ETest Platform de 2026](reference/genia-platform/backend/prompts) | `48cad9d065a36e1e2e6b79c62f31e6ece9407e86` | 16 |

## Correspondência por etapa

| Etapa | 2025 | 2026 |
| --- | --- | --- |
| Modularização de casos | [TestCaseRestructuring.txt](reference/genia-original/Prompts/TestCaseRestructuring.txt) | [structuring.txt](reference/genia-platform/backend/prompts/structuring.txt) |
| Extração de elementos | [UIElementExtraction.txt](reference/genia-original/Prompts/UIElementExtraction.txt) | [extraction.txt](reference/genia-platform/backend/prompts/extraction.txt) |
| Refinamento | [UIElementRefinement .txt](reference/genia-original/Prompts/UIElementRefinement%20.txt) | [refinement.txt](reference/genia-platform/backend/prompts/refinement.txt) |
| Geração | [RobotTestGeneration.txt](reference/genia-original/Prompts/RobotTestGeneration.txt) | [generation](reference/genia-platform/backend/prompts/generation), incluindo [Playwright](reference/genia-platform/backend/prompts/generation/playwright.txt) |

O espaço antes de `.txt` no refinamento de 2025 pertence ao nome original. A versão de 2026 também distingue entrada por história de usuário e oferece prompts para validação, homologação, execução e outras etapas. O [seletor da plataforma](../references/genia-platform/backend/application/prompts.py) distingue a entrada por caso de teste da entrada por história.

## Uso no estudo

O [programa de 2025](../references/genia-original/genIAE2ETest.py#L115) lê o arquivo inteiro e inclui o texto em uma instrução definida em Python. O arquivo de reestruturação tem um marcador descritivo e a versão de 2026 usa `{Test_Case}`. As duas solicitam `testCase`, `modules`, `url`, `purpose`, `execution_steps`, `step` e `extracted_data`. Ambas mencionam HTTPS, embora haja URLs HTTP no corpus. O TC06 do AutomationExercise também desafia a regra de uma página por URL única ao retornar à página inicial.

Uma cópia de template documenta o material publicado. Para reproduzir uma execução, também seriam necessários o texto efetivamente renderizado, o papel da mensagem, o modelo, os parâmetros e a forma de validação usados naquela rodada. Os textos embutidos no código permanecem disponíveis no submódulo.

O piloto usará uma adaptação própria e versionada em `prompts/level-1/`. Registrar a referência, a diferença textual e a justificativa de cada alteração. Usar apenas o texto do cenário selecionado como dado variável. Evitar a inclusão de exemplos de saída, JSONs intermediários ou scripts dos autores.
