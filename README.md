# NeuroFlow AI

AI-powered SaaS platform — chat, file analysis, analytics, team collaboration, subscriptions, and API keys.

## Tech Stack

- **Frontend:** Next.js 16, TypeScript, Tailwind CSS, Framer Motion, Recharts, Zustand
- **Auth:** NextAuth.js (Google, GitHub, Email/Password)
- **Database:** MongoDB + Mongoose
- **AI:** OpenAI API
- **Payments:** Stripe
- **Backend:** Express (optional companion server)

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Minimum for local dev:

```env
MONGODB_URI=mongodb://localhost:27017/neuroflow
AUTH_SECRET=your-secret-here
AUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Generate `AUTH_SECRET`:

```bash
openssl rand -base64 32
```

### 3. Start MongoDB

```bash
# macOS with Homebrew
brew services start mongodb-community
```

### 4. Run the app

```bash
# Next.js + Express API
npm run dev

# Next.js only
npm run dev:next
```

Open [http://localhost:3000](http://localhost:3000)

## Features

| Feature | Route |
|---------|-------|
| Landing page | `/` |
| Login / Signup | `/login`, `/signup` |
| Dashboard | `/dashboard` |
| AI Chat | `/chat` |
| Files | `/files` |
| Analytics | `/analytics` |
| Team | `/team` |
| Billing | `/billing` |
| API Keys | `/api-keys` |
| Settings | `/settings` |

## Optional Integrations

- **OpenAI:** Set `OPENAI_API_KEY` for real AI responses (demo mode works without it)
- **Stripe:** Set Stripe keys for checkout
- **OAuth:** Add Google/GitHub credentials

## Project Structure

```
src/
├── app/           # Next.js pages & API routes
├── components/    # UI & layout components
├── features/      # Feature modules (chat, etc.)
├── hooks/         # Custom hooks
├── lib/           # Utilities, auth, DB
├── server/models/ # Mongoose models
├── store/         # Zustand state
└── types/         # TypeScript types
server/            # Express API (port 4000)
```

## Keyboard Shortcuts

- `Ctrl+K` / `Cmd+K` — Command palette

## Build

```bash
npm run build
npm start
```
