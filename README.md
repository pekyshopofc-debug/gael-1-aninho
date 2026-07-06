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

## 🗄️ Conectando ao Supabase (opcional, recomendado para produção)

Na Vercel o sistema de arquivos é efêmero — o modo mock **não persiste**
confirmações em produção. Para persistir de verdade, conecte o Supabase:

### 1. Crie o projeto

Acesse [supabase.com](https://supabase.com), crie um projeto gratuito e anote a
**Project URL** e a **anon public key** (em *Settings → API*).

### 2. Crie a tabela `rsvps`

No **SQL Editor** do Supabase, execute:

```sql
create table rsvps (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  adultos integer not null,
  criancas integer not null,
  whatsapp text,
  observacao text,
  created_at timestamp with time zone default now()
);

-- Habilita RLS e permite apenas INSERT anônimo (ninguém lê a lista pelo site)
alter table rsvps enable row level security;

create policy "Permitir confirmações anônimas"
  on rsvps for insert
  to anon
  with check (true);
```

> A leitura das confirmações fica restrita ao painel do Supabase
> (*Table Editor → rsvps*), onde você acompanha a lista de convidados.

### 3. Configure as variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-anon-key
```

Reinicie o `npm run dev`. Pronto — a API `/api/rsvp` passa a gravar no
Supabase automaticamente (a detecção é feita em [`lib/supabase.ts`](lib/supabase.ts)).

## ▲ Deploy na Vercel

1. Suba o projeto para um repositório no GitHub:
   ```bash
   git init
   git add .
   git commit -m "Convite do Gael"
   git push
   ```
2. Em [vercel.com](https://vercel.com), clique em **Add New → Project** e
   importe o repositório. A Vercel detecta Next.js automaticamente.
3. Em **Settings → Environment Variables**, adicione
   `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. **Deploy**. Compartilhe o link no WhatsApp dos convidados 🎉

## 🧱 Estrutura do projeto

```
app/
  layout.tsx          # Metadata, fontes (Alfa Slab One, Great Vibes, Nunito)
  globals.css         # Tema Tailwind 4 (paleta aviador), texturas, animações
  page.tsx            # Landing page única
  api/rsvp/route.ts   # POST /api/rsvp — validação + Supabase ou mock em arquivo
components/
  HeroSection.tsx     # Hero cinematográfico com céu, nuvens e avião
  FlyingPlane.tsx     # Biplano animado cruzando o hero (Framer Motion)
  CloudBackground.tsx # Nuvens com deriva lenta (CSS)
  Countdown.tsx       # Contagem regressiva até a decolagem
  EventDetails.tsx    # Cartão de embarque com datas, horário e local
  MessageSection.tsx  # Mensagem afetiva da família
  RSVPForm.tsx        # Formulário com validação e mensagem de sucesso
  LocationSection.tsx # Endereço + botão "Abrir localização"
  Footer.tsx
  icons.tsx           # Ícones SVG (avião, estrela com asas, ticket, etc.)
lib/
  event.ts            # Dados do evento centralizados
  supabase.ts         # Cliente Supabase opcional
```

## ✏️ Personalizando

- **Datas, horário, endereço**: edite [`lib/event.ts`](lib/event.ts) — tudo
  parte dali, inclusive o contador regressivo e o link do mapa.
- **Cores**: a paleta (marinho, dourado, creme, couro) está no bloco `@theme`
  de [`app/globals.css`](app/globals.css).
- **Textos**: cada seção tem seu componente em [`components/`](components/).

## ♿ Acessibilidade & performance

- Labels e mensagens de erro associadas aos campos (`aria-describedby`, `role="alert"`).
- Animações desativadas para quem usa `prefers-reduced-motion`.
- Fontes servidas via `next/font` (sem layout shift, sem request externo em runtime).
- Elementos decorativos marcados com `aria-hidden`.
- Metadata completa para compartilhamento no WhatsApp (Open Graph).
