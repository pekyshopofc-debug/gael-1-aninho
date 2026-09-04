# ✈️ Aniversário do Gael — 1º Aninho (Tema Aviador)

Hotsite premium de confirmação de presença para o aniversário de 1 ano do
**Gael Alexandre da Silva Oliveira**, construído com **Next.js 15 (App Router)**,
**TypeScript**, **Tailwind CSS 4** e **Framer Motion**.

> Prepare-se para decolar em uma festa inesquecível! 🛩️

## 📋 O evento

| | |
|---|---|
| **Aniversariante** | Gael Alexandre da Silva Oliveira |
| **Tema** | Aviador |
| **Festa** | 12 de setembro, às 19h |
| **Local** | Rua Bolívia, Quadra 3, Lote 7, Residencial Mendanha — Igreja Assembleia de Deus |

## 🚀 Como rodar localmente

Pré-requisito: Node.js 18.18+ (recomendado 20+).

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

Sem nenhuma configuração extra, as confirmações são salvas em
`data/rsvps.json` (modo mock) e registradas no console do servidor.

## 🗄️ Banco de dados: Postgres via Neon (Vercel Marketplace)

Na Vercel o sistema de arquivos é efêmero — o modo mock **não persiste**
confirmações em produção. Este projeto já está preparado para usar um banco
Postgres real, provisionado como integração nativa da própria Vercel (Neon).

### Já está configurado neste projeto

O banco `neon-pink-brush` já foi criado e conectado ao projeto `gael-1-aninho`
na Vercel, com a variável `POSTGRES_URL` injetada automaticamente em
Production, Preview e Development. Nada a fazer aqui.

### Para recriar em outro projeto/conta

1. Na Vercel, vá em **Storage → Create Database → Neon** (ou rode
   `vercel install neon` pela CLI) e conecte ao seu projeto.
2. Isso injeta automaticamente `POSTGRES_URL` (e variáveis relacionadas) nos
   três ambientes.
3. Crie a tabela `rsvps` rodando este SQL uma única vez (via
   `vercel env pull` + um client Postgres qualquer, ou pelo dashboard do Neon
   em **SQL Editor**):

```sql
create table if not exists rsvps (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  adultos integer not null,
  criancas integer not null,
  whatsapp text,
  observacao text,
  created_at timestamp with time zone default now()
);
```

4. Localmente, rode `vercel env pull .env.local` para baixar `POSTGRES_URL`.
   A API `/api/rsvp` detecta a variável automaticamente (ver
   [`lib/db.ts`](lib/db.ts)) e passa a gravar no Postgres em vez do mock.

### Onde vejo a lista de confirmados?

O jeito mais simples: acesse **`/admin`** no próprio site (ex.:
`https://seu-site.vercel.app/admin`) e entre com a senha definida em
`ADMIN_PASSWORD`. Sem precisar de Vercel, Neon ou qualquer painel técnico, o
painel permite:

- ver o total de famílias/adultos/crianças e a lista completa;
- **buscar** por nome ou WhatsApp;
- **editar** qualquer confirmação (nome, quantidades, WhatsApp, observação);
- **excluir** uma confirmação (com confirmação antes de apagar);
- **adicionar** alguém manualmente (quem confirmou por WhatsApp, por exemplo).

As ações usam as rotas `POST /api/admin/rsvps`, `PATCH /api/admin/rsvps/:id`
e `DELETE /api/admin/rsvps/:id`, todas protegidas pelo mesmo cookie de sessão
do login.

Alternativamente, pelo dashboard do Neon (linkado automaticamente ao projeto
na Vercel em **Storage → neon-pink-brush**), aba **SQL Editor**:

```sql
select nome, adultos, criancas, whatsapp, observacao, created_at
from rsvps
order by created_at desc;
```

### Configurando a senha do painel `/admin`

Defina a variável `ADMIN_PASSWORD` (local em `.env.local`, e na Vercel em
**Settings → Environment Variables** para Production/Preview/Development).
O cookie de sessão dura 30 dias após o login.

## ▲ Deploy na Vercel

Já feito: o projeto está conectado ao repositório GitHub
`pekyshopofc-debug/gael-1-aninho` e ao projeto Vercel `gael-1-aninho`. Qualquer
`git push` na branch principal dispara um novo deploy automaticamente.

Para deploy manual pela CLI:

```bash
vercel --prod
```

## 🧱 Estrutura do projeto

```
app/
  layout.tsx          # Metadata, fontes (Rye, Pacifico, Nunito)
  globals.css         # Tema Tailwind 4 (paleta aviador), cartão do pôster, bilhetes
  page.tsx            # Landing page única, mobile-first
  api/rsvp/route.ts   # POST /api/rsvp — confirmação enviada pelo convite
  admin/page.tsx      # Painel /admin protegido por senha
  api/admin/login/route.ts   # POST — valida ADMIN_PASSWORD e seta cookie de sessão
  api/admin/logout/route.ts  # POST — limpa o cookie de sessão
  api/admin/rsvps/route.ts       # POST — adiciona convidado pelo painel
  api/admin/rsvps/[id]/route.ts  # PATCH/DELETE — edita ou exclui uma confirmação
components/
  TopBar.tsx          # Cabeçalho minimalista "Convite de embarque"
  HeroSection.tsx     # Cartão do pôster (arte real do convite) + CTA flutuante
  InviteTicket.tsx     # Bilhete: mensagem, detalhes do evento, etiqueta do tema
  Countdown.tsx       # Contagem regressiva até a decolagem
  RSVPForm.tsx        # Formulário com validação, envio real e mensagem de sucesso
  Footer.tsx
  AdminLogin.tsx      # Formulário de senha do painel /admin
  AdminDashboard.tsx  # Painel: totais, busca, editar/excluir/adicionar confirmados
  AdminLogoutButton.tsx
lib/
  event.ts            # Dados do evento centralizados
  db.ts               # Pool Postgres (Neon) opcional
  rsvpStore.ts        # Validação + listar/criar/editar/excluir (Postgres ou mock)
  whatsapp.ts         # Máscara e link wa.me
  adminAuth.ts        # Cookie/token de sessão do painel /admin
public/
  gael.jpg            # Arte do convite usada no hero
```

## ✏️ Personalizando

- **Datas, horário, endereço**: edite [`lib/event.ts`](lib/event.ts) — tudo
  parte dali, inclusive o contador regressivo e o link do mapa.
- **Cores**: a paleta (marinho, dourado, creme) está no bloco `@theme`
  de [`app/globals.css`](app/globals.css).
- **Textos**: cada seção tem seu componente em [`components/`](components/).

## ♿ Acessibilidade & performance

- Labels e mensagens de erro associadas aos campos (`aria-describedby`, `role="alert"`).
- Animações desativadas para quem usa `prefers-reduced-motion`.
- Fontes servidas via `next/font` (sem layout shift, sem request externo em runtime).
- Metadata completa para compartilhamento no WhatsApp (Open Graph).
