
import { useState } from 'react';

import {
  UserRound,
  Copy,
  Check,
  RefreshCw,
  ExternalLink,
  Sparkles,
} from 'lucide-react';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function ChatMessage({
  message,
  onRegenerate,
  isLastAssistant,
}) {
  const [copied, setCopied] = useState(false);

  const isAssistant = message.role === 'assistant';
  const content = message.content || '';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error('Failed to copy response:', error);
    }
  };

  return (
    <div
      className={`group flex w-full items-start gap-3 py-5 sm:gap-4 ${
        isAssistant ? '' : 'flex-row-reverse'
      }`}
    >
      {/* Avatar */}
      <div className="shrink-0 pt-0.5">
        {isAssistant ? (
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-white p-1 shadow-sm sm:h-11 sm:w-11">
            <img
              src="/logo.png"
              alt="Nexon AI"
              className="h-full w-full object-contain"
            />
          </div>
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 shadow-sm sm:h-11 sm:w-11">
            <UserRound size={20} />
          </div>
        )}
      </div>

      {/* Message Container */}
      <div
        className={`min-w-0 flex-1 ${
          isAssistant
            ? 'max-w-[90%] sm:max-w-[85%]'
            : 'flex max-w-[90%] flex-col items-end sm:max-w-[85%]'
        }`}
      >
        {/* Name and Label */}
        <div
          className={`mb-2 flex items-center gap-2 ${
            isAssistant ? '' : 'justify-end'
          }`}
        >
          <span className="text-sm font-bold tracking-tight text-slate-800">
            {isAssistant ? 'Nexon AI' : 'You'}
          </span>

          {isAssistant && (
            <span className="rounded-full border border-indigo-100 bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-600">
              AI Assistant
            </span>
          )}
        </div>

        {/* Message Content */}
        <div
          className={`min-w-0 max-w-full break-words ${
            isAssistant
              ? 'inline-block rounded-2xl rounded-tl-sm border border-slate-200/80 bg-white px-4 py-3 text-slate-700 shadow-sm sm:px-5 sm:py-4'
              : 'inline-block rounded-2xl rounded-tr-sm bg-gradient-to-br from-indigo-600 to-blue-600 px-4 py-3 text-white shadow-md shadow-indigo-100/50'
          }`}
        >
          {isAssistant ? (
            <div className="prose prose-sm max-w-none break-words text-sm leading-7
              prose-headings:mb-3 prose-headings:mt-5 prose-headings:font-bold prose-headings:text-slate-900
              prose-p:my-2 prose-p:leading-7 prose-p:text-slate-700
              prose-a:font-medium prose-a:text-indigo-600 prose-a:no-underline hover:prose-a:underline
              prose-strong:font-bold prose-strong:text-slate-900
              prose-code:rounded prose-code:bg-slate-100 prose-code:px-1.5 prose-code:py-0.5 prose-code:text-indigo-700
              prose-pre:overflow-x-auto prose-pre:rounded-xl prose-pre:bg-slate-900 prose-pre:text-slate-100
              prose-li:my-1 prose-li:text-slate-700
              prose-blockquote:border-l-4 prose-blockquote:border-indigo-400 prose-blockquote:text-slate-600
              prose-table:block prose-table:overflow-x-auto
              prose-th:bg-slate-100 prose-th:px-3 prose-th:py-2
              prose-td:border prose-td:border-slate-200 prose-td:px-3 prose-td:py-2"
            >
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  a: ({ children, href }) => (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {children}
                    </a>
                  ),
                }}
              >
                {content}
              </ReactMarkdown>
            </div>
          ) : (
            <p className="whitespace-pre-wrap break-words text-sm leading-7">
              {content}
            </p>
          )}
        </div>

        {/* Sources */}
        {isAssistant &&
          Array.isArray(message.sources) &&
          message.sources.length > 0 && (
            <div className="mt-4 w-full">
              <div className="mb-2 flex items-center gap-2">
                <ExternalLink size={14} className="text-indigo-500" />

                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Sources
                </h4>

                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                  {message.sources.length}
                </span>
              </div>

              <div className="flex flex-col gap-2">
                {message.sources.map((source, index) => (
                  <a
                    key={source.url || index}
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-xs transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50/50"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 font-bold text-indigo-600">
                      {index + 1}
                    </span>

                    <span className="min-w-0 flex-1 truncate font-medium text-slate-600">
                      {source.title || source.url}
                    </span>

                    <ExternalLink
                      size={14}
                      className="shrink-0 text-slate-400"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}

        {/* Message Actions */}
        {isAssistant && (
          <div className="mt-3 flex items-center gap-1 opacity-100 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
              title="Copy response"
            >
              {copied ? (
                <>
                  <Check size={14} className="text-emerald-500" />
                  <span className="text-emerald-600">Copied</span>
                </>
              ) : (
                <>
                  <Copy size={14} />
                  <span>Copy</span>
                </>
              )}
            </button>

            {isLastAssistant && onRegenerate && (
              <button
                onClick={onRegenerate}
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                title="Regenerate response"
              >
                <RefreshCw size={14} />
                <span>Regenerate</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
