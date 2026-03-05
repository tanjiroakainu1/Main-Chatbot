# Messenger Chatbot

A messenger-style chat UI powered by [OpenRouter](https://openrouter.ai). Ask anything and get AI replies from multiple models (Gemini, Llama, etc.) through one API.

## Setup

- Node 18+
- Create a key at [OpenRouter → Settings → Keys](https://openrouter.ai/settings/keys) and add it to `.env`:
  ```bash
  VITE_OPENROUTER_API_KEY=sk-or-v1-your_full_key_here
  ```
  **Important:** The key shown on the page is truncated (e.g. `sk-or-v1-8f0...af8`). You must **reveal/copy the full key** (click to copy or reveal) and paste that entire string into `.env`. Do not paste the shortened version with `...`. Restart `npm run dev` after changing `.env`.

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
