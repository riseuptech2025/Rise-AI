
import {
  Sparkles,
  Code2,
  Search,
  Lightbulb,
  GraduationCap,
  ArrowUpRight,
  MessageSquare,
  Globe,
  Zap,
  ShieldCheck,
} from 'lucide-react';

const suggestions = [
  {
    icon: Code2,
    title: 'Write code',
    description: 'Build, debug, and understand code with AI.',
    prompt: 'Help me write a modern React application.',
    bg: 'bg-blue-50',
    iconColor: 'text-blue-600',
  },
  {
    icon: Search,
    title: 'Explore the web',
    description: 'Discover information and explore new topics.',
    prompt: 'Tell me about the latest technology trends.',
    bg: 'bg-violet-50',
    iconColor: 'text-violet-600',
  },
  {
    icon: Lightbulb,
    title: 'Get creative',
    description: 'Generate ideas and bring your imagination to life.',
    prompt: 'Give me some creative startup business ideas.',
    bg: 'bg-amber-50',
    iconColor: 'text-amber-600',
  },
  {
    icon: GraduationCap,
    title: 'Learn something',
    description: 'Understand difficult concepts in simple language.',
    prompt: 'Explain artificial intelligence in simple words.',
    bg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
  },
];

export default function WelcomeScreen({ onSuggestion }) {
  return (
    <div className="relative flex min-h-full w-full flex-col items-center justify-center overflow-hidden px-3 py-7 sm:px-8 sm:py-14">

      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 top-10 h-72 w-72 rounded-full bg-blue-100/50 blur-3xl" />
        <div className="absolute -right-32 top-20 h-72 w-72 rounded-full bg-violet-100/50 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-cyan-100/40 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-4xl">

        {/* Brand section */}
        <div className="mb-7 flex flex-col items-center text-center sm:mb-10">

          {/* Logo */}
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-white bg-white p-2.5 shadow-xl shadow-blue-100/60 sm:mb-5 sm:h-24 sm:w-24 sm:rounded-[28px] sm:p-3">
            <img
              src="/logo.png"
              alt="Nexon AI Logo"
              className="h-full w-full object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>

          {/* Badge */}
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-white/80 px-3 py-1.5 shadow-sm sm:gap-2 sm:px-4 sm:py-2">
            <Sparkles size={13} className="text-blue-600 sm:h-[15px] sm:w-[15px]" />
            <span className="text-[10px] font-semibold tracking-wide text-blue-700 sm:text-xs">
              YOUR INTELLIGENT AI ASSISTANT
            </span>
          </div>

          {/* Heading */}
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl md:text-6xl">
            Meet{' '}
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
              Nexon AI
            </span>
          </h1>

          {/* Description */}
          {/* <p className="mt-3 max-w-xl text-xs leading-6 text-slate-500 sm:mt-4 sm:text-base sm:leading-7">
            Your ideas deserve intelligent answers. Ask anything, explore
            possibilities, learn new things, and get things done with Nexon AI.
          </p> */}
        </div>

        {/* Feature highlights */}
        <div className="mb-7 grid grid-cols-3 gap-2 sm:mb-11 sm:gap-4">

          {/* Smart Answers */}
          <div className="flex flex-col items-center gap-1.5 rounded-xl border border-white bg-white/70 px-1.5 py-3 shadow-sm backdrop-blur-sm sm:flex-row sm:justify-center sm:gap-2 sm:rounded-2xl sm:px-4 sm:py-4">
            <div className="rounded-lg bg-blue-50 p-1.5 sm:rounded-xl sm:p-2">
              <Zap size={16} className="text-blue-600 sm:h-[18px] sm:w-[18px]" />
            </div>
            <span className="text-center text-[10px] font-semibold text-slate-700 sm:text-sm">
              Smart Answers
            </span>
          </div>

          {/* Web Search */}
          <div className="flex flex-col items-center gap-1.5 rounded-xl border border-white bg-white/70 px-1.5 py-3 shadow-sm backdrop-blur-sm sm:flex-row sm:justify-center sm:gap-2 sm:rounded-2xl sm:px-4 sm:py-4">
            <div className="rounded-lg bg-violet-50 p-1.5 sm:rounded-xl sm:p-2">
              <Globe size={16} className="text-violet-600 sm:h-[18px] sm:w-[18px]" />
            </div>
            <span className="text-center text-[10px] font-semibold text-slate-700 sm:text-sm">
              Web Search
            </span>
          </div>

          {/* Easy to Use */}
          <div className="flex flex-col items-center gap-1.5 rounded-xl border border-white bg-white/70 px-1.5 py-3 shadow-sm backdrop-blur-sm sm:flex-row sm:justify-center sm:gap-2 sm:rounded-2xl sm:px-4 sm:py-4">
            <div className="rounded-lg bg-emerald-50 p-1.5 sm:rounded-xl sm:p-2">
              <ShieldCheck size={16} className="text-emerald-600 sm:h-[18px] sm:w-[18px]" />
            </div>
            <span className="text-center text-[10px] font-semibold text-slate-700 sm:text-sm">
              Easy to Use
            </span>
          </div>
        </div>

        {/* Suggestions heading */}
        <div className="mb-3 flex items-center justify-between sm:mb-4">
          <div>
            <h2 className="text-sm font-bold text-slate-800 sm:text-lg">
              What would you like to do?
            </h2>

            <p className="mt-0.5 text-[10px] text-slate-400 sm:mt-1 sm:text-sm">
              Choose a starting point or ask your own question.
            </p>
          </div>

          <Sparkles
            size={17}
            className="shrink-0 text-blue-500 sm:h-5 sm:w-5"
          />
        </div>

        {/* Suggestion cards */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
          {suggestions.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.title}
                onClick={() => onSuggestion(item.prompt)}
                className="group flex min-w-0 items-center gap-2.5 rounded-xl border border-slate-100 bg-white/90 p-2.5 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-100/50 sm:gap-4 sm:rounded-2xl sm:p-5"
              >
                {/* Icon */}
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-12 sm:w-12 sm:rounded-2xl ${item.bg} transition-transform duration-300 group-hover:scale-110`}
                >
                  <Icon
                    size={19}
                    className={`${item.iconColor} sm:hidden`}
                  />

                  <Icon
                    size={22}
                    className={`${item.iconColor} hidden sm:block`}
                  />
                </div>

                {/* Text */}
                <div className="min-w-0 flex-1">
                  <h3 className="text-[11px] font-bold leading-tight text-slate-800 sm:text-base">
                    {item.title}
                  </h3>

                  <p className="mt-1 line-clamp-2 text-[9px] leading-[14px] text-slate-500 sm:text-sm sm:leading-5">
                    {item.description}
                  </p>
                </div>

                {/* Arrow - desktop only */}
                <ArrowUpRight
                  size={19}
                  className="hidden shrink-0 text-slate-300 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-blue-600 sm:block"
                />
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="mt-7 flex flex-col items-center gap-1.5 text-center sm:mt-11 sm:gap-2">

          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 sm:gap-2 sm:text-xs">
            <MessageSquare size={12} className="sm:h-[14px] sm:w-[14px]" />
            <span>Start a conversation. Your chat stays in this session.</span>
          </div>

          <p className="text-[9px] font-medium tracking-wide text-slate-400 sm:text-[11px]">
            POWERED BY RISEUP-TECH SOFTWARE COMPANY
          </p>
        </div>

      </div>
    </div>
  );
}
