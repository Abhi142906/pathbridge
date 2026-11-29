export default function Header({
  activePage,
  onNavigate,
  eligibleCount,
  appliedCount,
  lang,
  highContrast,
  onToggleLang,
  onToggleContrast,
  t
}) {
  const navItems = [
    { id: "overview", label: t("navOverview") },
    { id: "profile", label: t("navProfile") },
    { id: "opportunities", label: t("navOpportunities"), badge: eligibleCount },
    { id: "tracker", label: t("navTracker"), badge: appliedCount > 0 ? appliedCount : null }
  ];

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[var(--border-color)] bg-[var(--bg-surface)] shadow-sm high-contrast:shadow-none">
      <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-2.5 px-4 py-2.5 lg:flex-row lg:items-center lg:justify-between">
        {/* Brand + Accessibility Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onNavigate("overview")}
            className="flex cursor-pointer items-center gap-2.5 border-0 bg-transparent p-0 text-left"
          >
            <div
              aria-hidden="true"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-[var(--brand-primary)] text-base font-extrabold text-white high-contrast:border-2 high-contrast:border-white high-contrast:text-black"
            >
              PB
            </div>
            <div className="min-w-0">
              <h1 className="m-0 text-base font-extrabold leading-tight tracking-tight text-[var(--text-primary)] sm:text-lg">
                {t("appTitle")}
              </h1>
              <p className="m-0 truncate text-[0.72rem] text-[var(--text-secondary)]">
                {t("appTagline")}
              </p>
            </div>
          </button>

          {/* Accessibility toggles on mobile right, desktop far right */}
          <div className="flex items-center gap-1.5 lg:hidden">
            <button
              type="button"
              onClick={onToggleLang}
              aria-pressed={lang === "hi"}
              className={`inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-md border-[1.5px] px-2.5 py-1 text-xs font-semibold ${
                lang === "hi"
                  ? "border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] text-[var(--brand-primary)] high-contrast:border-white high-contrast:bg-[#ffeb3b] high-contrast:text-black"
                  : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
              }`}
            >
              <span aria-hidden="true">🌐</span>
              <span>{lang === "hi" ? "EN" : "हिंदी"}</span>
            </button>
            <button
              type="button"
              onClick={onToggleContrast}
              aria-pressed={highContrast}
              title={t("contrastToggle")}
              className={`inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-md border-[1.5px] px-2.5 py-1 text-xs font-semibold ${
                highContrast
                  ? "border-white bg-[#ffeb3b] text-black"
                  : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
              }`}
            >
              <span aria-hidden="true">⚡</span>
              <span>Lite</span>
            </button>
          </div>
        </div>

        {/* Multi-Page Navigation Pills */}
        <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-1.5">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] px-3 py-1 text-xs font-bold transition-colors sm:text-sm ${
                  isActive
                    ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white high-contrast:border-white high-contrast:bg-[#ffeb3b] high-contrast:text-black"
                    : "border-[var(--border-color)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
                }`}
              >
                <span>{item.label}</span>
                {item.badge !== null && item.badge !== undefined && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[0.7rem] leading-none font-extrabold ${
                      isActive
                        ? "bg-white/20 text-white high-contrast:bg-black high-contrast:text-[#ffeb3b]"
                        : "bg-[var(--bg-surface)] text-[var(--brand-primary)]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Desktop Accessibility Controls */}
        <div className="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={onToggleLang}
            aria-pressed={lang === "hi"}
            title="Switch between English and Hindi"
            className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md border-[1.5px] px-2.5 py-1 text-xs font-semibold transition-colors ${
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
            className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md border-[1.5px] px-2.5 py-1 text-xs font-semibold transition-colors ${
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
