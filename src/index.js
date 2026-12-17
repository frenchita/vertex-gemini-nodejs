import { GoogleGenAI, Type } from '@google/genai';

function env(name) {
  const value = process.env[name]?.trim();
  if (!value || value.startsWith('TU_')) {
    throw new Error(`Set ${name} in .env`);
  }
  return value;
}

const ai = new GoogleGenAI({
  vertexai: true,
  project: env('GOOGLE_CLOUD_PROJECT'),
  location: env('GOOGLE_CLOUD_LOCATION'),
  httpOptions: { apiVersion: 'v1' },
});
const model = env('GEMINI_MODEL');
const ticket = 'The customer was charged twice for the same order.';
const categories = ['billing', 'shipping', 'other'];

function requireText(response) {
  const text = response.text?.trim();
  if (!text) {
    const reason = response.promptFeedback?.blockReason
      ?? response.candidates?.[0]?.finishReason ?? 'unknown';
    throw new Error(`Gemini returned no text (${reason})`);
  }
  return text;
}

const text = await ai.models.generateContent({
  model,
  contents: `Write one short support reply in English. Do not promise a refund. Ticket: ${ticket}`,
});
console.log('TEXT:', requireText(text));

const response = await ai.models.generateContent({
  model,
  contents: `Classify this support ticket and summarize it in one short English sentence. Ticket: ${ticket}`,
  config: {
    responseMimeType: 'application/json',
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        category: { type: Type.STRING, enum: categories },
        summary: { type: Type.STRING },
      },
      required: ['category', 'summary'],
    },
  },
});

const result = JSON.parse(requireText(response));
if (!result || typeof result !== 'object' || Array.isArray(result)
    || Object.keys(result).length !== 2 || !categories.includes(result.category)
    || typeof result.summary !== 'string' || !result.summary.trim()) {
  throw new Error('Gemini JSON does not match the application contract');
}
console.log('JSON:', JSON.stringify(result, null, 2));
console.log('OK: structured response validated');
