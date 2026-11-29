import { SPECIAL_CATEGORIES } from "../data/pathbridgeData";
import { formatDateReadable, getDaysUntil } from "../utils/matcher";

const CATEGORY_BADGE_STYLES = {
  Scholarship:
    "bg-[#e0f2fe] text-[#075985] border-[#bae6fd] high-contrast:bg-black high-contrast:text-[#ffeb3b] high-contrast:border-[#ffeb3b]",
  Internship:
    "bg-[#ede9fe] text-[#5b21b6] border-[#ddd6fe] high-contrast:bg-black high-contrast:text-[#ffeb3b] high-contrast:border-[#ffeb3b]",
  Fellowship:
    "bg-[#dcfce7] text-[#166534] border-[#bbf7d0] high-contrast:bg-black high-contrast:text-[#ffeb3b] high-contrast:border-[#ffeb3b]",
  Grant:
    "bg-[#fef3c7] text-[#92400e] border-[#fde68a] high-contrast:bg-black high-contrast:text-[#ffeb3b] high-contrast:border-[#ffeb3b]"
};

const SPECIAL_CAT_MAP = Object.fromEntries(SPECIAL_CATEGORIES.map((c) => [c.id, c]));

/**
 * Lite, scannable Opportunity Card.
 * Keeps visible text minimal and opens OpportunityDetailModal for full breakdown & checklist.
 */
export default function OpportunityCard({
  opp,
  evalResult,
  cardState,
  lang,
  onInspect,
  onApplyOneClick,
  t
}) {
  const daysLeft = getDaysUntil(opp.deadline);
  const categoryText = lang === "hi" ? opp.categoryHi : opp.category;
  const badgeStyle = CATEGORY_BADGE_STYLES[opp.category] || CATEGORY_BADGE_STYLES.Scholarship;

  const readyDocsCount = cardState.checkedDocs.length;
  const totalDocsCount = opp.documents.length;

  const statusLabel =
    cardState.status === "Under Review"
      ? t("statusUnderReview")
      : cardState.status === "Applied"
        ? t("statusApplied")
        : t("statusSaved");

  return (
    <article
      className={`flex flex-col justify-between rounded-2xl border-[1.5px] border-[var(--border-color)] bg-[var(--bg-surface)] p-4 shadow-sm transition-colors hover:border-[var(--brand-primary)] high-contrast:shadow-none ${
        evalResult.score >= 75 ? "border-l-[5px] border-l-[var(--success)]" : ""
      }`}
    >
      <div>
        {/* Top badges + Match Score */}
        <div className="mb-2.5 flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold high-contrast:border-2 ${badgeStyle}`}
            >
              {categoryText}
            </span>
            <span className="inline-block rounded-md border border-[var(--warning)] bg-[var(--bg-warn-soft)] px-2 py-0.5 text-[0.72rem] font-bold text-[var(--warning)]">
              ⏳ {daysLeft} {t("daysLeft")} • {formatDateReadable(opp.deadline, lang)}
            </span>
          </div>

          <div className="shrink-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-2.5 py-1 text-center">
            <div
              className={`text-lg font-black leading-tight ${
                evalResult.score >= 70 ? "text-[var(--success)]" : "text-[var(--brand-primary)]"
              }`}
            >
              {evalResult.score}%
            </div>
            <div className="text-[0.65rem] font-bold uppercase tracking-wide text-[var(--text-secondary)]">
              {t("matchScoreLabel")}
            </div>
          </div>
        </div>

        {/* Title & Award */}
        <h3 className="m-0 mb-1 text-base font-extrabold leading-snug text-[var(--text-primary)]">
          {opp.title[lang]}
        </h3>
        <p className="m-0 mb-2.5 text-xs font-semibold text-[var(--text-secondary)]">
          {opp.organization[lang]}
        </p>
        <p className="m-0 mb-3 text-xs font-bold text-[var(--brand-primary)]">
          {opp.award[lang]}
        </p>

        {/* Special Eligibility Pill (only first relevant badge to avoid clutter) */}
        {(opp.requiredCategories?.length > 0 || opp.preferredCategories?.length > 0) && (
          <div className="mb-3 flex flex-wrap gap-1.5">
            {(opp.requiredCategories || []).map((catId) => {
              const meta = SPECIAL_CAT_MAP[catId];
              if (!meta) return null;
              return (
                <span
                  key={`req-${catId}`}
                  className="inline-block rounded-full border border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] px-2 py-0.5 text-[0.72rem] font-bold text-[var(--brand-primary)] high-contrast:border-[#ffeb3b] high-contrast:bg-black high-contrast:text-[#ffeb3b]"
                >
                  {meta.icon} {t("reservedTagPrefix")} {lang === "hi" ? meta.hi : meta.en}
                </span>
              );
            })}
            {(opp.preferredCategories || []).slice(0, 1).map((catId) => {
              const meta = SPECIAL_CAT_MAP[catId];
              if (!meta) return null;
              return (
                <span
                  key={`pref-${catId}`}
                  className="inline-block rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[0.72rem] font-semibold text-[var(--text-secondary)]"
                >
                  {meta.icon} {t("priorityTagPrefix")} {lang === "hi" ? meta.hi : meta.en}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Compact Footer: Readiness + Actions */}
      <div className="border-t border-dashed border-[var(--border-color)] pt-3">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[var(--text-secondary)]">
          <span>
            📄 {readyDocsCount}/{totalDocsCount} {t("docsShortLabel")}
          </span>
          <span
            className={`font-bold ${
              cardState.status === "Under Review" || cardState.status === "Applied"
                ? "text-[var(--success)]"
                : "text-[var(--text-muted)]"
            }`}
          >
            {statusLabel}
            {cardState.mentorSlot ? " • 📅" : ""}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onInspect(opp.id)}
            className="inline-flex min-h-9 flex-1 cursor-pointer items-center justify-center rounded-md border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
          >
            {t("btnInspect")}
          </button>

          {cardState.status === "Saved" ? (
            <button
              type="button"
              onClick={() => onApplyOneClick(opp.id)}
              className="inline-flex min-h-9 flex-1 cursor-pointer items-center justify-center rounded-md border-[1.5px] border-transparent bg-[var(--brand-primary)] px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[var(--brand-primary-hover)] high-contrast:font-extrabold high-contrast:text-black"
            >
              {t("btnQuickApply")}
            </button>
          ) : (
            <span className="inline-flex min-h-9 flex-1 items-center justify-center rounded-md border border-[var(--success)] bg-[var(--bg-success-soft)] px-3 py-1.5 text-xs font-bold text-[var(--success)]">
              ✓ {cardState.status}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
