export default function MetricsBar({
  eligibleCount,
  totalOpportunities,
  profileSaved,
  studentName,
  appliedOrReviewCount,
  underReviewCount,
  lang,
  t
}) {
  return (
    <section className="mt-4 sm:mt-5" aria-label="Impact Metrics">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-1 rounded-xl border-[1.5px] border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-3.5 shadow-sm high-contrast:shadow-none">
          <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
            {t("metricMatchesLabel")}
          </span>
          <span className="text-2xl font-extrabold leading-tight text-[var(--brand-primary)]">
            {eligibleCount} / {totalOpportunities}
          </span>
          <span className="text-xs text-[var(--text-muted)] sm:text-sm">
            {t("metricMatchesSub")}
          </span>
        </div>

        <div className="flex flex-col gap-1 rounded-xl border-[1.5px] border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-3.5 shadow-sm high-contrast:shadow-none">
          <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
            {t("metricProfileLabel")}
          </span>
          <span
            className={`text-lg font-extrabold leading-tight sm:text-xl ${
              profileSaved ? "text-[var(--success)]" : "text-[var(--warning)]"
            }`}
          >
            {profileSaved ? t("metricProfileReady") : t("metricProfileDraft")}
          </span>
          <span className="text-xs text-[var(--text-muted)] sm:text-sm">
            {profileSaved
              ? `${studentName || "Student"} • ${t("metricProfileSubReady")}`
              : t("metricProfileSubDraft")}
          </span>
        </div>

        <div className="flex flex-col gap-1 rounded-xl border-[1.5px] border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-3.5 shadow-sm high-contrast:shadow-none">
          <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
            {t("metricAppsLabel")}
          </span>
          <span className="text-2xl font-extrabold leading-tight text-[var(--brand-primary)]">
            {appliedOrReviewCount}
          </span>
          <span className="text-xs text-[var(--text-muted)] sm:text-sm">
            {lang === "hi"
              ? `${underReviewCount} समीक्षाधीन • ${totalOpportunities} कुल अवसर`
              : `${underReviewCount} Under Review • ${totalOpportunities} Total`}
          </span>
        </div>
      </div>
    </section>
  );
}
