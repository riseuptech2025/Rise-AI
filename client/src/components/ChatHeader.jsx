import { useEffect, useState } from 'react';
import { Menu, X, Plus, ShieldCheck, Globe } from 'lucide-react';

const LANGUAGES = [
  { code: 'en', label: '', flag: '🇬🇧' },
  { code: 'ne', label: '', flag: '🇳🇵' },
];

export default function ChatHeader({
  onNewChat,
  sidebarOpen,
  setSidebarOpen,
  language,
  setLanguage,
}) {
  const [navItems, setNavItems] = useState([]);

  useEffect(() => {
    const onMsg = (event) => {
      if (event.data?.type === 'nexora:nav-items') {
        setNavItems(Array.isArray(event.data.items) ? event.data.items : []);
      }
    };

    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  return (
    <>
      <header className="flex h-[60px] w-full items-center justify-between border-b border-slate-100 bg-white/95 px-3 backdrop-blur-xl sm:h-[68px] sm:px-5">

        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        {/* <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 active:scale-95 md:hidden"
          aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
        >
          {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
        </button> */}

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white p-1 sm:h-10 sm:w-10">
          <img src="/logo.png" alt="Nexon AI" className="h-full w-full object-contain" />
        </div>

        <div className="min-w-0">
          <h1 className="truncate text-sm font-extrabold tracking-tight text-slate-900 sm:text-lg">
            Nexon AI
          </h1>
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span className="text-[10px] font-medium text-slate-400 sm:text-xs">
              AI Assistant
            </span>
          </div>
        </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5 sm:px-3">
          <Globe size={14} className="text-slate-500" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label="Select response language"
            className="cursor-pointer bg-transparent pr-1 text-xs font-semibold text-slate-700 outline-none"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.flag} {lang.label}
              </option>
            ))}
          </select>
        </div>

        <div className="hidden items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2 sm:flex">
          <ShieldCheck size={14} className="text-emerald-600" />
          <span className="text-xs font-semibold text-emerald-700">
            Private Session
          </span>
        </div>

        <button
          onClick={onNewChat}
          className="flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-95 sm:h-10 sm:gap-2 sm:px-4 sm:text-sm"
        >
          <Plus size={16} />
          <span className="hidden xs:inline sm:inline">New Chat</span>
        </button>
        </div>
      </header>
      {navItems.length > 0 && (
        <nav
          aria-label="Additional navigation"
          className="fixed bottom-24 right-4 z-40 flex max-w-[calc(100vw-2rem)] flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white/95 p-2 shadow-lg backdrop-blur-xl"
        >
          {navItems.map((item, index) => {
            const label =
              typeof item === 'string'
                ? item
                : item?.label ?? item?.title ?? item?.name ?? item?.text;
            const href =
              typeof item === 'object' && item !== null
                ? item.href ?? item.url
                : undefined;

            if (typeof label !== 'string' || !label) return null;

            return typeof href === 'string' && href ? (
              <a
                key={`${label}-${index}`}
                href={href}
                className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                {label}
              </a>
            ) : (
              <span
                key={`${label}-${index}`}
                className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700"
              >
                {label}
              </span>
            );
          })}
        </nav>
      )}
    </>
  );
}