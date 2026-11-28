
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  MessageSquare,
  ShieldCheck,
  Trash2,
  X,
  Zap,
  ExternalLink,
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
        'Unable to connect to Rise AI. Please try again.';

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

    const question = (suggestion ?? input).trim();

    if (!question) return;

    const currentMessages = messagesRef.current;

    const history = currentMessages.map((item) => ({
      role: item.role,
      content: item.content,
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
    });
  }, [input, webSearch, requestAnswer]);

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
      .map((item) => ({
        role: item.role,
        content: item.content,
      }));

    setMessages(currentMessages.slice(0, lastUserIndex + 1));

    await requestAnswer({
      question: lastUserMessage.content,
      history,
      useSearch: webSearch,
    });
  }, [webSearch, requestAnswer]);

  const isEmpty = messages.length === 0;

  return (
    <div className="h-[100dvh] w-full flex bg-white overflow-hidden">

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-[260px] shrink-0 flex-col bg-[#fafbfe] border-r border-slate-100">

        <div className="p-5">

          <div className="flex items-center gap-3 mb-9">
            <div className="h-11 w-11 rounded-2xl bg-white border border-slate-100 flex items-center justify-center p-1.5 shadow-lg shadow-indigo-100">
  <img
    src="/logo.png"
    alt="Rise AI Logo"
    className="h-full w-full object-contain"
  />
</div>

            <div>
              <h2 className="font-extrabold text-slate-900 text-lg">
                Rise AI
              </h2>
              <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">
                By Riseup-Tech
              </p>
            </div>
          </div>

          <button
            onClick={newChat}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-3 font-semibold text-sm shadow-lg shadow-indigo-200 transition"
          >
            <MessageSquare size={17} />
            New Conversation
          </button>

          <div className="mt-9">

            <p className="text-[10px] font-bold tracking-[1.5px] uppercase text-slate-400 mb-4">
              Workspace
            </p>

            <div className="flex items-center gap-3 bg-indigo-50 text-indigo-700 rounded-xl px-3 py-3 text-sm font-semibold">
              <img
  src="/logo.png"
  alt="Rise AI"
  className="h-5 w-5 object-contain"
/>
              AI Assistant
            </div>

          </div>

        </div>

        <div className="flex-1 px-5 py-3">

          <div className="border-t border-slate-200 pt-6">
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck size={16} className="text-emerald-600" />
              <p className="text-sm font-bold text-slate-700">
                Private by design
              </p>
            </div>

            <p className="text-xs text-slate-500 leading-6">
              Your conversations are kept temporarily in browser memory.
              Rise AI does not provide saved chat history.
            </p>
          </div>

          <div className="mt-7 border border-slate-200 bg-white rounded-2xl p-4">
            <div className="flex items-center gap-2 text-indigo-600 mb-2">
              <Zap size={16} />
              <span className="text-xs font-bold">AI Capabilities</span>
            </div>

            <ul className="space-y-2 text-xs text-slate-500">
              <li>• Intelligent conversations</li>
              <li>• Web research</li>
              <li>• Programming assistance</li>
              <li>• Learning and creativity</li>
            </ul>
          </div>

        </div>

        <div className="p-5 border-t border-slate-100">

          <a
            href="https://riseuptech.com.np"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between text-xs text-slate-500 hover:text-indigo-600 transition"
          >
            Riseup-Tech Software Company
            <ExternalLink size={13} />
          </a>

          <p className="text-[10px] text-slate-400 mt-2">
            © {new Date().getFullYear()} Rise AI
          </p>

        </div>

      </aside>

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
                <span className="font-bold text-lg">Rise AI</span>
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
