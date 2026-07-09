# Tour Guiado — Conduit (RealWorld Angular)

- **baseURL:** `http://localhost:4200`
- **Data/hora da execução:** 2026-07-06 01:36 (ESAST)
- **Suíte:** [`e2e/tour-guiado.spec.ts`](../../e2e/tour-guiado.spec.ts) — 17 testes Playwright cobrindo os 18 passos do tour exploratório manual ([`Tour guiado.csv`](../../../Tour%20guiado.csv))
- **Resultado da execução:** 17/17 testes **passaram** (exit code 0, duração ~26 s na rodada combinada com tour-antissocial)

> **Nota sobre testes `[DEFECT]`:** quando o teste **passa**, a suíte **reproduziu e verificou** o defeito descrito no CSV (asserts intencionalmente documentam comportamento incorreto). Se um teste `[DEFECT]` **falhar** em execuções futuras, o defeito pode ter sido corrigido ou o teste pode ter quebrado por outro motivo.

---

## Resumo

| Passo | Ação (CSV) | Defeito? | Cobertura automatizada | Resultado |
|-------|------------|----------|------------------------|-----------|
| 1 | Criar conta | Não | Sim — `user can sign up and publish first post` | Passou |
| 2 | Criar post | Não | Sim — `user can sign up and publish first post` | Passou |
| 3 | Acessar global feed | Não | Sim — `global feed tab lists seeded articles` | Passou |
| 4 | Criar outra conta, seguir a primeira conta através do post e checar "Your feed" | Sim | Sim — `[DEFECT] your feed stays empty after follow` | Passou |
| 5 | Acessar post do global feed | Não | Sim — `user can open article from global feed by title` | Passou |
| 6 | Curtir posts da própria conta ou outras no feed | Sim | Sim — `[DEFECT] passo 6 — feed favorite button has no effect` | Passou |
| 7 | Curtir posts na tela do post | Não | Sim — `user can favorite article on article page` | Passou |
| 8 | Desfazer o like já feito | Sim | Sim — `[DEFECT] passo 8 — favorite count drifts after repeated toggles` | Passou |
| 9 | Comentar em posts | Não | Sim — `user can comment on an article` | Passou |
| 10 | Apagar comentários feitos em post de outro usuário | Sim | Sim — `[DEFECT] passo 10 — own comment on others article cannot be deleted` | Passou |
| 11 | Apagar comentários feitos em posts próprios | Não | Sim — `author can delete own comment on own article` | Passou |
| 12 | Apagar post | Sim | Sim — `[DEFECT] passo 12 — deleted article tag persists in popular tags` | Passou |
| 13 | Acessar próprio perfil | Não | Sim — `user can access own profile` | Passou |
| 14 | Checar posts favoritos | Não | Sim — `user can open favorited articles tab on profile` | Passou |
| 15 | Acessar perfil de outro usuário | Sim | Sim — `[DEFECT] passo 15 — follow on profile does not sync to article page` | Passou |
| 16 | Modificar a descrição do próprio perfil | Não | Sim — `user can submit profile bio update in settings` | Passou |
| 17 | Modificar a foto do próprio perfil | Sim | Sim — `[DEFECT] passo 17 — profile picture update has no effect` | Passou |
| 18 | Selecionar tag para filtrar posts | Sim | Sim — `tag filter narrows articles on home` | Passou |

---

## Passo 01 — Criar conta

**Ação (CSV):** Criar conta

**Teste Playwright:** `user can sign up and publish first post`

**Resultado esperado vs observado:** Conta criada com sucesso; usuário autenticado e redirecionado para o fluxo de publicação.

![Passo 01 — conta criada](screenshots/passo-01-conta-criada.png?v=202607060142)

---

## Passo 02 — Criar post

**Ação (CSV):** Criar post

**Teste Playwright:** `user can sign up and publish first post`

**Resultado esperado vs observado:** Artigo publicado; título visível na página do artigo.

![Passo 02 — post publicado](screenshots/passo-02-post-publicado.png?v=202607060142)

---

## Passo 03 — Acessar global feed

**Ação (CSV):** Acessar global feed

**Teste Playwright:** `global feed tab lists seeded articles`

**Resultado esperado vs observado:** Aba Global Feed exibe artigos publicados, incluindo o artigo de teste filtrado por tag.

![Passo 03 — global feed](screenshots/passo-03-global-feed.png?v=202607060142)

---

## Passo 04 — Criar outra conta, seguir a primeira conta através do post e checar "Your feed"

**Ação (CSV):** Criar outra conta, seguir a primeira conta através do post e checar "Your feed"

**Teste Playwright:** `[DEFECT] your feed stays empty after follow`

**Resultado esperado vs observado:** Após seguir o autor pelo botão no artigo, a aba "Your feed" deveria listar posts do autor seguido. **Observado:** feed permanece vazio (mensagem "No articles yet" / "Follow some authors"); artigo do autor **não** aparece.

> **Defeito (CSV):** Nenhum post aparece, mesmo se o primeiro usuário postar outra coisa.
>
> **Verificação automatizada:** Sim — o teste asserta que o feed continua vazio após o follow.

![Passo 04 — follow realizado](screenshots/passo-04b-follow-realizado.png?v=202607060142)

![Passo 04 — Your feed vazio (defeito)](screenshots/passo-04c-your-feed-vazio-defeito.png?v=202607060142)

---

## Passo 05 — Acessar post do global feed

**Ação (CSV):** Acessar post do global feed

**Teste Playwright:** `user can open article from global feed by title`

**Resultado esperado vs observado:** Clicar no título do artigo no feed global abre a página do artigo com URL e heading corretos.

![Passo 05 — post aberto a partir do feed](screenshots/passo-05-post-aberto-do-feed.png?v=202607060142)

---

## Passo 06 — Curtir posts da própria conta ou outras no feed

**Ação (CSV):** Curtir posts da própria conta ou outras no feed

**Teste Playwright:** `[DEFECT] passo 6 — feed favorite button has no effect`

**Resultado esperado vs observado:** Botão de favoritar no card do feed deveria alterar estado visual ao clicar. **Observado:** classe CSS do botão permanece idêntica após o clique — nenhum efeito visível.

> **Defeito (CSV):** Nada acontece.
>
> **Verificação automatizada:** Sim — assert compara `class` antes e depois do clique.

![Passo 06 — artigo publicado (setup)](screenshots/passo-06-setup-artigo-publicado.png?v=202607060142)

![Passo 06 — like no feed sem efeito](screenshots/passo-06-feed-like-sem-efeito.png?v=202607060142)

---

## Passo 07 — Curtir posts na tela do post

**Ação (CSV):** Curtir posts na tela do post

**Teste Playwright:** `user can favorite article on article page`

**Resultado esperado vs observado:** Favoritar na página do artigo funciona; botão adquire classe de estado ativo (`bg-emerald-600`). Comportamento correto para artigo de outro usuário.

![Passo 07 — like na tela do post](screenshots/passo-07-like-na-tela-do-post.png?v=202607060142)

---

## Passo 08 — Desfazer o like já feito

**Ação (CSV):** Desfazer o like já feito

**Teste Playwright:** `[DEFECT] passo 8 — favorite count drifts after repeated toggles`

**Resultado esperado vs observado:** Contagem de likes deveria alternar de forma previsível entre favoritar e desfavoritar. **Observado:** após cliques repetidos, a contagem oscila de forma errática e atinge valores **negativos**.

> **Defeito (CSV):** Comportamento muito estranho — número de likes aumenta e depois diminui para os negativos conforme cliques são realizados.
>
> **Verificação automatizada:** Sim — assert verifica `counts.some((n) => n < 0)`.

![Passo 08 — contagem de like errática](screenshots/passo-08-contagem-like-erratica.png?v=202607060142)

---

## Passo 09 — Comentar em posts

**Ação (CSV):** Comentar em posts

**Teste Playwright:** `user can comment on an article`

**Resultado esperado vs observado:** Comentário enviado aparece na seção de comentários do artigo.

![Passo 09 — comentário postado](screenshots/passo-09-comentario-postado.png?v=202607060142)

---

## Passo 10 — Apagar comentários feitos em post de outro usuário

**Ação (CSV):** Apagar comentários feitos em post de outro usuário

**Teste Playwright:** `[DEFECT] passo 10 — own comment on others article cannot be deleted`

**Resultado esperado vs observado:** Usuário deveria poder apagar o próprio comentário em artigo alheio. **Observado:** botão de apagar é exibido (comportamento questionável), mas após o clique o comentário **permanece** na página.

> **Defeito (CSV):** Nada acontece.
>
> **Verificação automatizada:** Sim — assert verifica que o comentário continua visível após tentativa de exclusão.

![Passo 10 — antes de apagar comentário](screenshots/passo-10-antes-de-apagar-comentario.png?v=202607060142)

![Passo 10 — comentário não apagado](screenshots/passo-10-comentario-nao-apagado.png?v=202607060142)

---

## Passo 11 — Apagar comentários feitos em posts próprios

**Ação (CSV):** Apagar comentários feitos em posts próprios

**Teste Playwright:** `author can delete own comment on own article`

**Resultado esperado vs observado:** Autor consegue apagar comentário no próprio artigo; comentário some da seção e a URL permanece na página do artigo.

![Passo 11 — antes de apagar comentário](screenshots/passo-11-antes-de-apagar-comentario.png?v=202607060142)

![Passo 11 — comentário apagado](screenshots/passo-11-comentario-apagado.png?v=202607060142)

---

## Passo 12 — Apagar post

**Ação (CSV):** Apagar post

**Teste Playwright:** `[DEFECT] passo 12 — deleted article tag persists in popular tags`

**Resultado esperado vs observado:** Post é apagado e usuário retorna à home. **Observado:** post some, mas a **tag do artigo excluído permanece** na lista de tags populares.

> **Defeito (CSV):** Post apaga corretamente, mas as tags persistem.
>
> **Verificação automatizada:** Sim — assert verifica visibilidade da tag após exclusão do artigo.

![Passo 12 — tag persiste após apagar post](screenshots/passo-12-tag-persiste-apos-apagar-post.png?v=202607060142)

---

## Passo 13 — Acessar próprio perfil

**Ação (CSV):** Acessar próprio perfil

**Teste Playwright:** `user can access own profile`

**Resultado esperado vs observado:** Perfil do usuário logado carrega com heading exibindo o username.

![Passo 13 — próprio perfil](screenshots/passo-13-proprio-perfil.png?v=202607060142)

---

## Passo 14 — Checar posts favoritos

**Ação (CSV):** Checar posts favoritos

**Teste Playwright:** `user can open favorited articles tab on profile`

**Resultado esperado vs observado:** Aba de artigos favoritados no perfil fica visível e acessível.

![Passo 14 — aba favoritos](screenshots/passo-14-aba-favoritos.png?v=202607060142)

---

## Passo 15 — Acessar perfil de outro usuário

**Ação (CSV):** Acessar perfil de outro usuário

**Teste Playwright:** `[DEFECT] passo 15 — follow on profile does not sync to article page`

**Resultado esperado vs observado:** Seguir pelo perfil deveria refletir no botão Follow/Unfollow da página do artigo. **Observado:** após Unfollow no perfil (estado "Unfollow" visível), a página do artigo ainda mostra botão **"Follow"** — follow pelo perfil não sincroniza com o post.

> **Defeito (CSV):** Comportamento estranho entre follow do post e do perfil — seguir no perfil não faz aparecer que estamos seguindo no post; unfollow pelo perfil reflete no post.
>
> **Verificação automatizada:** Sim — assert verifica `Follow` na página do artigo após follow no perfil.

![Passo 15 — follow no perfil](screenshots/passo-15-follow-no-perfil.png?v=202607060142)

![Passo 15 — post ainda mostra Follow](screenshots/passo-15-post-ainda-mostra-follow.png?v=202607060142)

---

## Passo 16 — Modificar a descrição do próprio perfil

**Ação (CSV):** Modificar a descrição do próprio perfil

**Teste Playwright:** `user can submit profile bio update in settings`

**Resultado esperado vs observado:** Bio atualizada com sucesso; página de Settings permanece acessível após submit.

![Passo 16 — bio atualizada](screenshots/passo-16-bio-atualizada.png?v=202607060142)

---

## Passo 17 — Modificar a foto do próprio perfil

**Ação (CSV):** Modificar a foto do próprio perfil

**Teste Playwright:** `[DEFECT] passo 17 — profile picture update has no effect`

**Resultado esperado vs observado:** Selecionar imagem e clicar "Update profile" deveria persistir a foto ou redirecionar com feedback. **Observado:** preview local funciona (data URL), mas após submit a página permanece em Settings sem efeito aparente de persistência.

> **Defeito (CSV):** Nada acontece ao clicar Update profile — não há aviso ou mudança de página.
>
> **Verificação automatizada:** Sim — asserts verificam que a URL permanece em `/settings` e o heading "Settings" continua visível.

![Passo 17 — foto selecionada](screenshots/passo-17-foto-selecionada.png?v=202607060142)

![Passo 17 — sem mudança após update](screenshots/passo-17-sem-mudanca-apos-update.png?v=202607060142)

---

## Passo 18 — Selecionar tag para filtrar posts

**Ação (CSV):** Selecionar tag para filtrar posts

**Teste Playwright:** `tag filter narrows articles on home`

**Resultado esperado vs observado:** Filtro por tag funciona — artigo com a tag selecionada aparece na lista. **Observado (defeito):** não há indicativo visual claro de qual tag está ativa nem forma simples de desselecionar o filtro (evidência visual apenas; sem assert de defeito na suíte).

> **Defeito (CSV):** Filtro funciona, mas não há indicativo de filtro selecionado e não há maneira simples de desselecionar.
>
> **Verificação automatizada:** Parcial — screenshot `passo-18-filtro-tag-sem-indicativo` documenta a UI; o teste asserta apenas que o filtro **funciona** (artigo visível), não o defeito de UX.

![Passo 18 — filtro por tag sem indicativo visual](screenshots/passo-18-filtro-tag-sem-indicativo.png?v=202607060142)

---

## Defeitos encontrados

| Passo | Resumo | Status na automação |
|-------|--------|---------------------|
| [04](#passo-04--criar-outra-conta-seguir-a-primeira-conta-através-do-post-e-checar-your-feed) | Your feed vazio após follow pelo artigo | **Coberto** — `[DEFECT] your feed stays empty after follow` |
| [06](#passo-06--curtir-posts-da-própria-conta-ou-outras-no-feed) | Botão de like no feed não tem efeito | **Coberto** — `[DEFECT] passo 6 — feed favorite button has no effect` |
| [08](#passo-08--desfazer-o-like-já-feito) | Contagem de likes errática / negativa | **Coberto** — `[DEFECT] passo 8 — favorite count drifts after repeated toggles` |
| [10](#passo-10--apagar-comentários-feitos-em-post-de-outro-usuário) | Comentário próprio em post alheio não apaga | **Coberto** — `[DEFECT] passo 10 — own comment on others article cannot be deleted` |
| [12](#passo-12--apagar-post) | Tag persiste após apagar artigo | **Coberto** — `[DEFECT] passo 12 — deleted article tag persists in popular tags` |
| [15](#passo-15--acessar-perfil-de-outro-usuário) | Follow no perfil não sincroniza com o post | **Coberto** — `[DEFECT] passo 15 — follow on profile does not sync to article page` |
| [17](#passo-17--modificar-a-foto-do-próprio-perfil) | Update profile não persiste foto | **Coberto** — `[DEFECT] passo 17 — profile picture update has no effect` |
| [18](#passo-18--selecionar-tag-para-filtrar-posts) | Filtro sem indicativo visual / sem desselecionar | **Parcial** — `tag filter narrows articles on home` (evidência visual; sem assert de defeito) |

Nesta execução, todos os testes `[DEFECT]` com assert **passaram**, confirmando que os 7 defeitos assertados **ainda estão presentes**.

---

## Lacunas de automação

### Passos sem teste

**Nenhum** — os 18 passos do CSV possuem cobertura na suíte (passos 1 e 2 compartilham um único teste).

### Screenshots ausentes nesta execução

Todos os screenshots esperados pela suíte atual foram gerados em 2026-07-06 01:35–01:36.

| Arquivo esperado | Status |
|------------------|--------|
| `passo-01-conta-criada.png` … `passo-18-filtro-tag-sem-indicativo.png` (27 arquivos da suíte atual) | Presentes |

### Sub-passos visuais não capturados

- **`passo-04a-artigo-do-autor-publicado.png`** — arquivo legado no disco, **não** produzido pela suíte atual (setup antigo com `describe.serial`). A publicação explícita do autor antes do follow não é mais fotografada separadamente.

### Nuances do CSV não assertadas

- **Passo 7:** CSV menciona que posts do mesmo usuário não têm opção de like/seguir no feed — a suíte valida apenas o fluxo feliz em artigo de outro usuário na página do post.
- **Passo 18:** defeito de UX (falta de indicativo visual e desseleção) documentado apenas por screenshot, sem assert automatizado.
