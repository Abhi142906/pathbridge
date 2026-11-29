export default function Header({ lang, highContrast, onToggleLang, onToggleContrast, t }) {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-[var(--border-color)] bg-[var(--bg-surface)] shadow-sm high-contrast:shadow-none">
      <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div
            aria-hidden="true"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-[var(--brand-primary)] text-lg font-extrabold text-white high-contrast:border-2 high-contrast:border-white high-contrast:text-black"
          >
            PB
          </div>
          <div className="min-w-0">
            <h1 className="m-0 text-lg font-extrabold leading-tight tracking-tight text-[var(--text-primary)] sm:text-xl">
              {t("appTitle")}
            </h1>
            <p className="m-0 truncate text-xs text-[var(--text-secondary)] sm:text-sm">
              {t("appTagline")}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleLang}
            aria-pressed={lang === "hi"}
            title="Switch between English and Hindi"
            className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-md border-[1.5px] px-3 py-1.5 text-sm font-semibold transition-colors ${
              lang === "hi"
                ? "border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] text-[var(--brand-primary)] high-contrast:border-white high-contrast:bg-[#ffeb3b] high-contrast:text-black"
                : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            <span aria-hidden="true">🌐</span>
            <span>{t("langBtnText")}</span>
          </button>

          <button
            type="button"
            onClick={onToggleContrast}
            aria-pressed={highContrast}
            title="Toggle Low-Bandwidth / High-Contrast Mode"
            className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-md border-[1.5px] px-3 py-1.5 text-sm font-semibold transition-colors ${
              highContrast
                ? "border-white bg-[#ffeb3b] text-black"
                : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            <span aria-hidden="true">⚡</span>
            <span>{t("contrastToggle")}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
