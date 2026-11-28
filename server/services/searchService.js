
async function searchWeb(query) {
  if (!process.env.TAVILY_API_KEY) {
    throw new Error('Search API is not configured');
  }

  const response = await fetch(
    'https://api.tavily.com/search',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        api_key: process.env.TAVILY_API_KEY,
        query,
        search_depth: 'basic',
        max_results: 5,
        include_answer: false
      })
    }
  );

  if (!response.ok) {
    throw new Error('Web search failed');
  }

  const data = await response.json();

  return (data.results || []).map(item => ({
    title: item.title,
    url: item.url,
    content: item.content
  }));
}

module.exports = { searchWeb };
