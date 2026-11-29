import { DEMO_PERSONAS } from "../data/pathbridgeData";
import MetricsBar from "./MetricsBar";
import OpportunityCard from "./OpportunityCard";

export default function OverviewPage({
  state,
  eligibleCount,
  totalOpportunities,
  appliedOrReviewCount,
  underReviewCount,
  topMatches,
  onNavigate,
  onSelectPersona,
  onInspect,
  onApplyOneClick,
  t
}) {
  const { lang } = state;

  return (
    <div className="space-y-6">
      {/* Compact Hero */}
      <section className="rounded-2xl border-[1.5px] border-[var(--border-color)] bg-[var(--bg-surface)] p-5 shadow-sm high-contrast:shadow-none sm:p-7">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="mb-2 inline-block rounded-full border border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] px-3 py-0.5 text-xs font-bold text-[var(--brand-primary)] high-contrast:border-[#ffeb3b] high-contrast:bg-black high-contrast:text-[#ffeb3b]">
              {t("heroBadge")}
            </span>
            <h2 className="m-0 text-2xl font-black tracking-tight text-[var(--text-primary)] sm:text-3xl">
              {t("heroTitle")}
            </h2>
            <p className="mt-2 mb-0 text-sm text-[var(--text-secondary)] sm:text-base">
              {t("heroSubtitle")}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate("opportunities")}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border-[1.5px] border-transparent bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--brand-primary-hover)] high-contrast:font-extrabold high-contrast:text-black"
            >
              {t("heroBtnExplore")} ({totalOpportunities}) →
            </button>
            <button
              type="button"
              onClick={() => onNavigate("profile")}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
            >
              {t("heroBtnProfile")}
            </button>
          </div>
        </div>
      </section>

      {/* Live Impact Metrics */}
      <MetricsBar
        eligibleCount={eligibleCount}
        totalOpportunities={totalOpportunities}
        profileSaved={state.profileSaved}
        studentName={state.profile.fullName}
        appliedOrReviewCount={appliedOrReviewCount}
        underReviewCount={underReviewCount}
        lang={lang}
        t={t}
      />

      {/* Interactive 1-Click Demo Personas for Judges */}
      <section className="rounded-2xl border-[1.5px] border-[var(--border-color)] bg-[var(--bg-surface)] p-4 shadow-sm high-contrast:shadow-none sm:p-5">
        <div className="mb-3">
          <h3 className="m-0 text-base font-extrabold text-[var(--text-primary)]">
            {t("personasTitle")}
          </h3>
          <p className="mt-0.5 mb-0 text-xs text-[var(--text-secondary)] sm:text-sm">
            {t("personasSubtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {DEMO_PERSONAS.map((persona) => {
            const isCurrent = state.profile.fullName === persona.profile.fullName;
            return (
              <button
                key={persona.id}
                type="button"
                onClick={() => onSelectPersona(persona)}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border-[1.5px] p-3 text-left transition-colors ${
                  isCurrent
                    ? "border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] high-contrast:border-[#ffeb3b] high-contrast:bg-[#ffeb3b] high-contrast:text-black"
                    : "border-[var(--border-color)] bg-[var(--bg-subtle)] hover:border-[var(--brand-primary)]"
                }`}
              >
                <span className="text-2xl" aria-hidden="true">
                  {persona.icon}
                </span>
                <div className="min-w-0">
                  <div className="truncate text-xs font-extrabold sm:text-sm">
                    {persona.label[lang]}
                  </div>
                  <div className="truncate text-[0.72rem] font-medium opacity-80">
                    {persona.sub[lang]}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Top 3 Matched Opportunities Preview */}
      <section>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="m-0 text-lg font-extrabold text-[var(--text-primary)]">
            {t("topMatchesTitle")}
          </h3>
          <button
            type="button"
            onClick={() => onNavigate("opportunities")}
            className="cursor-pointer border-0 bg-transparent text-sm font-bold text-[var(--brand-primary)] hover:underline"
          >
            {t("viewAllBtn")} ({totalOpportunities}) →
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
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
