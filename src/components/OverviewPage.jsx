import { DEMO_PERSONAS } from "../data/pathbridgeData";
import MetricsBar from "./MetricsBar";
import OpportunityCard from "./OpportunityCard";

export default function OverviewPage({
  state,
  eligibleCount,
  totalOpportunities,
  appliedOrReviewCount,
  underReviewCount,
  docsReadyCount,
  selectedCount,
  topMatches,
  onNavigate,
  onSelectPersona,
  onInspect,
  onApplyOneClick,
  t
}) {
  const { lang } = state;

  return (
    <div className="space-y-10">
      {/* Editorial Minimal Hero */}
      <section className="pt-4 pb-2">
        <div className="max-w-2xl">
          <h2 className="font-display m-0 text-3xl font-bold leading-tight text-[var(--text-primary)] sm:text-4xl">
            {t("heroTitle")}
          </h2>
          <p className="mt-3 mb-6 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {t("heroSubtitle")}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate("opportunities")}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full border-0 bg-[var(--brand-primary)] px-6 py-2 text-sm font-semibold text-[var(--brand-on-primary)] transition-opacity hover:opacity-90"
            >
              {t("heroBtnExplore")} ({totalOpportunities}) →
            </button>
            <button
              type="button"
              onClick={() => onNavigate("profile")}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
            >
              {t("heroBtnProfile")}
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[var(--text-muted)]">
            <span>✓ {t("impactStrip1")}</span>
            <span>✓ {t("impactStrip2")}</span>
            <span>✓ {t("impactStrip3")}</span>
          </div>
        </div>
      </section>

      {/* Clean Divided Metrics Strip */}
      <MetricsBar
        eligibleCount={eligibleCount}
        totalOpportunities={totalOpportunities}
        profileSaved={state.profileSaved}
        studentName={state.profile.fullName}
        appliedOrReviewCount={appliedOrReviewCount}
        underReviewCount={underReviewCount}
        docsReadyCount={docsReadyCount}
        selectedCount={selectedCount}
        lang={lang}
        t={t}
      />

      {/* Minimal Demo Persona Switcher */}
      <section>
        <div className="mb-3 flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
          <h3 className="m-0 text-sm font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            {t("personasTitle")}
          </h3>
          <span className="text-xs text-[var(--text-muted)]">{t("personasSubtitle")}</span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {DEMO_PERSONAS.map((persona) => {
            const isCurrent = state.profile.fullName === persona.profile.fullName;
            return (
              <button
                key={persona.id}
                type="button"
                onClick={() => onSelectPersona(persona)}
                className={`cursor-pointer rounded-xl border p-3.5 text-left transition-colors ${
                  isCurrent
                    ? "border-[var(--brand-primary)] bg-[var(--bg-accent-soft)]"
                    : "border-[var(--border-color)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="text-xs font-bold text-[var(--text-primary)] sm:text-sm">
                  {persona.label[lang]}
                </div>
                <div className="mt-0.5 text-[0.75rem] text-[var(--text-muted)]">
                  {persona.sub[lang]}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Top 3 Matches */}
      <section>
        <div className="mb-4 flex items-baseline justify-between gap-2">
          <h3 className="font-display m-0 text-xl font-bold text-[var(--text-primary)]">
            {t("topMatchesTitle")}
          </h3>
          <button
            type="button"
            onClick={() => onNavigate("opportunities")}
            className="cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-[var(--brand-primary)] hover:underline sm:text-sm"
          >
            {t("viewAllBtn")} ({totalOpportunities}) →
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {topMatches.map(({ opp, evalResult }) => (
            <OpportunityCard
              key={opp.id}
              opp={opp}
              evalResult={evalResult}
              cardState={
                state.oppState[opp.id] || { status: "Saved", checkedDocs: [], mentorSlot: null }
              }
              lang={lang}
              onInspect={onInspect}
              onApplyOneClick={onApplyOneClick}
              t={t}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
