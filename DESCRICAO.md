# Decisões: Testes do Conduit (RealWorld)

*Este é o arquivo de decisões pedido na atividade — um relato autocontido de como a massa de testes evoluiu.*

## 1. Visão geral

O objetivo foi evoluir a massa de testes do Conduit (frontend Angular + backend Spring Boot) para a disciplina de Teste Funcional e Estrutural. Acabei trabalhando em três frentes, que detalho ao longo do relato.

A atividade dava liberdade para escolher entre abordagens diferentes (testes unitários, testes de integração/API, testes de sistema com Selenium/Playwright, tours exploratórios). Fiquei com três: testes unitários no backend, E2E com Playwright e testes exploratórios usando a metáfora do turista. As decisões que tento justificar aqui são as tomadas dentro de cada frente — quais testes criar e com base em quê: cobertura JaCoCo nos unitários (seção 2), partições e fluxos nos E2E (seção 3) e os charters dos tours (seção 4).

Vale dizer que as três frentes usam oráculos diferentes. Os testes unitários (seção 2) são estruturais e regressivos: o oráculo é o comportamento atual do código. Guiados pelos gaps do JaCoCo, eles fixam o que o sistema faz hoje para pegar regressões futuras, sem julgar se isso é funcionalmente correto. Já os E2E e os exploratórios (seções 3 e 4) são funcionais: o oráculo é o que um usuário (ou a especificação RealWorld) esperaria, comparado com o comportamento observado — quando diverge, vira defeito documentado. Os testes `[DEFECT]` ficam no meio do caminho: nascem de uma expectativa funcional violada durante o tour, mas assertam o comportamento incorreto atual, fixando um defeito conhecido até que alguém o corrija.

**Testes unitários** — comparando o repositório **original** com este repositório:


|                                                              | Original | Atual                                                                                                 |
| ------------------------------------------------------------ | -------- | ----------------------------------------------------------------------------------------------------- |
| Arquivos `*Test.java` em `src/test/`                         | 29       | 30                                                                                                    |
| Métodos anotados com `@Test`                                 | 132      | 173 (+41)                                                                                             |
| Arquivo **criado**                                           | —        | `UserModelTest.java` (2 métodos)                                                                      |
| Arquivos **alterados** (só métodos novos, salvo `UserTest`)  | —        | `EmailTest`, `ImageTest`, `UserNameTest`, `TagTest`, `ArticleTitleTest`, `CommentTest`, `ArticleTest` |
| Arquivo **alterado** (métodos novos + reescritos + removido) | —        | `UserTest.java` (+10 métodos líquidos: 11 adicionados, 1 removido; 2 reescritos)                      |
| Arquivos **inalterados**                                     | 29       | 21 (dos 29 originais; os outros 8 foram alterados)                                                    |


Detalhamento método a método na seção 2. Nas outras frentes: 6 specs E2E com 64 testes Playwright (39 nos tours); 20 defeitos reais e 1 discutível nos tours (documentados na seção 4).

---



## 2. Testes unitários (backend)

Estes testes seguem um modelo estrutural regressivo: fixam o comportamento atual apontado pelos gaps do JaCoCo e pelas partições escolhidas, sem julgar correção funcional. Um exemplo ajuda a entender: `when_non_author_deletes_own_comment_expect_failure` documenta o que `removeCommentByUser` faz hoje (lança `IllegalAccessError` quando o visitante tenta apagar o próprio comentário em artigo alheio); o tour guiado (teste 10) passa pelo mesmo cenário com oráculo funcional e registra defeito — as duas frentes não se contradizem. Se o defeito for corrigido um dia, é esse teste unitário (e o `[DEFECT]` correspondente) que vai precisar ser atualizado.

### Escopo deste relato

Incluo aqui o reforço de teste estrutural (contratos `equals`/`hashCode` em value objects e agregados), o mapeamento de camada de aplicação (`UserModelTest`) e testes de comportamento de domínio em `ArticleTest` e `UserTest`, cobrindo partições que não existiam nos testes unitários do original.

### Comparativo com o original

Estado inicial medido no **original** (29 arquivos, 132 métodos `@Test`). Minhas mudanças:


| Arquivo                 | `@Test` (original → atual) | Tipo de mudança                                                                                                                                                                     |
| ----------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `UserModelTest.java`    | — → 2                      | **Criado**                                                                                                                                                                          |
| `EmailTest.java`        | 1 → 5                      | +4 métodos                                                                                                                                                                          |
| `ImageTest.java`        | 2 → 6                      | +4 métodos                                                                                                                                                                          |
| `UserNameTest.java`     | 2 → 6                      | +4 métodos                                                                                                                                                                          |
| `TagTest.java`          | 4 → 7                      | +3 métodos                                                                                                                                                                          |
| `ArticleTitleTest.java` | 3 → 6                      | +3 métodos                                                                                                                                                                          |
| `CommentTest.java`      | 1 → 4                      | +3 métodos                                                                                                                                                                          |
| `ArticleTest.java`      | 3 → 11                     | +8 métodos                                                                                                                                                                          |
| `UserTest.java`         | 11 → 21                    | +10 métodos líquidos (11 adicionados, 1 removido: `when_user_have_different_email_expect_not_equal_and_hashCode` → `when_user_have_different_email_expect_not_equal`; 2 reescritos) |


Os outros **21** arquivos `*Test.java` do original permanecem com a mesma contagem de métodos.

### Testes criados ou alterados (por método)

Listo abaixo só os métodos novos ou modificados por mim.

#### `UserModelTest.java` (arquivo novo)


| Método de teste                                                              | O que verifica                                                           | Justificativa                                                                                                                                           |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `when_user_has_bio_and_image_expect_fromUserAndToken_preserve_values`        | `UserModel.fromUserAndToken` copia bio, imagem, e-mail, username e token | Pacote `application.user` sem teste unitário; partição "bio e imagem preenchidos" de `fromUserAndToken`                                                 |
| `when_user_has_null_bio_and_image_expect_fromUserAndToken_use_empty_strings` | Bio e imagem nulos viram string vazia no DTO                             | Ramos `bio == null` e `image == null` em `UserModel.fromUserAndToken` não cobertos na versão original (2 branches / 7 instruções em `application.user`) |




#### `EmailTest.java`


| Método de teste                                   | O que verifica                                      | Justificativa                                                           |
| ------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------------------- |
| `when_user_have_different_email_expect_not_equal` | Dois `Email` com endereços distintos não são iguais | faltava cobrir a partição de valores distintos de `Email.equals`        |
| `when_equals_at_null_expect_false`                | `equals(null)` retorna false                        | `Email.equals(null)` não era testado na versão original                 |
| `when_equals_at_different_class_obj_expect_false` | `equals` com objeto de outra classe retorna false   | a versão original não testava `Email.equals` com objeto de outra classe |
| `when_equals_same_reference_expect_true`          | Mesma referência é igual e mantém `hashCode`        | reflexividade de `Email.equals`/`hashCode` sem teste na versão original |




#### `ImageTest.java`


| Método de teste                                     | O que verifica                            | Justificativa                                                           |
| --------------------------------------------------- | ----------------------------------------- | ----------------------------------------------------------------------- |
| `when_image_has_different_address_expect_not_equal` | Imagens com URLs distintas não são iguais | faltava cobrir a partição de valores distintos de `Image.equals`        |
| `when_equals_at_null_expect_false`                  | `equals(null)` retorna false              | `Image.equals(null)` não era testado na versão original                 |
| `when_equals_at_different_class_obj_expect_false`   | `equals` com outra classe retorna false   | a versão original não testava `Image.equals` com objeto de outra classe |
| `when_equals_same_reference_expect_true`            | Reflexividade de `equals`/`hashCode`      | reflexividade de `Image.equals`/`hashCode` sem teste na versão original |




#### `UserNameTest.java`


| Método de teste                                     | O que verifica                                | Justificativa                                                              |
| --------------------------------------------------- | --------------------------------------------- | -------------------------------------------------------------------------- |
| `when_userName_has_different_name_expect_not_equal` | `UserName` com nomes distintos não são iguais | faltava cobrir a partição de valores distintos de `UserName.equals`        |
| `when_equals_at_null_expect_false`                  | `equals(null)` retorna false                  | `UserName.equals(null)` não era testado na versão original                 |
| `when_equals_at_different_class_obj_expect_false`   | `equals` com outra classe retorna false       | a versão original não testava `UserName.equals` com objeto de outra classe |




#### `TagTest.java`


| Método de teste                                          | O que verifica                          | Justificativa                                                         |
| -------------------------------------------------------- | --------------------------------------- | --------------------------------------------------------------------- |
| `when_compare_tag_with_null_expect_not_equal`            | `equals(null)` retorna false            | `Tag.equals(null)` não era testado na versão original                 |
| `when_compare_tag_with_different_class_expect_not_equal` | `equals` com outra classe retorna false | a versão original não testava `Tag.equals` com objeto de outra classe |
| `when_tag_equals_same_reference_expect_true`             | Reflexividade de `equals`/`hashCode`    | reflexividade de `Tag.equals`/`hashCode` sem teste na versão original |




#### `ArticleTitleTest.java`


| Método de teste                                                    | O que verifica                          | Justificativa                                                                  |
| ------------------------------------------------------------------ | --------------------------------------- | ------------------------------------------------------------------------------ |
| `when_articleTitle_compared_with_null_expect_not_equal`            | `equals(null)` retorna false            | `ArticleTitle.equals(null)` não era testado na versão original                 |
| `when_articleTitle_compared_with_different_class_expect_not_equal` | `equals` com outra classe retorna false | a versão original não testava `ArticleTitle.equals` com objeto de outra classe |
| `when_articleTitle_equals_same_reference_expect_true`              | Reflexividade de `equals`/`hashCode`    | reflexividade de `ArticleTitle.equals`/`hashCode` sem teste na versão original |




#### `CommentTest.java`


| Método de teste                                              | O que verifica                          | Justificativa                                                             |
| ------------------------------------------------------------ | --------------------------------------- | ------------------------------------------------------------------------- |
| `when_compare_comment_with_null_expect_not_equal`            | `equals(null)` retorna false            | `Comment.equals(null)` não era testado na versão original                 |
| `when_compare_comment_with_different_class_expect_not_equal` | `equals` com outra classe retorna false | a versão original não testava `Comment.equals` com objeto de outra classe |
| `when_comment_equals_same_reference_expect_true`             | Reflexividade de `equals`/`hashCode`    | reflexividade de `Comment.equals`/`hashCode` sem teste na versão original |




#### `ArticleTest.java`


| Método de teste                                                        | O que verifica                                                 | Justificativa                                                                                                                                                |
| ---------------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `when_article_is_compared_with_different_type_expect_not_equal`        | `Article.equals` com outro tipo retorna false                  | a versão original não testava `Article.equals` com objeto de outra classe                                                                                    |
| `when_article_is_compared_with_null_expect_not_equal`                  | `equals(null)` retorna false                                   | `Article.equals(null)` não era testado na versão original                                                                                                    |
| `when_article_equals_same_reference_expect_true`                       | Reflexividade de `equals`/`hashCode`                           | reflexividade de `Article.equals`/`hashCode` sem teste na versão original                                                                                    |
| `when_article_author_deletes_own_comment_expect_success`               | Autor do artigo remove o próprio comentário                    | Partição "autor do artigo e do comentário" em `removeCommentByUser`, ausente em `ArticleTest` da versão original                                             |
| `when_article_author_deletes_comment_from_other_user_expect_failure`   | Autor não remove comentário alheio (`IllegalAccessError`)      | Partição "autor do artigo, não autor do comentário" → ramo `!user.equals(commentsToDelete.getAuthor())` em `removeCommentByUser`, ausente na versão original |
| `when_non_author_deletes_own_comment_expect_failure`                   | Visitante não remove nem o próprio comentário em artigo alheio | Partição "não autor do artigo, autor do comentário" → ramo `!user.equals(author)` em `removeCommentByUser`, ausente na versão original                       |
| `when_non_author_deletes_other_user_comment_expect_failure`            | Visitante não remove comentário de terceiro                    | Partição "não autor do artigo nem do comentário" → ramo de negação em `removeCommentByUser`, ausente na versão original                                      |
| `when_delete_comment_that_cant_be_found_expect_NoSuchElementException` | ID de comentário inexistente lança exceção                     | Partição "ID inexistente" → `orElseThrow` em `removeCommentByUser`, ausente na versão original                                                               |


*Referência cruzada:* o teste 10 do tour guiado exercita manualmente o mesmo cenário com oráculo funcional (defeito); o teste unitário acima fixa o comportamento atual com oráculo regressivo.

#### `UserTest.java`: métodos modificados


| Método de teste                                               | O que mudou                                                      | Por quê                                                                   |
| ------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `when_user_have_same_email_expect_equal_and_hashCode`         | Passa a usar instâncias reais de `Email` em vez de `@Mock Email` | Mocks impediam exercitar `equals`/`hashCode` de `User` de forma confiável |
| `when_view_profile_not_following_user_expect_following_false` | Usa `Email` real para o segundo usuário                          | Mesmo motivo: eliminar dependência de mock onde o VO precisa ser concreto |




#### `UserTest.java`: métodos novos


| Método de teste                                                              | O que verifica                                                           | Justificativa                                                                                                                                                                                   |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `when_user_have_different_email_expect_not_equal`                            | Usuários com e-mails distintos não são iguais                            | Partição "e-mails distintos" de `User.equals`, ausente na versão original (antes acoplada a `hashCode` no teste removido)                                                                       |
| `when_equals_at_null_expect_false`                                           | `equals(null)` retorna false                                             | `User.equals(null)` não era testado na versão original                                                                                                                                          |
| `when_equals_at_different_class_obj_expect_false`                            | `equals` com outra classe retorna false                                  | a versão original não testava `User.equals` com objeto de outra classe                                                                                                                          |
| `when_equals_same_reference_expect_true`                                     | Reflexividade de `equals`/`hashCode`                                     | reflexividade de `User.equals`/`hashCode` sem teste na versão original                                                                                                                          |
| `when_follows_expect_viewProfile_followingUser_following_true`               | Após `followUser`, `viewProfile` retorna `following=true`                | Partição "following=true" em `viewProfile` após `followUser`, ausente em `UserTest` da versão original                                                                                          |
| `when_unfollows_expect_viewProfile_followingUser_following_false`            | Após `unfollowUser`, `viewProfile` retorna `following=false`             | Partição "following=false" em `viewProfile` após `unfollowUser`, ausente em `UserTest` da versão original                                                                                       |
| `when_viewComment_expect_same_comment_instance_returned`                     | `viewComment` devolve a mesma instância                                  | Adicionado por completude do contrato de retorno, sem gap no JaCoCo                                                                                                                             |
| `when_viewer_does_not_follow_author_expect_viewComment_sets_following_false` | `viewComment` marca autor como não seguido                               | Partição "following=false" propagada via `viewComment` → `viewProfile`, ausente em `UserTest` da versão original                                                                                |
| `when_viewer_follows_author_expect_viewComment_sets_following_true`          | `viewComment` marca autor como seguido                                   | Partição "following=true" propagada via `viewComment` → `viewProfile`, ausente em `UserTest` da versão original                                                                                 |
| `when_user_updates_other_user_article_expect_error`                          | Usuário não autor recebe `IllegalAccessError` ao atualizar artigo alheio | Partição "autor ≠ requisitante" → guarda de `User.updateArticle`, ausente em `UserTest` da versão original                                                                                      |
| `when_user_updates_own_article_expect_article_updated`                       | Autor atualiza o próprio artigo com sucesso                              | Partição "autor = requisitante" → delegação a `article.updateArticle` após guarda falsa, ausente em `UserTest` da versão original (instruções já cobertas na versão original por outros testes) |


No total, mexi em **9** arquivos em `src/test/` (1 criado, 8 alterados). Os outros **21** arquivos de teste do original ficaram como estavam.

### Critérios usados

- Cobertura JaCoCo como guia: cobertura de 100% de métodos por classe e instruções por método (com exclusões em `test.gradle`, incluindo métodos `equals`).
- Partição de equivalência nos contratos de igualdade: mesma referência, `null`, tipo diferente, valor igual, valor diferente.
- Valores-limite implícitos em `UserModelTest`: campos opcionais nulos vs. preenchidos.



### Cobertura guiando as escolhas

O relatório JaCoCo de antes dos novos testes (`jacoco/test/`) apontava lacunas em `application.user` (92,5% instrução; `UserModel.fromUserAndToken` entre os métodos não cobertos) e em branches de `domain.user` (69,2%), `domain.article` (60,0%), `domain.article.tag` (66,7%) e `domain.article.comment` (78,6%). Segui esses gaps e as partições de equivalência que faltavam nos testes unitários originais (`equals`/`hashCode` em value objects e agregados; autorização e efeitos colaterais em `ArticleTest`/`UserTest`). `UserModelTest.java` fecha o gap que restava em `application.user`.

### Evolução da cobertura (original → atual)

Medição com `./gradlew test jacocoTestReport` no módulo `realworld-springboot-java`. Exportações usadas neste relato: XML em `jacoco/test/jacocoTestReport.xml` (versão **original**, antes dos novos testes unitários) e `jacoco-current/jacocoTestReport.xml` (versão **atual**); relatórios HTML navegáveis em `jacoco/test/html/index.html` e `jacoco-current/html/html/index.html`.

**Original: total do projeto**


| Métrica   | Cobertura         |
| --------- | ----------------- |
| Instrução | 98,0% (2576/2628) |
| Branch    | 72,4% (55/76)     |
| Linha     | 98,8% (600/607)   |
| Método    | 99,3% (277/279)   |
| Classe    | 98,1% (53/54)     |


Pacotes tocados pelos novos testes (original): `application.user` em 92,5% instrução; `domain.user` em 98,6% instrução / 69,2% branch; `domain.article` em 97,8% / 60,0%; `domain.article.tag` em 97,5% / 66,7%; `domain.article.comment` em 97,8% / 78,6%.

**Atual: total do projeto**


| Métrica   | Cobertura         |
| --------- | ----------------- |
| Instrução | 99,8% (2636/2641) |
| Branch    | 100% (80/80)      |
| Linha     | 99,7% (606/608)   |
| Método    | 99,6% (278/279)   |
| Classe    | 100% (54/54)      |


Pacotes tocados (atual): `application.user`, `domain.user`, `domain.article`, `domain.article.tag` e `domain.article.comment` em 100% de instrução e branch.

**Por que o total do relatório não chega a 100%?** As cinco instruções (e o único método) ainda não cobertos no XML/HTML atual são só `RealWorldApplication.main`, que chama `SpringApplication.run`. Esse `main` não é exercitado pelos testes unitários.

Relatórios HTML navegáveis incluídos no pacote: `jacoco/test/html/index.html` (original) e `jacoco-current/html/html/index.html` (atual). Relatório HTML gerado localmente após `./gradlew test jacocoTestReport`: `realworld-springboot-java/build/reports/jacoco/jacocoTestReport/html/index.html`.

---



## 3. Testes E2E (Playwright)

Os testes E2E comparam a expectativa funcional com o comportamento observado na UI. Os testes `[DEFECT]` fixam regressivamente defeitos já conhecidos dos tours; passar significa que o bug ainda existe. Os tours estão documentados nas seções 4 e 5; aqui ficam os quatro specs de fluxo (`auth`, `article`, `comments`, `profile`), com 25 testes no total.

### Índice de specs


| Spec         | Arquivo                | Testes |
| ------------ | ---------------------- | ------ |
| Autenticação | `e2e/auth.spec.ts`     | 4      |
| Artigos      | `e2e/article.spec.ts`  | 11     |
| Comentários  | `e2e/comments.spec.ts` | 8      |
| Perfil       | `e2e/profile.spec.ts`  | 2      |




### `auth.spec.ts`


| Nome do teste                   | O que verifica                                                   | Critério / partição                                  |
| ------------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------- |
| `user can sign up`              | Cadastro com dados válidos leva à home com username na nav       | Fluxo feliz fim a fim (sign up → sessão autenticada) |
| `registered user can login`     | Usuário cadastrado faz logout, login de novo e volta autenticado | Fluxo feliz (sign up → logout → login)               |
| `logged in user can logout`     | Botão Sign out remove o username da nav                          | Fluxo feliz de encerramento de sessão                |
| `unregistered user can't login` | Credenciais inexistentes exibem alerta "Invalid credentials"     | Partição "usuário não cadastrado" no login           |




### `article.spec.ts`


| Nome do teste                                                    | O que verifica                                                                                                                                                                         | Critério / partição                                                                   |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `valid article creation`                                         | Publicar artigo válido abre a página com título, corpo, autor e tags                                                                                                                   | Fluxo feliz de criação                                                                |
| `valid article edit`                                             | Autor abre editor do próprio artigo; campos refletem dados publicados                                                                                                                  | Fluxo feliz de edição (autor = requisitante)                                          |
| `[DEFECT] duplicate tags publish succeeds with deduplicated tag` | Publicação com tag duplicada no formulário é aceita e deduplica na UI                                                                                                                  | Defeito conhecido: expectativa de rejeição ou aviso; asserta comportamento atual      |
| `invalid article creation: …` (8 variações)                      | Para cada linha de `articleInvalidScenarios` em `invalidScenarios.ts`: título, assunto, conteúdo ou tags vazios/brancos impedem publicação (botão desabilitado ou permanece no editor) | Partições "campo vazio" e "campo em branco" nos quatro campos do formulário de artigo |




### `comments.spec.ts`


| Nome do teste                                                                                | O que verifica                                                                           | Critério / partição                                                               |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `logged in commentAuthor valid comment creation`                                             | Visitante autenticado comenta em artigo alheio; texto aparece na seção                   | Fluxo feliz (visitante × artigo de terceiro)                                      |
| `logged in articleAuthor valid comment creation`                                             | Autor do artigo comenta no próprio post                                                  | Fluxo feliz (autor × próprio artigo)                                              |
| `author valid comment deletion`                                                              | Autor apaga o próprio comentário no próprio artigo                                       | Autorização: autor do artigo remove comentário próprio                            |
| `article author shouldn't get to delete other user's comment`                                | Autor do artigo não vê botão Delete no comentário de terceiro                            | Autorização: autor × comentário alheio                                            |
| `user shouldn't get to delete comment they didn't post from other user's article`            | Terceiro usuário não vê Delete em comentário que não escreveu                            | Autorização: visitante × comentário de outro                                      |
| `[DEFECT] non article author sees delete on own comment but cannot delete on others article` | Visitante vê Delete no próprio comentário em artigo alheio, clica e o texto permanece    | Defeito do tour guiado (teste 10); asserta UI e persistência atuais               |
| `invalid comment creation: …` (2 variações)                                                  | Comentário vazio ou só espaços não aumenta a contagem (botão desabilitado ou sem efeito) | Partições "comentário vazio" e "comentário em branco" (`commentInvalidScenarios`) |




### `profile.spec.ts`


| Nome do teste                                 | O que verifica                                                                    | Critério / partição                                          |
| --------------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `profile is reachable via direct URL`         | `/profile/{username}` do autor de artigo publicado exibe o heading com o username | Fluxo feliz de navegação direta ao perfil de autor conhecido |
| `logged-in user sees own username on profile` | Usuário logado em `/profile/{próprio username}` vê o próprio nome no heading      | Fluxo feliz de perfil próprio                                |




### Critério por grupo

- Cenários positivos: fluxo feliz fim a fim (auth, artigo válido, comentário, perfil).
- Cenários negativos: partições em `invalidScenarios.ts` (campos vazios ou em branco).
- Defeitos do exploratório: testes `[DEFECT]` que assertam o comportamento incorreto atual. Atenção: nos `[DEFECT]`, verde significa que o bug ainda existe (passar = defeito ainda reproduzido).

### Arquitetura (infraestrutura E2E)


| Peça | Caminho | Papel |
| ---- | ------- | ----- |
| Fixtures em camadas | `e2e/fixtures/index.ts` | Page objects, dados (`user`, `articleData`) e estado (`loggedInUser`, `publishedArticle`, `seededArticle`); cada teste declara só o que precisa. Usa o `page` padrão do Playwright (sem reset de backend por teste). |
| Factories | `e2e/support/factories.ts` | Usuários e artigos únicos por teste (`nanoid`) |
| Page objects | `e2e/pages/`, `e2e/components/navBar.component.ts` | Encapsulam seletores e ações da UI |
| Cenários inválidos | `e2e/support/invalidScenarios.ts` | Tabela de partições reutilizável |
| Helper unificado | `e2e/support/helper.ts` | `waitForAuthenticatedShell` (nav autenticada + feed pronto), `waitForHomeFeedReady` (só o spinner do feed), `keyMoment` (screenshot full-page + attachment) |
| Assets de teste | `e2e/fixtures/profile-photo.jpg` | Imagem real para o teste 17 (foto de perfil) |
| Config | `playwright.config.ts` | `workers: 1` (execução serial); `fullyParallel: true` entre arquivos |

---

### ⚠️ Antes de ler a seção 4 — visualização de imagens

**Esta parte do relatório depende de screenshots embutidos.** Se você abrir só o texto puro (terminal, editor sem preview, diff etc.), verá legendas sem as figuras — e parte da evidência dos tours fica incompleta.

**Abra `DESCRICAO.md` em um leitor Markdown que renderize imagens**

---

## 4. Testes exploratórios: metáfora do turista

Os tours são a frente guiada puramente pela expectativa funcional: charter e improviso no uso da UI, sem roteiro fixo além do log manual no CSV. Posteriormente esses testes exploratórios foram convertidos para Playwright. Abaixo a descrição dos 37 testes dos CSVs; cada um traz capturas geradas pela automação (`keyMoment` em `e2e/support/helper.ts` — screenshot full-page em `docs/{tour}/screenshots/`).

### Tour Guiado

1. **Charter.** Seguir o “guia” da aplicação (os fluxos que a UI e a documentação RealWorld sugerem para um usuário típico) e registrar o que funciona e o que não.
2. **Método.** Exploração manual em `Tours - Tour guiado.csv` → spec `e2e/tour-guiado.spec.ts` (**20** testes Playwright; CSV com 18 passos) → screenshots via `keyMoment` em `docs/tour-guiado/screenshots/`. Fixtures em `e2e/fixtures/index.ts`; pós-login o feed é aguardado dentro de `waitForAuthenticatedShell` (sign-up/sign-in)



### Percurso teste a teste



#### Teste 1 — Criar conta

1. **Ação:** Cadastrei uma nova conta pelo fluxo de sign up.
2. **Resultado:** Conta criada; usuário autenticado na nav. Veredito: **OK**.
3. **Automação:** `tour-guiado.spec.ts`, `user can sign up and publish first post` (cadastro; publicação do primeiro post no mesmo teste).
4. **Screenshot(s):**

![Conta criada após sign up](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-01-conta-criada.png)

#### Teste 2 — Criar post

1. **Ação:** Publiquei o primeiro artigo com título, resumo, corpo e tag.
2. **Resultado:** Artigo publicado e página do post exibida. Veredito: **OK**.
3. **Automação:** `tour-guiado.spec.ts`, `user can sign up and publish first post` (continuação do teste 1).
4. **Screenshot(s):**

![Primeiro post publicado](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-02-post-publicado.png)

#### Teste 3 — Acessar global feed

1. **Ação:** Abri a home e conferi o global feed com os artigos publicados.
2. **Resultado:** Posts visíveis no global feed. Veredito: **OK**.
3. **Automação:** `tour-guiado.spec.ts`, `global feed tab lists seeded articles`.
4. **Screenshot(s):**

![Global feed com posts](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-03-global-feed.png)

#### Teste 4 — Seguir autor pelo post e checar Your Feed

1. **Ação:** Com uma segunda conta, segui o autor do primeiro post pela página do artigo e abri a aba Your Feed.
2. **Resultado:** Follow na página do post funcionou, mas Your Feed permaneceu vazio mesmo após o autor publicar outro artigo. Veredito: **Defeito**.
3. **Automação:** `tour-guiado.spec.ts`, `[DEFECT] your feed stays empty after follow`.
4. **Screenshot(s):**

![Follow realizado na página do artigo](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-04b-follow-realizado.png)

![Your Feed vazio após follow](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-04c-your-feed-vazio-defeito.png)

#### Teste 5 — Acessar post do global feed

1. **Ação:** No global feed, cliquei no título de um artigo para abrir a página do post.
2. **Resultado:** Página do artigo aberta com título e conteúdo corretos. Veredito: **OK**.
3. **Automação:** `tour-guiado.spec.ts`, `user can open article from global feed by title`.
4. **Screenshot(s):**

![Post aberto a partir do global feed](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-05-post-aberto-do-feed.png)

#### Teste 6 — Curtir posts da própria conta ou outras no feed

1. **Ação:** No global feed, cliquei no coração (curtir) em cards de artigo de outro autor e do próprio autor.
2. **Resultado:** O clique no coração do card não alterou estado nem contagem no feed, tanto para post alheio quanto próprio. Veredito: **Defeito**.
3. **Automação:** `tour-guiado.spec.ts`, `[DEFECT] passo 6 — feed favorite button has no effect`.
4. **Screenshot(s):**

![Like no feed sem efeito (post de outro autor)](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-06-feed-like-sem-efeito-outro.png)

![Like no feed sem efeito (próprio post)](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-06-feed-like-sem-efeito-proprio.png)

#### Teste 7 — Curtir posts na tela do post

1. **Ação:** Na página do artigo, curtí um post de outro usuário; depois, logado como autor do post, conferi se a opção de curtir ou seguir a si mesmo aparece no próprio artigo.
2. **Resultado:** Curtir na página do post funciona para visitante; no próprio artigo o autor não vê botão de curtir nem de seguir a si mesmo. (A checagem de que o artigo curtido aparece na aba de favoritos do perfil fica no **teste 14**.) Veredito: **OK**.
3. **Automação:** `tour-guiado.spec.ts`, `user can favorite article on article page` (o spec usa o termo da API/UI em inglês: *favorite*).
4. **Screenshot(s):**

![Curtir na página do artigo (visitante)](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-07-like-na-tela-do-post.png)

![Autor no próprio artigo sem botões de curtir ou seguir](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-07-post-proprio-sem-like-follow.png)

#### Teste 8 — Desfazer o like já feito

1. **Ação:** Na página do artigo, alternei o curtir várias vezes seguidas.
2. **Resultado:** A contagem de likes oscilou de forma estranha, chegando a valores negativos ou positivos instáveis conforme os cliques. Veredito: **Defeito**.
3. **Automação:** `tour-guiado.spec.ts`, `[DEFECT] passo 8 — favorite count drifts after repeated toggles`.
4. **Screenshot(s):**

![Contagem de likes errática após toggles](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-08-contagem-like-erratica.png)

#### Teste 9 — Comentar em posts

1. **Ação:** Postei um comentário em artigo de outro usuário.
2. **Resultado:** Comentário publicado e visível na seção de comentários. Veredito: **OK**.
3. **Automação:** `tour-guiado.spec.ts`, `user can comment on an article`.
4. **Screenshot(s):**

![Comentário publicado](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-09-comentario-postado.png)

#### Teste 10 — Apagar comentários feitos em post de outro usuário

1. **Ação:** Em artigo alheio, tentei apagar um comentário que eu mesmo tinha escrito.
2. **Resultado:** **Defeito duplo.** (1) O comportamento esperado para quem comentou seria poder apagar o próprio comentário — o clique em Delete não remove o texto. (2) Mesmo adotando a regra mais restritiva (só apagar se for autor do post **e** do comentário), ainda é defeito mostrar o ícone Delete a um visitante que só é autor do comentário, porque a ação falha sem feedback. Veredito: **Defeito**.
3. **Automação:** `tour-guiado.spec.ts`, `[DEFECT] passo 10 — own comment on others article cannot be deleted` (também coberto em `comments.spec.ts`).
4. **Screenshot(s):**

![Antes de tentar apagar comentário em artigo alheio](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-10-antes-de-apagar-comentario.png)

![Comentário não apagado após clique em Delete](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-10-comentario-nao-apagado.png)

#### Teste 11 — Apagar comentários feitos em posts próprios

1. **Ação:** No meu próprio artigo, apaguei um comentário que eu tinha postado.
2. **Resultado:** Comentário removido com sucesso. Veredito: **OK**.
3. **Automação:** `tour-guiado.spec.ts`, `author can delete own comment on own article`.
4. **Screenshot(s):**

![Antes de apagar comentário no próprio artigo](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-11-antes-de-apagar-comentario.png)

![Comentário apagado com sucesso](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-11-comentario-apagado.png)

#### Teste 12 — Apagar post

1. **Ação:** Apaguei um artigo que tinha tag e verifiquei se a tag sumia da lista de tags populares.
2. **Resultado:** O artigo sumiu do feed, mas a tag continuou listada na sidebar. Veredito: **Defeito**.
3. **Automação:** `tour-guiado.spec.ts`, `[DEFECT] passo 12 — deleted article tag persists in popular tags`.
4. **Screenshot(s):**

![Tag persiste na sidebar após apagar o post](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-12-tag-persiste-apos-apagar-post.png)

#### Teste 13 — Acessar próprio perfil

1. **Ação:** Acessei meu próprio perfil pelo menu ou URL direta.
2. **Resultado:** Perfil próprio exibido com username correto. Veredito: **OK**.
3. **Automação:** `tour-guiado.spec.ts`, `user can access own profile`.
4. **Screenshot(s):**

![Próprio perfil acessado](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-13-proprio-perfil.png)

#### Teste 14 — Checar posts favoritos

1. **Ação:** Na aba de artigos favoritados do meu perfil, conferi o post que tinha curtido.
2. **Resultado:** Aba Favorited Articles mostra o artigo curtido. Veredito: **OK**.
3. **Automação:** `tour-guiado.spec.ts`, `user can see favorited article on profile tab`.
4. **Screenshot(s):**

![Aba de artigos favoritados](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-14-aba-favoritos.png)

#### Teste 15 — Acessar perfil de outro usuário

1. **Ação:** Acessei o perfil de outro usuário e exercitei follow/unfollow pelo post e pelo perfil, comparando o estado entre as duas telas.
2. **Resultado:** Follow/unfollow pelo post reflete no perfil; follow pelo perfil não atualiza o botão no post; unfollow pelo perfil reflete no post. Veredito: **Defeito** (seguir no perfil não sincroniza com o post).
3. **Automação:** `tour-guiado.spec.ts` — `passo 15a`, `[DEFECT] passo 15b`, `passo 15c`, `passo 15d`.
4. **Screenshot(s):**

**(a) Follow no post → perfil**

![Follow no post reflete no perfil (botão Unfollow)](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-15a-follow-no-post-reflete-perfil.png)

**(b) Follow no perfil → post (defeito)**

![Follow no perfil do autor](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-15-follow-no-perfil.png)

![Post ainda mostra Follow após follow no perfil](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-15-post-ainda-mostra-follow.png)

**(c) Unfollow no perfil → post**

![Unfollow no perfil reflete no post (botão Follow)](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-15c-unfollow-perfil-reflete-post.png)

**(d) Unfollow no post → perfil**

![Unfollow no post reflete no perfil (botão Follow)](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-15d-depois-follow-no-perfil.png)

#### Teste 16 — Modificar a descrição do próprio perfil

1. **Ação:** Em Settings, alterei a bio e salvei.
2. **Resultado:** Bio atualizada e visível no perfil após reload. Veredito: **OK**.
3. **Automação:** `tour-guiado.spec.ts`, `user can submit profile bio update in settings`.
4. **Screenshot(s):**

![Bio atualizada no perfil](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-16-bio-atualizada.png)

#### Teste 17 — Modificar a foto do próprio perfil

1. **Ação:** Em Settings, selecionei uma nova foto de perfil (`196.jpg`) e cliquei em Update profile; depois saí da página, voltei a Settings e conferi o perfil.

2. **Resultado:** O preview em Settings muda ao escolher o arquivo, mas o **save falha** (HTTP 500: data URL excede `VARCHAR(1024)` na coluna `image`) sem feedback na UI; o perfil permanece com o placeholder e, ao voltar a Settings, o preview retorna ao avatar padrão. Veredito: **Defeito** (foto não persiste nem reflete no perfil).

3. **Automação:** `tour-guiado.spec.ts`, `[DEFECT] passo 17 — profile picture does not persist after save`. Usa `e2e/fixtures/profile-photo.jpg` (~15 KB; data URL ≈ 20k caracteres) para reproduzir o limite da coluna `image`. Asserta erro no PUT, avatar no perfil e preview padrão ao reabrir Settings.

4. **Screenshot(s):**

![Settings antes de escolher foto](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-17-antes-settings.png)

![Preview atualizado após selecionar arquivo](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-17-depois-salvar-preview.png)

![Perfil: foto inalterada (placeholder)](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-17-perfil-foto-inalterada.png)

![Ao voltar a Settings: avatar padrão de novo](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-17-volta-settings-avatar-padrao.png)

#### Teste 18 — Selecionar tag para filtrar posts

1. **Ação:** Na home, cliquei em uma tag na sidebar para filtrar os posts.
2. **Resultado:** O filtro por tag funciona, mas não há bom indicativo visual de filtro ativo nem controle simples para limpar. Veredito: **Discutível**.
3. **Automação:** `tour-guiado.spec.ts`, `[DEFECT] passo 18 — tag filter has no active indicator or clear control`.
4. **Screenshot(s):**

![Filtro por tag sem indicativo visual](realworld-app-angular-v20/docs/tour-guiado/screenshots/passo-18-filtro-tag-sem-indicativo.png)

### Tour Antissocial

1. **Charter.** Fazer o oposto do usuário típico (entradas inválidas, limites, duplicatas, caminhos “errados” e uso sem autenticação) para estressar validações e mensagens de erro.
2. **Método.** Exploração manual em `Tours - Tour antisocial.csv` → spec `e2e/tour-antissocial.spec.ts` (**19** testes) → screenshots via `keyMoment` em `docs/tour-antissocial/screenshots/`. Mesma infraestrutura da seção 3 (`fixtures/index.ts`, `helper.ts`); `waitForHomeFeedReady` só onde o fluxo navega à home fora do sign-up (ex.: teste de username duplicado).



### Percurso teste a teste



#### Teste 1 — Tentar cadastrar usuário com e-mail inválido

1. **Ação:** Tentei cadastrar usuário com e-mail inválido.
2. **Resultado:** Botão Sign up permanece desabilitado. Veredito: **OK**.
3. **Automação:** `tour-antissocial.spec.ts`, `invalid email keeps sign up disabled`.
4. **Screenshot(s):**

![E-mail inválido: botão Sign up desabilitado](realworld-app-angular-v20/docs/tour-antissocial/screenshots/passo-01-email-invalido.png)

#### Teste 2 — Cadastrar com senha vazia

1. **Ação:** No cadastro, testei com senha vazia.
2. **Resultado:** Botão Sign up permanece desabilitado. Veredito: **OK**.
3. **Automação:** `tour-antissocial.spec.ts`, `empty password keeps sign up disabled`.
4. **Screenshot(s):**

![Senha vazia: botão Sign up desabilitado](realworld-app-angular-v20/docs/tour-antissocial/screenshots/passo-02-senha-vazia.png)

#### Teste 3 — Cadastrar com username com espaços

1. **Ação:** No cadastro, testei com username com espaços.
2. **Resultado:** funciona sem problemas. Veredito: **Defeito**.
3. **Automação:** `tour-antissocial.spec.ts`, `[DEFECT] username with spaces can register`.
4. **Screenshot(s):**

![Username com espaços aceito no cadastro](realworld-app-angular-v20/docs/tour-antissocial/screenshots/passo-03-username-com-espacos.png)

#### Teste 4 — Cadastrar com username existente

1. **Ação:** No cadastro, testei com username existente.
2. **Resultado:** Permitiu criação de usuário com nome já existente (segundo cadastro aceito e autenticado). Veredito: **Defeito**.
3. **Automação:** `tour-antissocial.spec.ts`, `[DEFECT] duplicate username allowed to register`.
4. **Screenshot(s):**

**Primeiro cadastro (Settings — username + e-mail originais)**

![Primeiro cadastro com sucesso](realworld-app-angular-v20/docs/tour-antissocial/screenshots/passo-04-primeiro-cadastro-mesmo-username.png)

**Formulário do segundo cadastro (mesmo username, e-mail diferente)**

![Formulário do segundo cadastro com mesmo username](realworld-app-angular-v20/docs/tour-antissocial/screenshots/passo-04-formulario-segundo-mesmo-username.png)

**Segundo cadastro aceito (Settings — mesmo username, outro e-mail)**

![Segundo cadastro com mesmo username aceito](realworld-app-angular-v20/docs/tour-antissocial/screenshots/passo-04-segundo-cadastro-mesmo-username.png)

#### Teste 5 — Cadastrar com email existente

1. **Ação:** No cadastro, testei com email existente.
2. **Resultado:** Permitiu criação de usuário com e-mail já existente (segundo cadastro aceito e autenticado). Veredito: **Defeito**.
3. **Automação:** `tour-antissocial.spec.ts`, `[DEFECT] duplicate email allowed to register`.
4. **Screenshot(s):**

**Primeiro cadastro (Settings — username + e-mail originais)**

![Primeiro cadastro com sucesso](realworld-app-angular-v20/docs/tour-antissocial/screenshots/passo-05-primeiro-cadastro-mesmo-email.png)

**Formulário do segundo cadastro (mesmo e-mail, username diferente)**

![Formulário do segundo cadastro com mesmo e-mail](realworld-app-angular-v20/docs/tour-antissocial/screenshots/passo-05-formulario-segundo-mesmo-email.png)

**Segundo cadastro aceito (Settings — mesmo e-mail, outro username)**

![Segundo cadastro com mesmo e-mail aceito](realworld-app-angular-v20/docs/tour-antissocial/screenshots/passo-05-segundo-cadastro-mesmo-email.png)

#### Teste 6 — Tentar fazer login com credenciais erradas

1. **Ação:** Tentei  fazer login com credenciais erradas.
2. **Resultado:** Alerta de credenciais inválidas exibido. Veredito: **OK**.
3. **Automação:** `tour-antissocial.spec.ts`, `wrong credentials show error alert`.
4. **Screenshot(s):**

![Login com credenciais inválidas: alerta exibido](realworld-app-angular-v20/docs/tour-antissocial/screenshots/passo-06-login-credenciais-erradas.png)

#### Teste 7 — Publicar artigo sem título

1. **Ação:** Tentei publicar artigo sem título.
2. **Resultado:** Não permite, mas nenhum aviso é dado. Veredito: **Defeito**.
3. **Automação:** `tour-antissocial.spec.ts`, `[DEFECT] passo 5 — publish without title stays on editor`.
4. **Screenshot(s):**

![Publicar sem título: permanece no editor](realworld-app-angular-v20/docs/tour-antissocial/screenshots/passo-07-publicar-sem-titulo.png)

#### Teste 8 — Publicar artigo sem assunto

1. **Ação:** Tentei publicar artigo sem assunto.
2. **Resultado:** Não permite, mas nenhum aviso é dado. Veredito: **Defeito**.
3. **Automação:** `tour-antissocial.spec.ts`, `[DEFECT] passo 6 — publish without subject stays on editor`.
4. **Screenshot(s):**

![Publicar sem assunto: permanece no editor](realworld-app-angular-v20/docs/tour-antissocial/screenshots/passo-08-publicar-sem-assunto.png)

#### Teste 9 — Publicar artigo sem contéudo

1. **Ação:** Tentei publicar artigo sem contéudo.
2. **Resultado:** Não permite, mas nenhum aviso é dado. Veredito: **Defeito**.
3. **Automação:** `tour-antissocial.spec.ts`, `[DEFECT] passo 7 — publish without content stays on editor`.
4. **Screenshot(s):**

![Publicar sem conteúdo: permanece no editor](realworld-app-angular-v20/docs/tour-antissocial/screenshots/passo-09-publicar-sem-conteudo.png)

#### Teste 10 — Publicar artigo sem tag

1. **Ação:** Tentei publicar artigo sem tag.
2. **Resultado:** Não permite, mas nenhum aviso é dado (acredito que faria sentido permitir). Veredito: **Defeito**.
3. **Automação:** `tour-antissocial.spec.ts`, `[DEFECT] passo 8 — publish without tag stays on editor`.
4. **Screenshot(s):**

![Publicar sem tag: permanece no editor](realworld-app-angular-v20/docs/tour-antissocial/screenshots/passo-10-publicar-sem-tag.png)

#### Teste 11 — Publicar artigo com título gigante

1. **Ação:** Tentei publicar artigo com título gigante.
2. **Resultado:** Não permite, mas erro genérico "Something went wrong. Please try again". Veredito: **Defeito**.
3. **Automação:** `tour-antissocial.spec.ts`, `[DEFECT] huge title shows generic error on publish`.
4. **Screenshot(s):**

![Título gigante: alerta genérico](realworld-app-angular-v20/docs/tour-antissocial/screenshots/passo-11-titulo-gigante-erro-generico.png)

#### Teste 12 — Publicar artigo com assunto gigante

1. **Ação:** Tentei publicar artigo com assunto gigante.
2. **Resultado:** Não permite, mas erro genérico "Something went wrong. Please try again". Veredito: **Defeito**.
3. **Automação:** `tour-antissocial.spec.ts`, `[DEFECT] huge subject shows generic error on publish`.
4. **Screenshot(s):**

![Assunto gigante: alerta genérico](realworld-app-angular-v20/docs/tour-antissocial/screenshots/passo-12-assunto-gigante-erro-generico.png)

#### Teste 13 — Publicar artigo com contéudo gigante

1. **Ação:** Tentei publicar artigo com contéudo gigante.
2. **Resultado:** Permite, mas texto não carrega na pagina e trava o navegador. Veredito: **Defeito**.
3. **Automação:** `tour-antissocial.spec.ts`, `[DEFECT] huge content article can be published`.

4. **Screenshot(s):**

![Conteúdo gigante publicado](realworld-app-angular-v20/docs/tour-antissocial/screenshots/passo-13-conteudo-gigante-publicado.png)

#### Teste 14 — Comentar em artigo com comentário vazio

1. **Ação:** Tentei comentar em artigo com comentário vazio.
2. **Resultado:** Botão Post permanece desabilitado. Veredito: **OK**.
3. **Automação:** `tour-antissocial.spec.ts`, `empty comment keeps post button disabled`.
4. **Screenshot(s):**

![Comentário vazio: botão Post desabilitado](realworld-app-angular-v20/docs/tour-antissocial/screenshots/passo-14-comentario-vazio-desabilitado.png)

#### Teste 15 — Adicionar comentário muito longo

1. **Ação:** Tentei adicionar comentário muito longo.
2. **Resultado:** Permite aparentemente sem limites. Veredito: **Defeito**.
3. **Automação:** `tour-antissocial.spec.ts`, `[DEFECT] very long comment can be posted`.
4. **Screenshot(s):**

![Comentário muito longo aceito](realworld-app-angular-v20/docs/tour-antissocial/screenshots/passo-15-comentario-muito-longo.png)

#### Teste 16 — Adicionar a mesma tag duas vezes no artigo

1. **Ação:** Tentei adicionar a mesma tag duas vezes no artigo.
2. **Resultado:** Artigo publicado com uma única tag (deduplicação). Veredito: **OK**.
3. **Automação:** `tour-antissocial.spec.ts`, `duplicate tags in article publish once`.
4. **Screenshot(s):**

![Artigo publicado com uma única tag (deduplicada)](realworld-app-angular-v20/docs/tour-antissocial/screenshots/passo-16-tag-duplicada-deduplicada.png)

#### Teste 17 — Favoritar um artigo sem estar logado

1. **Ação:** Favoritar um artigo sem estar logado.
2. **Resultado:** Leva para tela de login. Veredito: **OK**.
3. **Automação:** `tour-antissocial.spec.ts`, `favorite without login redirects to login`.
4. **Screenshot(s):**

![Favoritar sem login redireciona para login](realworld-app-angular-v20/docs/tour-antissocial/screenshots/passo-17-favoritar-sem-login.png)

#### Teste 18 — Acessar URL de perfil inexistente

1. **Ação:** Acessar URL de perfil inexistente.
2. **Resultado:** leva a uma tela de loading… infinita. Veredito: **Defeito**.
3. **Automação:** `tour-antissocial.spec.ts`, `[DEFECT] nonexistent profile stays on loading`.
4. **Screenshot(s):**

![Perfil inexistente em loading infinito](realworld-app-angular-v20/docs/tour-antissocial/screenshots/passo-18-perfil-inexistente-loading.png)

#### Teste 19 — Seguir usuário deslogado

1. **Ação:** Seguir usuário deslogado.
2. **Resultado:** Botão apenas alterna rapido para o estado "following" e depois volta ao estado "follow". Veredito: **Defeito**.
3. **Automação:** `tour-antissocial.spec.ts`, `[DEFECT] follow button reverts when logged out`.
4. **Screenshot(s):** Não foi possível capturar o comportamento em screenshot estático: a alternância Follow → Following → Follow ocorre em frações de segundo (o spec usa polling a cada 50–200 ms e ainda assim pode não registrar o estado intermediário). A evidência fica no assert do teste e na observação manual do CSV.

---

