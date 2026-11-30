import {
  Menu,
  X,
  Plus,
  ShieldCheck,
  Globe,
} from 'lucide-react';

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
  return (
    <header className="sticky top-0 z-30 flex h-[68px] w-full items-center justify-between border-b border-slate-100 bg-white/95 px-3 backdrop-blur-xl sm:px-5">

      {/* Left section */}
      <div className="flex min-w-0 items-center gap-3">

        {/* Mobile sidebar button (restored) */}
        
        {/* Logo */}
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-1">
          <img
            src="/logo.png"
            alt="Nexon AI"
            className="h-full w-full object-contain"
          />
        </div>

        <div className="min-w-0">
          <h1 className="truncate text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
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

      {/* Right section */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">

        {/* ✅ Language selector */}
        <div className="relative flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5 sm:px-3">
          {/* <Globe size={14} className="text-slate-500" /> */}
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label="Select response language"
            className="bg-transparent text-xs font-semibold text-slate-700 outline-none cursor-pointer pr-1"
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
          className="flex h-10 items-center gap-2 rounded-xl bg-slate-900 px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-95 sm:px-4 sm:text-sm"
        >
          <Plus size={17} />
          <span>New Chat</span>
        </button>
      </div>
    </header>
  );
}