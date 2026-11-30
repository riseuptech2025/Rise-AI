const { generateAnswer } = require('../services/aiService');
const { searchWeb } = require('../services/searchService');

const SUPPORTED_LANGUAGES = ['en', 'ne'];

exports.chat = async (req, res) => {
  try {
    const {
      message,
      history = [],
      webSearch = false,
      language = 'en',
    } = req.body;

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a question.',
      });
    }

    if (message.length > 4000) {
      return res.status(400).json({
        success: false,
        message: 'Message is too long.',
      });
    }

    if (!Array.isArray(history) || history.length > 10) {
      return res.status(400).json({
        success: false,
        message: 'Invalid conversation context.',
      });
    }

    const validHistory = history.every(
      (item) =>
        item &&
        ['user', 'assistant'].includes(item.role) &&
        typeof item.content === 'string' &&
        item.content.length <= 4000
    );

    if (!validHistory) {
      return res.status(400).json({
        success: false,
        message: 'Invalid conversation context.',
      });
    }

    // ✅ Validate language
    const lang = SUPPORTED_LANGUAGES.includes(language) ? language : 'en';

    let sources = [];

    if (webSearch === true) {
      sources = await searchWeb(message);
    }

    const answer = await generateAnswer(
      message.trim(),
      history,
      sources,
      lang
    );

    return res.json({
      success: true,
      answer,
      sources,
    });

  } catch (error) {
    console.error('Nexon AI request failed:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to generate a response. Please try again.',
    });
  }
};