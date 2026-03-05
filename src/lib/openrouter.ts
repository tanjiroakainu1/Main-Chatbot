/**
 * OpenRouter API client – https://openrouter.ai/docs
 * POST https://openrouter.ai/api/v1/chat/completions
 * Authorization: Bearer <key>
 */

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

/** Models to try in order until one works (OpenRouter model IDs). Free models first. */
const FALLBACK_MODELS = [
  'openrouter/free',
  'liquid/lfm-2.5-1.2b-thinking:free',
  'google/gemma-3n-e2b-it:free',
  'liquid/lfm-2.5-1.2b-instruct:free',
  'arcee-ai/trinity-large-preview:free',
  'meta-llama/llama-3.2-3b-instruct:free',
  'google/gemini-2.0-flash-exp:free',
  'google/gemini-flash-1.5',
  'meta-llama/llama-3.3-70b-instruct:free',
] as const;

export type ChatRole = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface ChatCompletionRequest {
  model: string;
  messages: ChatMessage[];
  max_tokens?: number;
  temperature?: number;
}

export interface ChatCompletionResponse {
  choices?: Array<{
    message?: { role?: string; content?: string };
    finish_reason?: string;
  }>;
  error?: { message?: string };
}

let cachedModel: string | null = null;

/** User-friendly message for auth errors (Vercel: use VITE_OPENROUTER_API_KEY and redeploy). */
const API_KEY_HELP =
  typeof window !== 'undefined' && window.location.hostname.includes('vercel.app')
    ? 'Add VITE_OPENROUTER_API_KEY in Vercel → Project Settings → Environment Variables, then redeploy.'
    : 'Set VITE_OPENROUTER_API_KEY in .env (or Vercel env vars) and restart/redeploy.'

/** Replace raw provider/API messages with a short user-facing message. */
function toUserMessage(raw: string | undefined, fallback: string): string {
  if (!raw || !raw.trim()) return fallback
  const lower = raw.toLowerCase()
  if (lower.includes('user not found') || (lower.includes('invalid') && lower.includes('key'))) return API_KEY_HELP
  if (lower.includes('401') || lower.includes('unauthorized')) return API_KEY_HELP
  if (lower.includes('provider') && (lower.includes('returned') || lower.includes('error'))) return 'Service temporarily unavailable. Please try again.'
  if (lower.includes('server error') || lower.includes('internal error')) return 'Service temporarily unavailable. Please try again.'
  if (lower.includes('rate limit') || lower.includes('quota')) return 'Too many requests. Please try again in a moment.'
  return raw
}

/** OpenRouter recommends these for app attribution; some setups need them. */
const DEFAULT_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json',
  'HTTP-Referer': typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173',
  'X-OpenRouter-Title': 'AI Chatbot by Raminder Jangao',
}

async function tryModel(
  model: string,
  apiKey: string,
  messages: ChatMessage[]
): Promise<{ ok: boolean; data?: ChatCompletionResponse; status?: number; errorMessage?: string }> {
  const key = apiKey.trim()
  if (!key) {
    return { ok: false, status: 401, errorMessage: 'API key is empty. Set VITE_OPENROUTER_API_KEY in .env' }
  }
  if (key.includes('...')) {
    return {
      ok: false,
      status: 401,
      errorMessage: 'API key looks truncated (contains "..."). Paste the full key from https://openrouter.ai/settings/keys (click to reveal/copy).',
    }
  }
  const res = await fetch(OPENROUTER_URL, {
    method: 'POST',
    headers: {
      ...DEFAULT_HEADERS,
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({ model, messages }),
  })
  const data = (await res.json().catch(() => ({}))) as ChatCompletionResponse
  const errorMessage = data?.error?.message ?? (res.ok ? undefined : `HTTP ${res.status}`)
  if (res.status === 404) return { ok: false, data, status: 404, errorMessage }
  if (!res.ok) return { ok: false, data, status: res.status, errorMessage }
  if (res.ok && data?.error?.message) return { ok: false, data, status: res.status, errorMessage: data.error.message }
  return { ok: true, data }
}

export async function getWorkingModel(apiKey: string): Promise<string> {
  if (cachedModel) return cachedModel
  const messages: ChatMessage[] = [{ role: 'user', content: 'Hi' }]
  let lastError: string | null = null
  for (const model of FALLBACK_MODELS) {
    const result = await tryModel(model, apiKey, messages)
    if (result.ok) {
      cachedModel = model
      return model
    }
    lastError = toUserMessage(result.errorMessage ?? result.data?.error?.message ?? undefined, `HTTP ${result.status ?? '?'}`)
  }
  throw new Error(toUserMessage(lastError ?? undefined, 'Unable to connect. Check your API key and try again.'))
}

export async function sendMessage(
  apiKey: string,
  messages: ChatMessage[],
  model?: string,
  retrying = false
): Promise<string> {
  const resolvedModel = model ?? cachedModel ?? (await getWorkingModel(apiKey))
  const result = await tryModel(resolvedModel, apiKey, messages)
  if (!result.ok) {
    if (result.status === 404) {
      cachedModel = null
      return sendMessage(apiKey, messages)
    }
    const raw = result.errorMessage ?? result.data?.error?.message ?? `Request failed (${result.status})`
    const isProviderError = raw && /provider|server error|internal error/i.test(raw)
    if (isProviderError && !retrying) {
      cachedModel = null
      return sendMessage(apiKey, messages, undefined, true)
    }
    throw new Error(toUserMessage(raw, 'Something went wrong. Please try again.'))
  }
  const text = result.data?.choices?.[0]?.message?.content?.trim() ?? ''
  if (!text) throw new Error('Empty response from model')
  return text
}
