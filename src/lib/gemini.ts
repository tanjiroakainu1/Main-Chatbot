const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

const FALLBACK_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-1.5-flash',
  'gemini-1.5-flash-8b',
  'gemini-1.5-pro',
  'gemini-pro',
] as const;

export type ChatRole = 'user' | 'model';

export interface ChatPart {
  text: string;
}

export interface ChatContent {
  role: ChatRole;
  parts: ChatPart[];
}

export interface GenerateContentRequest {
  contents: ChatContent[];
  generationConfig?: {
    temperature?: number;
    maxOutputTokens?: number;
  };
}

export interface GenerateContentResponse {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    finishReason?: string;
  }>;
  error?: { message?: string };
}

let cachedModel: string | null = null;

async function tryModel(
  model: string,
  apiKey: string,
  body: GenerateContentRequest
): Promise<{ ok: boolean; data?: GenerateContentResponse; status?: number }> {
  const url = `${GEMINI_BASE}/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as GenerateContentResponse;
  if (res.status === 404) return { ok: false, data, status: 404 };
  if (!res.ok) return { ok: false, data, status: res.status };
  return { ok: true, data };
}

export async function getWorkingModel(apiKey: string): Promise<string> {
  if (cachedModel) return cachedModel;
  const body: GenerateContentRequest = {
    contents: [{ role: 'user', parts: [{ text: 'Hi' }] }],
  };
  for (const model of FALLBACK_MODELS) {
    const result = await tryModel(model, apiKey, body);
    if (result.ok) {
      cachedModel = model;
      return model;
    }
  }
  throw new Error('No Gemini model responded. Check your API key and quota.');
}

export async function sendMessage(
  apiKey: string,
  contents: ChatContent[],
  model?: string
): Promise<string> {
  const resolvedModel = model ?? cachedModel ?? (await getWorkingModel(apiKey));
  const body: GenerateContentRequest = { contents };
  const result = await tryModel(resolvedModel, apiKey, body);
  if (!result.ok) {
    if (result.status === 404) {
      cachedModel = null;
      return sendMessage(apiKey, contents);
    }
    const msg = result.data?.error?.message ?? `Request failed (${result.status})`;
    throw new Error(msg);
  }
  const text =
    result.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '';
  if (!text) throw new Error('Empty response from Gemini');
  return text;
}
