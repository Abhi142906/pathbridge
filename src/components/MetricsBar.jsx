export default function MetricsBar({
  eligibleCount,
  totalOpportunities,
  profileSaved,
  studentName,
  appliedOrReviewCount,
  underReviewCount,
  selectedCount = 0,
  docsReadyCount = 0,
  lang,
  t
}) {
  return (
    <section
      aria-label="Impact Metrics"
      className="grid grid-cols-1 divide-y divide-[var(--border-color)] rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] sm:grid-cols-3 sm:divide-x sm:divide-y-0"
    >
      <div className="px-6 py-5">
        <span className="block text-[0.72rem] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          {t("metricMatchesLabel")}
        </span>
        <div className="font-mono-num mt-1.5 text-2xl font-bold text-[var(--text-primary)]">
          {eligibleCount} <span className="text-base font-medium text-[var(--text-muted)]">/ {totalOpportunities}</span>
        </div>
        <span className="mt-1 block text-xs text-[var(--text-secondary)]">
          {t("metricMatchesSub")}
        </span>
      </div>

      <div className="px-6 py-5">
        <span className="block text-[0.72rem] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          {t("metricProfileLabel")}
        </span>
        <div
          className={`mt-1.5 text-lg font-bold ${
            profileSaved ? "text-[var(--success)]" : "text-[var(--warning)]"
          }`}
        >
          {profileSaved ? t("metricProfileReady") : t("metricProfileDraft")}
        </div>
        <span className="mt-1 block text-xs text-[var(--text-secondary)]">
          {profileSaved
            ? `${studentName || "Student"} · ${t("metricProfileSubReady")}`
            : t("metricProfileSubDraft")}
        </span>
      </div>

      <div className="px-6 py-5">
        <span className="block text-[0.72rem] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          {t("metricAppsLabel")}
        </span>
        <div className="font-mono-num mt-1.5 text-2xl font-bold text-[var(--brand-primary)]">
          {appliedOrReviewCount}
        </div>
        <span className="mt-1 block text-xs text-[var(--text-secondary)]">
          {lang === "hi"
            ? `${docsReadyCount} दस्तावेज़ तैयार · ${underReviewCount} समीक्षाधीन · ${selectedCount} चयनित`
            : `${docsReadyCount} docs ready · ${underReviewCount} under review · ${selectedCount} selected`}
        </span>
      </div>
    </section>
  );
}
