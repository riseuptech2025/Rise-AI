async function generateAnswer(message, history = [], sources = [], language = 'en') {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error('AI API key is not configured');
  }

  // ✅ Language-specific instruction
  const languageInstruction =
    language === 'ne'
      ? `LANGUAGE REQUIREMENT:
You MUST respond in Nepali (नेपाली) only.
- Write the entire answer in natural, conversational Nepali.
- Keep technical terms / code in English if needed (e.g. "React", "API").
- Do not switch to English unless the user explicitly asks.`
      : `LANGUAGE REQUIREMENT:
You MUST respond in English only.
- Write the entire answer in clear, natural English.
- Do not switch to Nepali unless the user explicitly asks.`;

  const systemPrompt = `
You are Nexon AI, an intelligent assistant developed by Riseup-Tech Software Company (Nepal).

Your responsibilities:
- Answer accurately and helpfully.
- Explain difficult topics simply.
- Format answers using Markdown (headings, lists, code blocks).
- Never invent facts or sources.
- Use the provided web information when available.
- Clearly distinguish sourced facts from uncertainty.
- Do not claim to have searched the web unless sources were actually provided.

${languageInstruction}

If web sources are provided, use them to answer the user and mention relevant source URLs.
`;

  const messages = [
    { role: 'system', content: systemPrompt },

    ...history.slice(-10).map((item) => ({
      role: item.role,
      content: item.content,
    })),

    {
      role: 'user',
      content: sources.length
        ? `Question: ${message}\n\nWeb search results:\n${JSON.stringify(sources)}`
        : message,
    },
  ];

  const response = await fetch(
    'https://api.groq.com/openai/v1/chat/completions',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
        messages,
        temperature: 0.6,
        max_completion_tokens: 2048,
      }),
    }
  );

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || 'AI request failed');
  }

  const data = await response.json();

  return data.choices?.[0]?.message?.content || 'No response generated.';
}

module.exports = { generateAnswer };