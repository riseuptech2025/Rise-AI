async function generateAnswer(message, history = [], sources = [], language = 'en') {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    console.error('❌ [Nexon AI] GROQ_API_KEY is missing in .env');
    throw new Error('AI API key is not configured');
  }

  const languageInstruction =
    language === 'ne'
      ? `LANGUAGE REQUIREMENT:
You MUST respond in Nepali (नेपाली) only.
- Write the entire answer in natural, conversational Nepali.
- Keep technical terms / code in English if needed.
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
- Format answers using Markdown.
- Never invent facts or sources.
- Use the provided web information when available.
- Do not claim to have searched the web unless sources were actually provided.

${languageInstruction}

If web sources are provided, use them and mention relevant source URLs.
`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-20).map((item) => ({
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

  console.log(
    `🤖 [Nexon AI] Calling Groq · model=${process.env.GROQ_MODEL || 'openai/gpt-oss-20b'} · lang=${language} · msgs=${messages.length}`
  );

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
    const errorBody = await response.json().catch(() => ({}));
    console.error('\n❌ [Nexon AI] Groq API error');
    console.error('Status:', response.status);
    console.error('Body:', JSON.stringify(errorBody, null, 2));
    console.error('──────────────────────────────────────────\n');

    throw new Error(
      errorBody.error?.message || `Groq API failed with status ${response.status}`
    );
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    console.error(
      '❌ [Nexon AI] Groq returned empty content:',
      JSON.stringify(data, null, 2)
    );
    return 'No response generated.';
  }

  return content;
}

module.exports = { generateAnswer };