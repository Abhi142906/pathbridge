import { useEffect, useRef, useState } from "react";

const SUGGESTED_PROMPTS = {
  en: [
    "Explain my eligibility",
    "Analyze my performance & readiness",
    "How can I improve my match score?",
    "Explain AICTE Saksham PwD"
  ],
  hi: [
    "मेरी पात्रता समझाएं",
    "मेरा प्रदर्शन और तैयारी जांचें",
    "मैं अपना मैच स्कोर कैसे बढ़ाऊं?",
    "AICTE सक्षम दिव्यांगजन समझाएं"
  ]
};

export default function AIAssistantDrawer({
  isOpen,
  onClose,
  messages,
  onAsk,
  loading,
  lang,
  t
}) {
  const [input, setInput] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const q = input.trim();
    if (!q || loading) return;
    setInput("");
    onAsk(q);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="aiAssistantTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end justify-end bg-black/40 p-0 backdrop-blur-xs sm:p-4"
    >
      <div className="flex h-[85vh] w-full max-w-[440px] flex-col rounded-t-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl high-contrast:shadow-none sm:h-[620px] sm:rounded-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border-color)] px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-[var(--success)]" />
              <h3 id="aiAssistantTitle" className="font-display m-0 text-base font-bold text-[var(--text-primary)]">
                {t("aiTitle")}
              </h3>
            </div>
            <p className="mt-0.5 mb-0 text-xs text-[var(--text-muted)]">{t("aiSubtitle")}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Assistant"
            className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border border-[var(--border-color)] bg-transparent text-base text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
          >
            ×
          </button>
        </div>

        {/* Suggested Prompts */}
        <div className="flex flex-wrap gap-1.5 border-b border-[var(--border-color)] bg-[var(--bg-page)] px-4 py-2.5">
          {(SUGGESTED_PROMPTS[lang] || SUGGESTED_PROMPTS.en).map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={loading}
              onClick={() => onAsk(prompt)}
              className="cursor-pointer rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1 text-[0.72rem] font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={
                msg.role === "user"
                  ? "ml-8 rounded-2xl rounded-br-sm bg-[var(--brand-primary)] px-3.5 py-2.5 text-xs font-medium text-[var(--brand-on-primary)]"
                  : "mr-4 rounded-2xl rounded-bl-sm border border-[var(--border-color)] bg-[var(--bg-page)] p-3.5 text-xs text-[var(--text-primary)]"
              }
            >
              {msg.role === "user" ? (
                <span>{msg.text}</span>
              ) : (
                <div className="space-y-2">
                  <div className="font-bold text-[var(--brand-primary)]">{msg.reply.title}</div>
                  <p className="m-0 leading-relaxed text-[var(--text-primary)]">
                    {msg.reply.summary}
                  </p>
                  {msg.reply.metrics && (
                    <div className="flex flex-wrap gap-1.5">
                      {Object.entries(msg.reply.metrics).map(([k, v]) => (
                        <span
                          key={k}
                          className="font-mono-num rounded-full bg-[var(--bg-surface)] px-2.5 py-0.5 text-[0.7rem] font-bold text-[var(--text-secondary)] ring-1 ring-[var(--border-color)]"
                        >
                          {v}
                        </span>
                      ))}
                    </div>
                  )}
                  <ul className="m-0 list-disc space-y-1 pl-4 text-[var(--text-secondary)]">
                    {msg.reply.bullets.map((b, bIdx) => (
                      <li key={bIdx}>{b}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
          <div ref={endRef} />
        </div>

        {/* Input Bar */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("aiPlaceholder")}
            className="flex-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2 text-xs text-[var(--text-primary)]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="cursor-pointer rounded-full border-0 bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-[var(--brand-on-primary)] disabled:opacity-50"
          >
            {t("aiSendBtn")}
          </button>
        </form>
      </div>
    </div>
  );
}
