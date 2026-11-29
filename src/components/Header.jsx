import { FONT_STYLES, THEMES } from "../data/pathbridgeData";

export default function Header({
  activePage,
  onNavigate,
  eligibleCount,
  appliedCount,
  lang,
  theme,
  fontStyle,
  onSelectTheme,
  onSelectFont,
  onToggleLang,
  t
}) {
  const navItems = [
    { id: "overview", label: t("navOverview") },
    { id: "profile", label: t("navProfile") },
    { id: "opportunities", label: t("navOpportunities"), count: eligibleCount },
    { id: "tracker", label: t("navTracker"), count: appliedCount > 0 ? appliedCount : null }
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-color)] bg-[var(--bg-page)]/90 backdrop-blur-md high-contrast:bg-[var(--bg-surface)] high-contrast:backdrop-blur-none">
      <div className="mx-auto flex w-full max-w-[1060px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Minimal Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate("overview")}
          className="flex cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-left"
        >
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--brand-primary)]"
          />
          <span className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)]">
            {t("appTitle")}
          </span>
        </button>

        {/* Minimal Navigation Links */}
        <nav aria-label="Main navigation" className="order-3 flex w-full items-center gap-1 overflow-x-auto pb-0.5 md:order-2 md:w-auto md:pb-0">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-0 px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                  isActive
                    ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                    : "bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                }`}
              >
                <span>{item.label}</span>
                {item.count !== null && item.count !== undefined && (
                  <span
                    className={`font-mono-num text-[0.7rem] opacity-80 ${
                      isActive ? "text-[var(--brand-on-primary)]" : "text-[var(--text-muted)]"
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Clean Appearance & Language Controls */}
        <div className="order-2 flex items-center gap-1.5 md:order-3">
          {/* Theme Switcher Dots */}
          <div
            role="group"
            aria-label="Theme"
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 py-1"
          >
            {THEMES.map((item) => {
              const active = theme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTheme(item.id)}
                  aria-pressed={active}
                  title={`Theme: ${item.label}`}
                  className={`flex h-5 cursor-pointer items-center gap-1 rounded-full border-0 px-1.5 text-[0.7rem] font-semibold transition-colors ${
                    active
                      ? "bg-[var(--bg-subtle)] text-[var(--text-primary)] ring-1 ring-[var(--brand-primary)]"
                      : "bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full border border-[var(--border-strong)]"
                    style={{ backgroundColor: item.swatch }}
                  />
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Font Style Switcher */}
          <select
            aria-label="Font style"
            value={fontStyle}
            onChange={(e) => onSelectFont(e.target.value)}
            className="h-7 cursor-pointer rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 text-xs font-semibold text-[var(--text-primary)]"
          >
            {FONT_STYLES.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>

          {/* Language Toggle */}
          <button
            type="button"
            onClick={onToggleLang}
            aria-pressed={lang === "hi"}
            className="h-7 cursor-pointer rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
          >
            {lang === "hi" ? "EN" : "हिंदी"}
          </button>
        </div>
      </div>
    </header>
  );
}
