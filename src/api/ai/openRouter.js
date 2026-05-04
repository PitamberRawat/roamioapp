import axios from 'axios';

const OR_BASE = 'https://openrouter.ai/api/v1';
const DEFAULT_MODEL = 'meta-llama/llama-3.1-8b-instruct:free';

export async function generateWithOpenRouter(params)





{
  const res = await axios.post(
    `${OR_BASE}/chat/completions`,
    {
      model: params.model ?? DEFAULT_MODEL,
      messages: [
      { role: 'system', content: params.systemPrompt },
      { role: 'user', content: params.prompt }],

      temperature: 0.7,
      max_tokens: 4096
    },
    {
      headers: {
        Authorization: `Bearer ${params.apiKey}`,
        'HTTP-Referer': 'https://roamio.app',
        'X-Title': 'Roamio Travel Planner',
        'Content-Type': 'application/json'
      },
      timeout: params.timeoutMs ?? 45000
    }
  );

  return String(res.data?.choices?.[0]?.message?.content ?? '');
}