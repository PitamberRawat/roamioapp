const DEFAULT_OLLAMA_BASE_URL = 'http://localhost:11434';
const DEFAULT_MODEL = 'llama3.1:8b-instruct';

export async function generateWithOllama(params)





{
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), params.timeoutMs ?? 45000);

  try {
    const res = await fetch(`${params.baseUrl ?? DEFAULT_OLLAMA_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model: params.model ?? DEFAULT_MODEL,
        stream: false,
        messages: [
        { role: 'system', content: params.systemPrompt },
        { role: 'user', content: params.prompt }]

      })
    });

    const raw = await res.text();
    if (!res.ok) throw new Error(`Ollama HTTP ${res.status} • ${raw.slice(0, 900)}`);

    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      throw new Error(`Ollama returned non-JSON • ${raw.slice(0, 900)}`);
    }

    return String(data?.message?.content ?? '');
  } catch (e) {
    const msg = e?.name === 'AbortError' ? 'Ollama request timed out' : e?.message ?? 'Ollama request failed';
    throw new Error(msg);
  } finally {
    clearTimeout(timeout);
  }
}