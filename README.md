# NeuroFlow AI

AI SaaS dashboard — chat, files, analytics, team, billing.

---

## Requirements

- Node.js 18+
- MongoDB (local or Atlas cloud)

---

## Step 1 — Install

```bash
cd "NeuroFlow Ai"
npm install
```

---

## Step 2 — Environment file

```bash
cp .env.example .env.local
```

Open `.env.local` and add:

```env
MONGODB_URI=mongodb://localhost:27017/neuroflow
AUTH_SECRET=your-secret-here
AUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Generate secret:

```bash
openssl rand -base64 32
```

Copy output → paste as `AUTH_SECRET`.

---

## Step 3 — MongoDB

### Option A — Local (Mac)

```bash
brew services start mongodb-community
```

Use this URL in `.env.local`:

```
mongodb://localhost:27017/neuroflow
```

### Option B — Cloud (MongoDB Atlas)

1. Create free cluster at [mongodb.com/atlas](https://www.mongodb.com/cloud/atlas)
2. Copy connection string
3. Put in `.env.local`:

```
mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net/neuroflow
```

Replace `USERNAME` and `PASSWORD` with your Atlas user.

---

## Step 4 — Run project

```bash
npm run dev
```

Open: **http://localhost:3000**

---

## Step 5 — Test

1. Go to **http://localhost:3000**
2. Click **Sign Up** → create account
3. Open **Dashboard**, **AI Chat**, **Files**

---

## Vercel deploy (production)

In Vercel → Settings → Environment Variables:

```env
AUTH_SECRET=your-secret
AUTH_TRUST_HOST=true
AUTH_URL=https://your-app.vercel.app
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
MONGODB_URI=mongodb+srv://USER:PASS@cluster....mongodb.net/neuroflow
```

Use **Atlas URL** on Vercel (not localhost).  
Do **not** set `NEXT_PUBLIC_API_URL`.

Then **Redeploy**.

---

## Useful URLs (local)

| Page      | URL                              |
|-----------|----------------------------------|
| Home      | http://localhost:3000            |
| Login     | http://localhost:3000/login    |
| Signup    | http://localhost:3000/signup   |
| Dashboard | http://localhost:3000/dashboard|
| AI Chat   | http://localhost:3000/chat     |

---

## MongoDB URLs (copy-paste)

**Local:**
```
mongodb://localhost:27017/neuroflow
```

**Atlas (example):**
```
mongodb+srv://myuser:mypassword@cluster0.abc123.mongodb.net/neuroflow
```

---

## Build for production

```bash
npm run build
npm start
```

---

## Common issues

| Problem | Fix |
|---------|-----|
| Chat/Files not working | Remove `NEXT_PUBLIC_API_URL` from `.env.local` |
| Signup fails | Start MongoDB or use Atlas URL |
| Port 3000 busy | Run `lsof -ti:3000 \| xargs kill -9` then `npm run dev` |
