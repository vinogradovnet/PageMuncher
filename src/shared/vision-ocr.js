// Optional BYOK (Bring Your Own Key) Vision AI second-pass OCR.
// Mirrors TextMuncher's paid Quality Mode, but free with user's own Ollama / Gemini / OpenRouter / OpenAI / custom OpenAI-compatible endpoint.
// Completely disabled by default so zero bytes leave the device unless explicitly configured and triggered.

export const DEFAULT_VISION_CONFIG = {
  enabled: false,
  endpoint: 'http://localhost:11434/v1/chat/completions',
  apiKey: '',
  model: 'qwen2.5vl:7b',
  hybridMode: true,
  confidenceThreshold: 78
};

export const VISION_PRESETS = {
  ollama: {
    label: 'Local Ollama (Free & Private)',
    endpoint: 'http://localhost:11434/v1/chat/completions',
    model: 'qwen2.5vl:7b'
  },
  gemini: {
    label: 'Google Gemini (OpenAI compat)',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    model: 'gemini-2.5-flash-lite'
  },
  openrouter: {
    label: 'OpenRouter',
    endpoint: 'https://openrouter.ai/api/v1/chat/completions',
    model: 'google/gemini-2.5-flash-lite'
  },
  openai: {
    label: 'OpenAI',
    endpoint: 'https://api.openai.com/v1/chat/completions',
    model: 'gpt-4o-mini'
  }
};

/**
 * Re-read a page image via an OpenAI-compatible multimodal Chat Completions endpoint.
 * @param {string} dataUrl base64 data URL (image/jpeg or image/png)
 * @param {string} draftText Tesseract.js draft OCR text (used when hybridMode is true)
 * @param {object} config
 */
export async function visionReReadPage(dataUrl, draftText, config) {
  const endpoint = (config.endpoint || '').trim();
  const model = (config.model || '').trim();
  if (!endpoint || !model) {
    throw new Error('Vision API endpoint and model must be configured');
  }

  const systemPrompt =
    'You are a high-accuracy book OCR transcription engine. Transcribe every word visible in the book page image faithfully in reading order. Preserve paragraphs, headings, lists, quotes, and foreign-language citations. Exclude Kindle reader UI chrome (page numbers, reading progress, navigation arrows). Do NOT summarize, do NOT add commentary, do NOT invent words.';

  const userText = config.hybridMode && draftText
    ? `Transcribe the book page image accurately. Below is an on-device draft OCR transcription to help reconcile ambiguous characters — fix all OCR errors (drop caps, broken words, tables, footnotes, non-Latin text) strictly against the image and return ONLY the clean transcribed text:\n\n--- DRAFT OCR ---\n${draftText}`
    : 'Transcribe all book body text from this page image faithfully. Return ONLY the transcribed text.';

  const headers = {
    'Content-Type': 'application/json'
  };
  if (config.apiKey && config.apiKey.trim()) {
    headers.Authorization = `Bearer ${config.apiKey.trim()}`;
  }

  const body = {
    model,
    temperature: 0,
    messages: [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: [
          { type: 'text', text: userText },
          { type: 'image_url', image_url: { url: dataUrl } }
        ]
      }
    ]
  };

  const res = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Vision API HTTP ${res.status}: ${errText.slice(0, 240)}`);
  }

  const json = await res.json();
  const content = json?.choices?.[0]?.message?.content;
  if (typeof content !== 'string') {
    throw new Error('Vision API returned empty content');
  }

  return content.trim();
}
