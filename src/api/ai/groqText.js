import axios from 'axios';

const GROQ_BASE = 'https://api.groq.com/openai/v1';
const DEFAULT_MODEL = 'llama-3.1-8b-instant';

export async function generateTextWithGroq(params)





{
  const res = await axios.post(
    `${GROQ_BASE}/chat/completions`,
    {
      model: params.model ?? DEFAULT_MODEL,
      messages: [
      { role: 'system', content: params.systemPrompt },
      { role: 'user', content: params.prompt }],

      temperature: 0.6,
      max_tokens: 400
    },
    {
      headers: {
        Authorization: `Bearer ${params.apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: params.timeoutMs ?? 20000
    }
  );

  return String(res.data?.choices?.[0]?.message?.content ?? '').trim();
}