import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  MessageSquare,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';

import ChatHeader from './components/ChatHeader';
import WelcomeScreen from './components/WelcomeScreen';
import ChatInput from './components/ChatInput';
import ChatMessage from './components/ChatMessage';
import TypingIndicator from './components/TypingIndicator';

import { sendMessage } from './services/api';

const MAX_USER_HISTORY_CHARS = 4000;
const MAX_ASSISTANT_HISTORY_CHARS = 16000;

const truncateHistoryContent = (content, role) => {
  const limit =
    role === 'user' ? MAX_USER_HISTORY_CHARS : MAX_ASSISTANT_HISTORY_CHARS;
  return content.length > limit
    ? `${content.slice(0, limit - 1)}…`
    : content;
};

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [webSearch, setWebSearch] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [error, setError] = useState('');

  // ✅ NEW: language state, persisted to localStorage
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem('nexon_language') || 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('nexon_language', language);
    } catch {
      /* ignore */
    }
  }, [language]);

  const controllerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const messagesRef = useRef(messages);
  const loadingRef = useRef(false);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end',
    });
  }, [messages, loading]);

  const stopGenerating = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    loadingRef.current = false;
    setLoading(false);
  }, []);

  const newChat = useCallback(() => {
    stopGenerating();

    setMessages([]);
    setInput('');
    setError('');
    setWebSearch(false);
    setSidebarOpen(false);
  }, [stopGenerating]);

  const requestAnswer = useCallback(async ({
    question,
    history,
    useSearch,
    lang,
  }) => {
    const controller = new AbortController();

    controllerRef.current = controller;
    loadingRef.current = true;

    setLoading(true);
    setError('');

    try {
      const data = await sendMessage({
        message: question,
        history,
        webSearch: useSearch,
        language: lang,
        signal: controller.signal,
      });

      if (controller.signal.aborted) return;

      if (!data.success) {
        throw new Error(data.message || 'Something went wrong.');
      }

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + Math.random(),
          role: 'assistant',
          content: data.answer,
          sources: data.sources || [],
        },
      ]);

    } catch (err) {
      if (err.code === 'ERR_CANCELED' || err.name === 'CanceledError') {
        return;
      }

      const message =
        err.response?.data?.message ||
        err.message ||
        'Unable to connect to Nexon AI. Please try again.';

      setError(message);

    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
        loadingRef.current = false;
        setLoading(false);
      }
    }
  }, []);

  const handleSend = useCallback(async (suggestion) => {
    if (loadingRef.current) return;

    // ✅ FIX: ignore non-string args (e.g. click events)
    const raw = typeof suggestion === 'string' ? suggestion : input;
    const question = raw.trim();

    if (!question) return;

    const currentMessages = messagesRef.current;

    const history = currentMessages
      .slice(-20)
      .map((item) => ({
        role: item.role,
        content: truncateHistoryContent(item.content, item.role),
      }));

    setMessages((previous) => [
      ...previous,
      {
        id: Date.now() + Math.random(),
        role: 'user',
        content: question,
      },
    ]);

    setInput('');
    setSidebarOpen(false);

    await requestAnswer({
      question,
      history,
      useSearch: webSearch,
      lang: language,
    });
  }, [input, webSearch, language, requestAnswer]);

  const handleRegenerate = useCallback(async () => {
    if (loadingRef.current) return;

    const currentMessages = messagesRef.current;

    if (currentMessages.length < 2) return;

    const lastUserIndex = currentMessages.findLastIndex(
      (item) => item.role === 'user'
    );

    if (lastUserIndex < 0) return;

    const lastUserMessage = currentMessages[lastUserIndex];

    const history = currentMessages
      .slice(0, lastUserIndex)
      .slice(-20)
      .map((item) => ({
        role: item.role,
        content: truncateHistoryContent(item.content, item.role),
      }));

    setMessages(currentMessages.slice(0, lastUserIndex + 1));

    await requestAnswer({
      question: lastUserMessage.content,
      history,
      useSearch: webSearch,
      lang: language,
    });
  }, [webSearch, language, requestAnswer]);

  const isEmpty = messages.length === 0;

  return (
    <div className="h-[100dvh] w-full flex bg-white overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-[280px] h-full bg-white shadow-2xl p-5 flex flex-col"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="flex items-center justify-between mb-8">

              <div className="flex items-center gap-2">
                <div className="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center">
                  <Sparkles className="text-white" size={21} />
                </div>
                <span className="font-bold text-lg">Nexon AI</span>
              </div>

              <button
                onClick={() => setSidebarOpen(false)}
                className="p-2 rounded-lg hover:bg-slate-100"
              >
                <X size={20} />
              </button>

            </div>

            <button
              onClick={newChat}
              className="w-full bg-indigo-600 text-white rounded-xl p-3 flex items-center justify-center gap-2 font-semibold text-sm"
            >
              <MessageSquare size={17} />
              New Conversation
            </button>

            <div className="mt-8 border border-slate-200 rounded-xl p-4">
              <div className="flex items-center gap-2 text-emerald-600 font-semibold text-sm">
                <ShieldCheck size={17} />
                Private Session
              </div>
              <p className="text-xs text-slate-500 mt-2 leading-6">
                Conversations are temporary and are not saved as chat history.
              </p>
            </div>

            <div className="mt-auto text-xs text-slate-400">
              © {new Date().getFullYear()} Riseup-Tech Software Company
            </div>

          </aside>
        </div>
      )}

      {/* Main Application */}
      <main className="flex-1 min-w-0 flex flex-col relative">

        <ChatHeader
          onNewChat={newChat}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          language={language}
          setLanguage={setLanguage}
        />

        {/* Chat Area */}
        <section className="flex-1 min-h-0 overflow-y-auto chat-scroll">

          {isEmpty ? (
            <div className="min-h-full flex items-center justify-center">
              <WelcomeScreen onSuggestion={handleSend} />
            </div>
          ) : (
            <div className="w-full max-w-4xl mx-auto px-4 sm:px-7 pt-8 pb-10">

              {messages.map((message, index) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  onRegenerate={handleRegenerate}
                  isLastAssistant={
                    message.role === 'assistant' &&
                    index === messages.length - 1 &&
                    !loading
                  }
                />
              ))}

              {loading && <TypingIndicator />}

              {error && (
                <div className="my-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-start gap-3">
                  <div className="flex-1">
                    <p className="font-semibold">Unable to generate response</p>
                    <p className="text-xs mt-1 leading-5">{error}</p>
                  </div>

                  <button
                    onClick={() => setError('')}
                    className="p-1 hover:bg-red-100 rounded-lg"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              )}

              <div ref={messagesEndRef} />

            </div>
          )}

        </section>

        {/* Input Area */}
        <footer className="shrink-0 bg-white border-t border-slate-100 px-3 sm:px-6 pt-4 pb-[max(16px,env(safe-area-inset-bottom))]">

          <div className="max-w-4xl mx-auto">

            <ChatInput
              value={input}
              onChange={setInput}
              onSend={handleSend}
              onStop={stopGenerating}
              loading={loading}
              webSearch={webSearch}
              setWebSearch={setWebSearch}
            />

          </div>

        </footer>

      </main>

    </div>
  );
}

export default App;