const { generateAnswer } = require('../services/aiService');
const { searchWeb } = require('../services/searchService');

const SUPPORTED_LANGUAGES = ['en', 'ne'];
const MAX_USER_HISTORY_CHARS = 4000;
const MAX_ASSISTANT_HISTORY_CHARS = 16000;

const maxFor = (role) =>
  role === 'user' ? MAX_USER_HISTORY_CHARS : MAX_ASSISTANT_HISTORY_CHARS;

// Small helper so every log is consistent & greppable
function logError(tag, details) {
  console.error(`\n❌ [Nexon AI] ${tag}`);
  console.error(JSON.stringify(details, null, 2));
  console.error('──────────────────────────────────────────\n');
}

function logInfo(tag, details) {
  console.log(`\n✅ [Nexon AI] ${tag}`);
  console.log(JSON.stringify(details, null, 2));
  console.log('──────────────────────────────────────────\n');
}

exports.chat = async (req, res) => {
  const startTime = Date.now();

  try {
    const {
      message,
      history = [],
      webSearch = false,
      language = 'en',
    } = req.body;

    // ---------- VALIDATION WITH DETAILED LOGS ----------

    if (typeof message !== 'string' || !message.trim()) {
      logError('REJECTED: Empty or non-string message', {
        receivedType: typeof message,
        receivedValue: message,
        body: req.body,
      });
      return res.status(400).json({
        success: false,
        message: 'Please enter a question.',
      });
    }

    if (message.length > 4000) {
      logError('REJECTED: Message too long', {
        length: message.length,
        max: 4000,
      });
      return res.status(400).json({
        success: false,
        message: 'Message is too long.',
      });
    }

    // ✅ Raised from 10 → 20 so normal conversations don't break
    if (!Array.isArray(history) || history.length > 20) {
      logError('REJECTED: Invalid history length', {
        historyType: Array.isArray(history) ? 'array' : typeof history,
        historyLength: Array.isArray(history) ? history.length : 'N/A',
        max: 20,
      });
      return res.status(400).json({
        success: false,
        message: 'Invalid conversation context.',
      });
    }

    const validHistory = history.every((item) => {
      if (!item || typeof item.content !== 'string') return false;
      if (!['user', 'assistant'].includes(item.role)) return false;
      return item.content.length <= maxFor(item.role);
    });

    if (!validHistory) {
      const badItem = history.find((item) => {
        if (!item || typeof item.content !== 'string') return true;
        if (!['user', 'assistant'].includes(item.role)) return true;
        return item.content.length > maxFor(item.role);
      });

      logError('REJECTED: Invalid history item', {
        badItem: badItem
          ? {
              role: badItem.role,
              length: badItem.content?.length,
              limit: maxFor(badItem.role),
              preview: badItem.content?.slice(0, 200),
            }
          : null,
        historyLength: history.length,
      });
      return res.status(400).json({
        success: false,
        message: 'Invalid conversation context.',
      });
    }

    const lang = SUPPORTED_LANGUAGES.includes(language) ? language : 'en';

    logInfo('Request accepted', {
      messagePreview: message.slice(0, 80),
      historyLength: history.length,
      webSearch,
      language: lang,
    });

    // ---------- PROCESS ----------

    let sources = [];

    if (webSearch === true) {
      try {
        sources = await searchWeb(message);
        logInfo('Web search complete', {
          resultCount: sources.length,
        });
      } catch (searchErr) {
        // Don't fail the whole request if search fails — answer without sources
        logError('Web search failed (continuing without sources)', {
          error: searchErr.message,
        });
        sources = [];
      }
    }

    const answer = await generateAnswer(
      message.trim(),
      history,
      sources,
      lang
    );

    const duration = Date.now() - startTime;
    logInfo('Response generated', {
      durationMs: duration,
      answerPreview: answer.slice(0, 100),
      sourceCount: sources.length,
    });

    return res.json({
      success: true,
      answer,
      sources,
    });

  } catch (error) {
    const duration = Date.now() - startTime;
    logError('UNHANDLED EXCEPTION in /api/chat', {
      errorName: error.name,
      errorMessage: error.message,
      durationMs: duration,
      stack: error.stack,
      body: req.body,
    });

    return res.status(500).json({
      success: false,
      message: 'Unable to generate a response. Please try again.',
    });
  }
};

