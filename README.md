# AI Chatbot (SIOLENCE)

A dark-themed chat UI powered by [OpenRouter](https://openrouter.ai). Ask anything and get AI replies from multiple models. Built with React, TypeScript, Tailwind, Vite.

## Setup (local)

- Node 18+
- Create a key at [OpenRouter → Settings → Keys](https://openrouter.ai/settings/keys) and add it to `.env`:
  ```bash
  VITE_OPENROUTER_API_KEY=sk-or-v1-your_full_key_here
  ```
  **Important:** Use the **full** key (reveal/copy on OpenRouter). Restart `npm run dev` after changing `.env`.

## Deploy on Vercel

1. Import your GitHub repo in [Vercel](https://vercel.com); use the existing **Build Command** and **Output Directory** (or leave default — Vercel detects Vite).
2. In the project: **Settings → Environment Variables** add:
   - **Name:** `VITE_OPENROUTER_API_KEY` (must start with `VITE_` so Vite embeds it at build time)
   - **Value:** your full OpenRouter API key (e.g. `sk-or-v1-...`)
3. **Redeploy:** After saving the variable, go to **Deployments** and trigger a **Redeploy** (or push a new commit). The key is baked in at build time, so a new build is required.
4. If you see "User not found" or auth errors, double-check the variable name is exactly `VITE_OPENROUTER_API_KEY` and that you redeployed after adding it.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:5173 and chat.

## Build

```bash
npm run build
```

Output is in `dist/`. Serve with `npm run preview` or any static host.

## Tech

- **React** + **TypeScript** + **Vite**
- **Tailwind CSS** for layout and styles
- **OpenRouter API** ([docs](https://openrouter.ai/docs)) with automatic model fallback: tries free/available models (e.g. `google/gemini-2.0-flash-exp:free`, `google/gemini-flash-1.5`, `meta-llama/llama-3.3-70b-instruct:free`, etc.) until one works.
