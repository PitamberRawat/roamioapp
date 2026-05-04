import axios from 'axios';

const GROQ_BASE = 'https://api.groq.com/openai/v1';
const DEFAULT_MODEL = 'llama-3.1-8b-instant';

async function postGroqCompletion(params)





{
  const res = await axios.post(
    `${GROQ_BASE}/chat/completions`,
    {
      model: params.model ?? DEFAULT_MODEL,
      messages: [
      { role: 'system', content: params.systemPrompt },
      { role: 'user', content: params.prompt }],

      temperature: 0.7,
      max_tokens: 4096,
      response_format: { type: 'json_object' }
    },
    {
      headers: {
        Authorization: `Bearer ${params.apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: params.timeoutMs ?? 30000
    }
  );

  return String(res.data?.choices?.[0]?.message?.content ?? '');
}

export async function generateWithGroq(params)





{
  try {
    return await postGroqCompletion(params);
  } catch (e) {
    const status = e?.response?.status;
    if (status === 429) {
      await new Promise((resolve) => setTimeout(resolve, 2600));
      return await postGroqCompletion(params);
    }
    throw e;
  }
}