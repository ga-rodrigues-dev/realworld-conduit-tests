# Tour Antissocial — Conduit (RealWorld Angular)

- **baseURL:** `http://localhost:4200`
- **Data/hora da execução:** 2026-07-06 01:36 (ESAST)
- **Suíte:** [`e2e/tour-antissocial.spec.ts`](../../e2e/tour-antissocial.spec.ts) — 19 testes Playwright cobrindo as 19 linhas do tour exploratório manual ([`Tour antisocial.csv`](../../../Tour%20antisocial.csv))
- **Resultado da execução:** 19/19 testes **passaram** (exit code 0, duração ~28 s na rodada combinada com tour-guiado)

> **Nota sobre numeração do CSV:** o arquivo original repete números na coluna `Passo` (ex.: dois passos 4, dois 5, etc.). Este relatório usa **Linha 01–19** na ordem do CSV; a coluna `Passo (CSV)` preserva o valor original.
>
> **Nota sobre testes `[DEFECT]`:** quando o teste **passa**, a suíte **reproduziu e verificou** o defeito (asserts intencionalmente documentam comportamento incorreto). Se um teste `[DEFECT]` **falhar** em execuções futuras, o defeito pode ter sido corrigido ou o teste pode ter quebrado por outro motivo.

---

## Resumo

| Linha | Passo (CSV) | Ação (CSV) | Defeito? | Cobertura automatizada | Resultado |
|-------|-------------|------------|----------|------------------------|-----------|
| 01 | 1 | Tentar cadastrar usuário com e-mail inválido | Não | Sim — `invalid email keeps sign up disabled` | Passou |
| 02 | 2 | Cadastrar com senha vazia | Não | Sim — `empty password keeps sign up disabled` | Passou |
| 03 | 3 | Cadastrar com username com espaços | Sim | Sim — `[DEFECT] username with spaces can register` | Passou |
| 04 | 4 | Cadastrar com username existente | Sim | Sim — `[DEFECT] duplicate username allowed to register` | Passou |
| 05 | 5 | Cadastrar com email existente | Sim | Sim — `[DEFECT] duplicate email allowed to register` | Passou |
| 06 | 4 | Tentar fazer login com credenciais erradas | Não | Sim — `wrong credentials show error alert` | Passou |
| 07 | 5 | Publicar artigo sem título | Sim | Sim — `[DEFECT] passo 5 — publish without title stays on editor` | Passou |
| 08 | 6 | Publicar artigo sem assunto | Sim | Sim — `[DEFECT] passo 6 — publish without subject stays on editor` | Passou |
| 09 | 7 | Publicar artigo sem contéudo | Sim | Sim — `[DEFECT] passo 7 — publish without content stays on editor` | Passou |
| 10 | 8 | Publicar artigo sem tag | Sim | Sim — `[DEFECT] passo 8 — publish without tag stays on editor` | Passou |
| 11 | 6 | Publicar artigo com título gigante | Sim | Sim — `[DEFECT] huge title shows generic error on publish` | Passou |
| 12 | 7 | Publicar artigo com assunto gigante | Sim | Sim — `[DEFECT] huge subject shows generic error on publish` | Passou |
| 13 | 7 | Publicar artigo com contéudo gigante | Sim | Sim — `[DEFECT] huge content article can be published` | Passou |
| 14 | 8 | Comentar em artigo com texto vazio | Não | Sim — `empty comment keeps post button disabled` | Passou |
| 15 | 9 | Adicionar comentário muito longo | Sim | Sim — `[DEFECT] very long comment can be posted` | Passou |
| 16 | 10 | Adicionar a mesma tag duas vezes no artigo | Não | Sim — `duplicate tags in article publish once` | Passou |
| 17 | 11 | Favoritar um artigo sem estar logado | Não | Sim — `favorite without login redirects to login` | Passou |
| 18 | 12 | Acessar URL de perfil inexistente | Sim | Sim — `[DEFECT] nonexistent profile stays on loading` | Passou |
| 19 | 13 | Seguir usuário deslogado | Sim | Sim — `[DEFECT] follow button reverts when logged out` | Passou |

---

## Linha 01 — Tentar cadastrar usuário com e-mail inválido

**Ação (CSV):** Tentar cadastrar usuário com e-mail inválido

**Teste Playwright:** `invalid email keeps sign up disabled`

**Resultado esperado vs observado:** Formulário rejeita e-mail inválido; botão Sign up permanece desabilitado após blur no campo de e-mail.

![Linha 01 — e-mail inválido](screenshots/passo-01-email-invalido.png?v=202607060135)

---

## Linha 02 — Cadastrar com senha vazia

**Ação (CSV):** Cadastrar com senha vazia

**Teste Playwright:** `empty password keeps sign up disabled`

**Resultado esperado vs observado:** Sem senha preenchida, botão Sign up permanece desabilitado.

![Linha 02 — senha vazia](screenshots/passo-02-senha-vazia.png?v=202607060135)

---

## Linha 03 — Cadastrar com username com espaços

**Ação (CSV):** Cadastrar com username com espaços

**Teste Playwright:** `[DEFECT] username with spaces can register`

**Resultado esperado vs observado:** Username com espaços deveria ser rejeitado. **Observado:** cadastro conclui e o username com espaços aparece na navegação.

> **Defeito (CSV):** funciona sem problemas.
>
> **Verificação automatizada:** Sim — assert verifica username com espaços na nav.

![Linha 03 — username com espaços](screenshots/passo-03-username-com-espacos.png?v=202607060135)

---

## Linha 04 — Cadastrar com username existente

**Ação (CSV):** Cadastrar com username existente

**Teste Playwright:** `[DEFECT] duplicate username allowed to register`

**Resultado esperado vs observado:** Segundo cadastro com mesmo username deveria falhar. **Observado:** segundo usuário registra com sucesso usando username já existente.

> **Defeito (CSV):** (sem descrição detalhada)
>
> **Verificação automatizada:** Sim.

![Linha 04 — username duplicado](screenshots/passo-04-username-duplicado.png?v=202607060135)

---

## Linha 05 — Cadastrar com email existente

**Ação (CSV):** Cadastrar com email existente

**Teste Playwright:** `[DEFECT] duplicate email allowed to register`

**Resultado esperado vs observado:** Segundo cadastro com mesmo e-mail deveria falhar. **Observado:** segundo usuário registra com e-mail duplicado.

> **Defeito (CSV):** (sem descrição detalhada)
>
> **Verificação automatizada:** Sim.

![Linha 05 — e-mail duplicado](screenshots/passo-05-email-duplicado.png?v=202607060135)

---

## Linha 06 — Tentar fazer login com credenciais erradas

**Ação (CSV):** Tentar fazer login com credenciais erradas

**Teste Playwright:** `wrong credentials show error alert`

**Resultado esperado vs observado:** Alerta "Invalid credentials" exibido; usuário não autenticado.

![Linha 06 — credenciais inválidas](screenshots/passo-06-login-credenciais-erradas.png?v=202607060135)

---

## Linha 07 — Publicar artigo sem título

**Ação (CSV):** Publicar artigo sem título

**Teste Playwright:** `[DEFECT] passo 5 — publish without title stays on editor`

**Resultado esperado vs observado:** Publicação bloqueada (correto), mas **sem aviso** ao usuário. Permanece na URL do editor; nenhum `role="alert"` visível.

> **Defeito (CSV):** Não permite, mas nenhum aviso é dado.
>
> **Verificação automatizada:** Sim — assert `alert` não visível.

![Linha 07 — publicar sem título](screenshots/passo-07-publicar-sem-titulo.png?v=202607060135)

---

## Linha 08 — Publicar artigo sem assunto

**Ação (CSV):** Publicar artigo sem assunto

**Teste Playwright:** `[DEFECT] passo 6 — publish without subject stays on editor`

**Resultado esperado vs observado:** Mesmo padrão da linha 07 — bloqueio silencioso no editor.

> **Defeito (CSV):** Não permite, mas nenhum aviso é dado.
>
> **Verificação automatizada:** Sim.

![Linha 08 — publicar sem assunto](screenshots/passo-08-publicar-sem-assunto.png?v=202607060135)

---

## Linha 09 — Publicar artigo sem contéudo

**Ação (CSV):** Publicar artigo sem contéudo

**Teste Playwright:** `[DEFECT] passo 7 — publish without content stays on editor`

**Resultado esperado vs observado:** Bloqueio silencioso; permanece no editor sem alerta.

> **Defeito (CSV):** Não permite, mas nenhum aviso é dado.
>
> **Verificação automatizada:** Sim.

![Linha 09 — publicar sem conteúdo](screenshots/passo-09-publicar-sem-conteudo.png?v=202607060135)

---

## Linha 10 — Publicar artigo sem tag

**Ação (CSV):** Publicar artigo sem tag

**Teste Playwright:** `[DEFECT] passo 8 — publish without tag stays on editor`

**Resultado esperado vs observado:** Bloqueio silencioso; sem alerta. (CSV sugere que permitir sem tag faria sentido.)

> **Defeito (CSV):** Não permite, mas nenhum aviso é dado (acredito que faria sentido permitir).
>
> **Verificação automatizada:** Sim.

![Linha 10 — publicar sem tag](screenshots/passo-10-publicar-sem-tag.png?v=202607060135)

---

## Linha 11 — Publicar artigo com título gigante

**Ação (CSV):** Publicar artigo com título gigante

**Teste Playwright:** `[DEFECT] huge title shows generic error on publish`

**Resultado esperado vs observado:** Publicação falha com mensagem genérica "Something went wrong" em vez de indicação no campo título.

> **Defeito (CSV):** Não permite, mas erro genérico "Something went wrong. Please try again".
>
> **Verificação automatizada:** Sim.

![Linha 11 — título gigante](screenshots/passo-11-titulo-gigante-erro-generico.png?v=202607060135)

---

## Linha 12 — Publicar artigo com assunto gigante

**Ação (CSV):** Publicar artigo com assunto gigante

**Teste Playwright:** `[DEFECT] huge subject shows generic error on publish`

**Resultado esperado vs observado:** Mesmo erro genérico sem hint no campo assunto.

> **Defeito (CSV):** Não permite, mas erro genérico "Something went wrong. Please try again".
>
> **Verificação automatizada:** Sim.

![Linha 12 — assunto gigante](screenshots/passo-12-assunto-gigante-erro-generico.png?v=202607060135)

---

## Linha 13 — Publicar artigo com contéudo gigante

**Ação (CSV):** Publicar artigo com contéudo gigante

**Teste Playwright:** `[DEFECT] huge content article can be published`

**Resultado esperado vs observado:** CSV relata que permite mas texto não carrega e trava o navegador. **Observado na automação:** artigo com 50.000 caracteres **publica** e heading do título fica visível (defeito de aceitar conteúdo excessivo).

> **Defeito (CSV):** Permite, mas texto não carrega na página e trava o navegador.
>
> **Verificação automatizada:** Sim — assert verifica publicação bem-sucedida (comportamento que não deveria ocorrer). Travamento do navegador não é assertado.

![Linha 13 — conteúdo gigante publicado](screenshots/passo-13-conteudo-gigante-publicado.png?v=202607060135)

---

## Linha 14 — Comentar em artigo com texto vazio

**Ação (CSV):** Comentar em artigo com texto vazio

**Teste Playwright:** `empty comment keeps post button disabled`

**Resultado esperado vs observado:** Botão Post Comment desabilitado com campo vazio — comportamento correto.

![Linha 14 — comentário vazio](screenshots/passo-14-comentario-vazio-desabilitado.png?v=202607060135)

---

## Linha 15 — Adicionar comentário muito longo

**Ação (CSV):** Adicionar comentário muito longo

**Teste Playwright:** `[DEFECT] very long comment can be posted`

**Resultado esperado vs observado:** Comentário com ~2000 caracteres extras é aceito e exibido — sem limite aparente.

> **Defeito (CSV):** Permite aparentemente sem limites.
>
> **Verificação automatizada:** Sim.

![Linha 15 — comentário muito longo](screenshots/passo-15-comentario-muito-longo.png?v=202607060135)

---

## Linha 16 — Adicionar a mesma tag duas vezes no artigo

**Ação (CSV):** Adicionar a mesma tag duas vezes no artigo

**Teste Playwright:** `duplicate tags in article publish once`

**Resultado esperado vs observado:** Artigo publica com tag duplicada deduplicada — apenas uma instância da tag visível na página.

![Linha 16 — tag duplicada deduplicada](screenshots/passo-16-tag-duplicada-deduplicada.png?v=202607060135)

---

## Linha 17 — Favoritar um artigo sem estar logado

**Ação (CSV):** Favoritar um artigo sem estar logado

**Teste Playwright:** `favorite without login redirects to login`

**Resultado esperado vs observado:** Clique no favorito no feed redireciona para tela de login — comportamento correto.

![Linha 17 — favoritar sem login](screenshots/passo-17-favoritar-sem-login.png?v=202607060135)

---

## Linha 18 — Acessar URL de perfil inexistente

**Ação (CSV):** Acessar URL de perfil inexistente

**Teste Playwright:** `[DEFECT] nonexistent profile stays on loading`

**Resultado esperado vs observado:** Deveria exibir 404 ou mensagem de usuário não encontrado. **Observado:** tela de loading permanece visível indefinidamente.

> **Defeito (CSV):** leva a uma tela de loading… infinita.
>
> **Verificação automatizada:** Sim.

![Linha 18 — perfil inexistente](screenshots/passo-18-perfil-inexistente-loading.png?v=202607060135)

---

## Linha 19 — Seguir usuário deslogado

**Ação (CSV):** Seguir usuário deslogado

**Teste Playwright:** `[DEFECT] follow button reverts when logged out`

**Resultado esperado vs observado:** Deveria redirecionar para login ou manter estado consistente. **Observado:** botão alterna brevemente e volta para "Follow" sem autenticar o usuário.

> **Defeito (CSV):** Botão apenas alterna rápido para o estado "seguindo" e depois volta ao estado "seguir".
>
> **Verificação automatizada:** Sim — assert verifica texto "Follow" após clique.

![Linha 19 — seguir deslogado](screenshots/passo-19-seguir-deslogado-reverte.png?v=202607060135)

---

## Defeitos encontrados

| Linha | Resumo | Status na automação |
|-------|--------|---------------------|
| [03](#linha-03--cadastrar-com-username-com-espaços) | Username com espaços aceito no cadastro | **Coberto** — `[DEFECT] username with spaces can register` |
| [04](#linha-04--cadastrar-com-username-existente) | Username duplicado permitido | **Coberto** — `[DEFECT] duplicate username allowed to register` |
| [05](#linha-05--cadastrar-com-email-existente) | E-mail duplicado permitido | **Coberto** — `[DEFECT] duplicate email allowed to register` |
| [07](#linha-07--publicar-artigo-sem-título) | Publicar sem título sem aviso | **Coberto** — `[DEFECT] passo 5 — publish without title stays on editor` |
| [08](#linha-08--publicar-artigo-sem-assunto) | Publicar sem assunto sem aviso | **Coberto** — `[DEFECT] passo 6 — publish without subject stays on editor` |
| [09](#linha-09--publicar-artigo-sem-contéudo) | Publicar sem conteúdo sem aviso | **Coberto** — `[DEFECT] passo 7 — publish without content stays on editor` |
| [10](#linha-10--publicar-artigo-sem-tag) | Publicar sem tag sem aviso | **Coberto** — `[DEFECT] passo 8 — publish without tag stays on editor` |
| [11](#linha-11--publicar-artigo-com-título-gigante) | Título gigante — erro genérico | **Coberto** — `[DEFECT] huge title shows generic error on publish` |
| [12](#linha-12--publicar-artigo-com-assunto-gigante) | Assunto gigante — erro genérico | **Coberto** — `[DEFECT] huge subject shows generic error on publish` |
| [13](#linha-13--publicar-artigo-com-contéudo-gigante) | Conteúdo gigante aceito na publicação | **Coberto** — `[DEFECT] huge content article can be published` |
| [15](#linha-15--adicionar-comentário-muito-longo) | Comentário sem limite de tamanho | **Coberto** — `[DEFECT] very long comment can be posted` |
| [18](#linha-18--acessar-url-de-perfil-inexistente) | Perfil inexistente — loading infinito | **Coberto** — `[DEFECT] nonexistent profile stays on loading` |
| [19](#linha-19--seguir-usuário-deslogado) | Follow deslogado reverte sem login | **Coberto** — `[DEFECT] follow button reverts when logged out` |

Nesta execução, todos os 13 testes `[DEFECT]` **passaram**, confirmando que os defeitos assertados **ainda estão presentes**.

---

## Lacunas de automação

### Linhas sem teste

**Nenhuma** — as 19 linhas do CSV possuem cobertura na suíte.

### Screenshots ausentes nesta execução

Todos os 19 screenshots esperados foram gerados em `docs/tour-antissocial/screenshots/` (2026-07-06 01:35).

### Nuances do CSV não assertadas

- **Linha 13:** CSV menciona travamento do navegador e texto que não carrega — a suíte verifica apenas que a publicação é aceita, não performance nem renderização do corpo.
- **Linha 19:** CSV descreve flicker rápido para "seguindo" antes de reverter — a suíte asserta apenas o estado final "Follow", não a transição intermediária.
