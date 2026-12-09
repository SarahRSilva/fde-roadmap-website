# FDE Roadmap

Site de estudos em Next.js (App Router + TypeScript). O foco é a graduação em **Forward Deployed Engineering**. Ao lado dela há outras graduações completas (hoje, **Sales Engineering** e **Startups e empreendedorismo**) e cursos livres menores (Fundamentos, Git e GitHub, Infraestrutura, Front-end e Design System, IA aplicada, Pré-venda). Todos usam o mesmo catálogo de disciplinas, então o progresso numa disciplina vale em todos. Bilíngue (PT/EN).

Qualquer pessoa pode estudar sem conta (o progresso fica no navegador) ou criar uma conta para salvar o progresso no servidor e usar em vários aparelhos.

## Rodar no seu computador

```bash
npm install
npm run dev
```

Abra http://localhost:3000. Em desenvolvimento não é preciso configurar nada: o site usa um Postgres embutido gravado em `.data/` e cria uma chave de criptografia local em `.data/dev-master-key`.

## Páginas

| Rota | O que é |
| --- | --- |
| `/pt` | Formação em FDE: períodos, disciplinas e progresso |
| `/pt/tracks` | Graduações e cursos livres |
| `/pt/programs/sales-engineer` | Graduação em Sales Engineering |
| `/pt/programs/startups` | Graduação em Startups e empreendedorismo |
| `/pt/tracks/github` etc. | Um curso livre |
| `/pt/course/fde-222` | Disciplina: materiais, entrega, anotações, horas, tutor |
| `/pt/dashboard` | Horas por semana, previsão de formatura, conta, backup |
| `/pt/interviews` | Banco de entrevistas |
| `/pt/jobs` | Tracker de vagas |
| `/pt/portfolio` | Portfólio público do dono do site |
| `/pt/signup`, `/pt/login` | Cadastro e login |

## Regra do conteúdo

Todo material de estudo vem de universidades (cursos, aulas, notas e leituras publicados por elas, inclusive no Coursera e no edX). Material de empresas, comunidades e blogs não entra. Uma disciplina sem material universitário sai da grade.

Única exceção: a graduação de Startups pode usar material da Y Combinator (Startup School, YC Library e os documentos do SAFE).

## Onde editar o conteúdo

- `src/content/curriculum.json`:
  - `periods`: a graduação em FDE, com as disciplinas completas (materiais e entregas).
  - `extraCourses`: disciplinas que só existem em outras graduações (códigos `SE-xxx`).
  - `programs`: outras graduações. Cada uma tem períodos que listam códigos de disciplina (de `periods` ou de `extraCourses`) e critérios de formatura. Para criar uma graduação nova, acrescente um item aqui e as disciplinas novas em `extraCourses`.
  - `tracks`: cursos livres, cada um uma lista de códigos de disciplina.
- `src/content/profile.ts`: nome, bio, links e projetos da página `/portfolio`.
- `src/content/interview.ts` e `src/content/skills.ts`: perguntas de entrevista e requisitos de vaga.

## Contas e segurança

- **Senhas**: nunca são guardadas. O banco guarda só um hash scrypt (N=2^16, r=8, p=2) com sal por usuário.
- **Sessão**: cookie `HttpOnly`, `SameSite=Lax`, `Secure` em produção, válido por 30 dias. O banco guarda só o SHA-256 do token.
- **Dados em repouso**: progresso, anotações e vagas são cifrados com AES-256-GCM antes de ir para o banco, amarrados ao id do usuário. O e-mail também é cifrado; a busca por e-mail usa um índice HMAC.
- **Chave**: tudo deriva de `DATA_ENCRYPTION_KEY` (HKDF). Guarde uma cópia fora do servidor. Se ela for perdida ou trocada, as contas e os dados existentes ficam ilegíveis.
- **Outros**: checagem de origem nas rotas de escrita, limite de tentativas de login (em memória, por instância), exclusão de conta com confirmação de senha.

O que isto **não** cobre: quem administra o servidor tem a chave e consegue ler os dados (não é criptografia de ponta a ponta); ainda não há recuperação de senha nem verificação de e-mail; o limite de tentativas não é compartilhado entre instâncias. O código não passou por auditoria de segurança.

## Publicar na Vercel

1. Suba o projeto para um repositório no GitHub.
2. Em https://vercel.com/new, importe o repositório (o Next.js é detectado sozinho).
3. No projeto, aba **Storage**, crie um banco Postgres (Neon). Isso define `DATABASE_URL` automaticamente.
4. Em **Settings → Environment Variables**, adicione:
   - `DATA_ENCRYPTION_KEY`: gere com `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`
   - `ANTHROPIC_API_KEY` (opcional, para o tutor) e `TUTOR_MODEL` (opcional)
5. Faça um novo deploy. As tabelas são criadas no primeiro acesso.

Sem `DATABASE_URL` ou sem `DATA_ENCRYPTION_KEY`, o site abre normalmente e só o cadastro/login mostra um aviso de configuração.

## Tutor com IA

Chama a API da Anthropic pelo servidor (`src/app/api/tutor/route.ts`); a chave nunca vai para o navegador. Só funciona para quem está logado e tem limite de 30 perguntas a cada 10 minutos por IP. Confira os nomes de modelo atuais em https://docs.claude.com.

## Produção fora da Vercel

```bash
npm run setup   # cria .env.local com DATA_ENCRYPTION_KEY
# defina DATABASE_URL em .env.local
npm run build && npm start
```
