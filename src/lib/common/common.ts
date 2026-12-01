export const MORSE_BASE_URL = 'https://inference.trymorse.ai/v1';
export const DEFAULT_MODEL = 'deepseek/deepseek-v4.1-flash';

// Activepieces has passed a secret-text connection both as a plain string and as
// { secret_text } across releases; accept either.
export function apiKeyFrom(auth: unknown): string {
  if (typeof auth === 'string') return auth;
  if (auth && typeof auth === 'object') {
    const value = auth as Record<string, unknown>;
    if (typeof value['secret_text'] === 'string') return value['secret_text'];
    if (typeof value['auth'] === 'string') return value['auth'];
  }
  return '';
}

export type MorseModel = {
  id: string;
  label?: string;
  type?: string;
  uncensored?: boolean;
};

export async function listModels(apiKey?: string): Promise<MorseModel[]> {
  const headers: Record<string, string> = {};
  if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`;
  const res = await fetch(`${MORSE_BASE_URL}/models`, { headers });
  if (!res.ok) {
    throw new Error(`Morse returned ${res.status} for /models`);
  }
  const body = (await res.json()) as { data?: MorseModel[] };
  return (body.data ?? []).filter((m) => !m.type || m.type === 'chat');
}

export async function morseRequest<T>(
  apiKey: string,
  path: string,
  body: unknown,
): Promise<T> {
  const res = await fetch(`${MORSE_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`Morse returned ${res.status}: ${text.slice(0, 500)}`);
  }
  return JSON.parse(text) as T;
}
