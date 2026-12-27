# Procedência dos cenários

Os 12 arquivos vêm de [TestCaseExamples no commit 813e798](https://github.com/uffsoftwaretesting/GenIA-E2ETest/tree/813e798a3a33c026d18428224622f4a7cbce1f75/TestCaseExamples), do artefato do SBES 2025. A licença MIT dos autores acompanha as entradas em [LICENSE](LICENSE). A chave é o nome original sem extensão. TC01 a TC06 são abreviações locais que exigem o nome da aplicação.

Cada arquivo contém uma lista de URLs, uma linha em branco, um título e passos numerados em inglês. A extensão `.feature` designa texto livre nesse acervo. A contagem usa a numeração original, inclusive quando um passo combina ações e verificações. Mantivemos os bytes dos arquivos Git, exceto pela seleção de linhas do piloto. Atributos do Git preservam quebras de linha e espaços finais.

## App1 — AutomationExercise

Os números públicos servem para localizar os fluxos por título no [catálogo do AutomationExercise](https://automationexercise.com/test_cases). A numeração experimental segue os arquivos do GenIA. O site é externo e pode mudar. As descrições mantêm o HTTP inicial mesmo quando uma página posterior usa HTTPS.

| ID e entrada | Caso público | Passos | Objetivo e aspecto a observar |
| --- | ---: | ---: | --- |
| [App1-TestCase1](automation-exercise/App1-TestCase1.feature) | 10 | 7 | Assinar na página inicial. A entrada de e-mail e o clique dividem um passo. |
| [App1-TestCase2](automation-exercise/App1-TestCase2.feature) | 25 | 7 | Rolar até o fim e retornar pela seta. O último passo exige posição e texto. |
| [App1-TestCase3](automation-exercise/App1-TestCase3.feature) | 3 | 8 | Login inválido. Preservar as verificações da página inicial, da tela de login e da mensagem de erro. |
| [App1-TestCase4](automation-exercise/App1-TestCase4.feature) | 11 | 8 | Assinar no carrinho. O clique em Cart encerra o trecho da página inicial. |
| [App1-TestCase5](automation-exercise/App1-TestCase5.feature) | 1 | 18 | Cadastrar e excluir uma conta. Há três URLs declaradas e outras mudanças de estado sem URL explícita. |
| [App1-TestCase6](automation-exercise/App1-TestCase6.feature) | 6 | 11 | Contato com upload, confirmação e retorno ao início. Preservar a repetição da URL inicial. O arquivo de upload fica por definir. |

### Decisão sobre o TC03

O [arquivo de origem](../references/genia-original/TestCaseExamples/App1-TestCase3.feature) reúne quatro blocos. Os intervalos são inclusivos.

| Linhas | Conteúdo | Tratamento |
| --- | --- | --- |
| 1–11 | Descrição com oito passos | Entrada integral do piloto, incluindo URLs e título |
| 13–21 | Variante com seis passos | Excluída do conjunto ativo. Omite as verificações dos passos 3 e 5 da primeira descrição |
| 24–64 | JSON dos autores | Apenas no submódulo |
| 66–189 | Segundo JSON dos autores | Apenas no submódulo |

A primeira versão conserva todas as verificações e corresponde ao fluxo público do TC03. Esta é uma escolha metodológica do TCC. O arquivo por si só não comprova qual variante foi enviada em cada execução do artigo. O [README de 2025](../references/genia-original/README.md) também ilustra o login inválido com seis passos sob o número 1. O [README de 2026](../references/genia-platform/README.md) exemplifica o caso 3 em outra aplicação, Demowebshop.

No histórico local, `7915b01` e `813e798` têm o mesmo conteúdo em `TestCaseExamples`. A mudança em `ccad6b8` atingiu o segundo JSON do piloto, a partir da linha 67. Para conferir, use `git -C references/genia-original diff --stat 7915b01 813e798 -- TestCaseExamples`. Essa comparação cobre as revisões indicadas. A edição exata usada em cada rodada publicada continua indeterminada.

## App2 — Projeto Cinema

Aplicação React/Vite no [commit 0d73bda](https://github.com/elvisjuniorr/Projeto-Cinema/tree/0d73bda657ae8351d84d78a870f5428f3e8c379b). As observações abaixo vêm da leitura de [rotas](../applications/projeto-cinema/src/App.jsx), [Home](../applications/projeto-cinema/src/components/Home.jsx), [login](../applications/projeto-cinema/src/components/LogIn.jsx), [cadastro](../applications/projeto-cinema/src/components/SignUp.jsx) e [criação de filme](../applications/projeto-cinema/src/components/CreateMovie.jsx). A execução em navegador ainda está pendente.

| ID e entrada | Nº no título | Passos | Objetivo e divergência a investigar |
| --- | ---: | ---: | --- |
| [App2-TestCase1](projeto-cinema/App2-TestCase1.feature) | 1 | 6 | A busca digita `Interestellar` e espera `Interstellar`. O filtro usa correspondência por substring em minúsculas. |
| [App2-TestCase2](projeto-cinema/App2-TestCase2.feature) | 6 | 6 | Filtrar por AM e verificar Joker. O cadastro local associa Joker a Manaus/AM. O título repete o número do caso de criação de filme. |
| [App2-TestCase3](projeto-cinema/App2-TestCase3.feature) | 3 | 8 | Login inválido. A rota existe, mas o formulário de login inspecionado não implementa a mensagem esperada `User not found!`. |
| [App2-TestCase4](projeto-cinema/App2-TestCase4.feature) | 4 | 5 | Abrir Barbie. A lista traz `/MovieSession/` e a navegação em Home usa `/MovieSession`. A rota declarada inclui a barra final. |
| [App2-TestCase5](projeto-cinema/App2-TestCase5.feature) | 5 | 10 | Cadastro via login. O cenário espera `Registration completed successfully!` e o componente exibe `Cadastro realizado com sucesso!` após validação. |
| [App2-TestCase6](projeto-cinema/App2-TestCase6.feature) | 6 | 7 | Criar filme. O texto pede `Criar` e a interface declara `CRIAR`. Os valores dos campos ficam por definir. |

Preservamos inclusive a grafia de busca e a numeração duplicada. Uma eventual correção exige outra versão identificada, com justificativa e rastreabilidade. Não atribuir automaticamente uma divergência de aplicação à geração do modelo.

## Fronteira dos dados

- Selecione uma das duas pastas de aplicação e o nome exato do cenário. O leitor experimental deve aceitar apenas os 12 caminhos acima. A licença e este catálogo são documentação.
- Em [TestCases](../references/genia-original/TestCases) estão 84 JSONs e 36 scripts Robot dos autores. A planilha está em [Experiment](../references/genia-original/Experiment). Esses artefatos e os blocos excluídos do TC03 ficam fora de entradas, exemplos e gabaritos.
- A plataforma de 2026 fornece uma referência de implementação. O corpus vem exclusivamente dos 12 arquivos de 2025. Nenhum caso foi importado do site público ou dos tutoriais.
- O [verificador](../scripts/check-materials.mjs) compara cópias com os objetos Git dos commits fixados. O recorte do piloto ocorre antes da escrita. A ferramenta de auditoria não compõe mensagens para o modelo.
