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

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [webSearch, setWebSearch] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [error, setError] = useState('');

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
    } catch { /* ignore */ }
  }, [language]);

  const controllerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const messagesRef = useRef(messages);
  const loadingRef = useRef(false);

  // ✅ Visual Viewport — mobile keyboard को सटीक height track गर्न
  useEffect(() => {
    const root = document.documentElement;

    const updateHeight = () => {
      // VisualViewport API उपलब्ध भए त्यो प्रयोग, नभए dvh fallback
      if (window.visualViewport) {
        root.style.setProperty(
          '--app-height',
          `${window.visualViewport.height}px`
        );
        // Keyboard खुल्दा यसले scroll-offset पनि थप्छ (iOS fix)
        window.scrollTo(0, 0);
      }
    };

    updateHeight();

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', updateHeight);
      window.visualViewport.addEventListener('scroll', updateHeight);
    }
    window.addEventListener('orientationchange', updateHeight);

    return () => {
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', updateHeight);
        window.visualViewport.removeEventListener('scroll', updateHeight);
      }
      window.removeEventListener('orientationchange', updateHeight);
    };
  }, []);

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
      if (err.code === 'ERR_CANCELED' || err.name === 'CanceledError') return;

      const message =
        err.response?.data?.message ||
        err.message ||
        'Unable to connect to Nexon AI. Please try again.';

      setError(
        message === 'Invalid conversation context.'
          ? 'Conversation got too long. Please start a new chat.'
          : message
      );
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

    const raw = typeof suggestion === 'string' ? suggestion : input;
    const question = raw.trim();
    if (!question) return;

    const currentMessages = messagesRef.current;

    const history = currentMessages.slice(-20).map((item) => ({
      role: item.role,
      content:
        item.content.length > 16000
          ? item.content.slice(0, 16000) + '…'
          : item.content,
    }));

    setMessages((previous) => [
      ...previous,
      { id: Date.now() + Math.random(), role: 'user', content: question },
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
        content:
          item.content.length > 16000
            ? item.content.slice(0, 16000) + '…'
            : item.content,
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
    <div className="flex h-full w-full overflow-hidden bg-white">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="flex h-full w-[280px] flex-col bg-white p-5 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-8 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600">
                  <Sparkles className="text-white" size={21} />
                </div>
                <span className="text-lg font-bold">Nexon AI</span>
              </div>

              <button
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <button
              onClick={newChat}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 p-3 text-sm font-semibold text-white"
            >
              <MessageSquare size={17} />
              New Conversation
            </button>

            <div className="mt-8 rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-600">
                <ShieldCheck size={17} />
                Private Session
              </div>
              <p className="mt-2 text-xs leading-6 text-slate-500">
                Conversations are temporary and are not saved as chat history.
              </p>
            </div>

            <div className="mt-auto text-xs text-slate-400">
              © {new Date().getFullYear()} Riseup-Tech Software Company
            </div>
          </aside>
        </div>
      )}

      {/* Main Application — flex column: header / scroll / footer */}
      <main className="relative flex h-full min-w-0 flex-1 flex-col">

        {/* ✅ HEADER — fixed height, never scrolls */}
        <div className="shrink-0">
          <ChatHeader
            onNewChat={newChat}
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            language={language}
            setLanguage={setLanguage}
          />
        </div>

        {/* ✅ CHAT AREA — only this scrolls */}
        <section className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden chat-scroll">
          {isEmpty ? (
            <div className="flex h-full items-center justify-center">
              <WelcomeScreen onSuggestion={handleSend} />
            </div>
          ) : (
            <div className="mx-auto w-full max-w-4xl px-3 pt-6 pb-6 sm:px-7 sm:pt-8 sm:pb-10">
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
                <div className="my-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  <div className="flex-1">
                    <p className="font-semibold">Unable to generate response</p>
                    <p className="mt-1 text-xs leading-5">{error}</p>
                  </div>
                  <button
                    onClick={() => setError('')}
                    className="rounded-lg p-1 hover:bg-red-100"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </section>

        {/* ✅ FOOTER — fixed at bottom, sits on keyboard */}
        <footer className="shrink-0 border-t border-slate-100 bg-white px-3 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:px-6 sm:pt-4">
          <div className="mx-auto max-w-4xl">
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