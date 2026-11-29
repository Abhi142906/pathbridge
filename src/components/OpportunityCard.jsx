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

export default function OpportunityCard({
  opp,
  evalResult,
  cardState,
  lang,
  onToggleDoc,
  onApplyOneClick,
  onAdvanceReview,
  onBookMentor,
  t
}) {
  const daysLeft = getDaysUntil(opp.deadline);
  const categoryText = lang === "hi" ? opp.categoryHi : opp.category;
  const badgeStyle = CATEGORY_BADGE_STYLES[opp.category] || CATEGORY_BADGE_STYLES.Scholarship;

  const readyDocsCount = cardState.checkedDocs.length;
  const totalDocsCount = opp.documents.length;

  const isSavedDone = cardState.status === "Applied" || cardState.status === "Under Review";
  const isAppliedActive = cardState.status === "Applied";
  const isAppliedDone = cardState.status === "Under Review";
  const isReviewActive = cardState.status === "Under Review";

  return (
    <article
      className={`rounded-2xl border-[1.5px] border-[var(--border-color)] bg-[var(--bg-surface)] p-4 shadow-sm high-contrast:shadow-none sm:p-5 ${
        evalResult.score >= 75 ? "border-l-[5px] border-l-[var(--success)]" : ""
      }`}
    >
      {/* Header Row */}
      <div className="mb-2.5 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <span
              className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold high-contrast:border-2 ${badgeStyle}`}
            >
              {categoryText}
            </span>
            <span className="inline-block rounded-md border border-[var(--warning)] bg-[var(--bg-warn-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--warning)]">
              ⏳ {daysLeft} {t("daysLeft")} ({t("deadlineLabel")} {formatDateReadable(opp.deadline, lang)})
            </span>
            {(opp.requiredCategories || []).map((catId) => {
              const meta = SPECIAL_CAT_MAP[catId];
              if (!meta) return null;
              return (
                <span
                  key={`req-${catId}`}
                  className="inline-block rounded-full border border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--brand-primary)] high-contrast:border-[#ffeb3b] high-contrast:bg-black high-contrast:text-[#ffeb3b]"
                >
                  {meta.icon} {t("reservedTagPrefix")} {lang === "hi" ? meta.hi : meta.en}
                </span>
              );
            })}
            {(opp.preferredCategories || []).map((catId) => {
              const meta = SPECIAL_CAT_MAP[catId];
              if (!meta) return null;
              return (
                <span
                  key={`pref-${catId}`}
                  className="inline-block rounded-full border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text-secondary)]"
                >
                  {meta.icon} {t("priorityTagPrefix")} {lang === "hi" ? meta.hi : meta.en}
                </span>
              );
            })}
          </div>

          <h3 className="m-0 mb-1 text-base font-extrabold leading-snug text-[var(--text-primary)] sm:text-lg">
            {opp.title[lang]}
          </h3>
          <p className="m-0 text-xs font-semibold text-[var(--text-secondary)] sm:text-sm">
            {opp.organization[lang]} • {opp.award[lang]}
          </p>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-2 rounded-xl border-[1.5px] border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2 text-center sm:min-w-[112px] sm:flex-col sm:justify-center sm:gap-0">
          <div
            className={`text-xl font-black leading-tight sm:text-2xl ${
              evalResult.score >= 70 ? "text-[var(--success)]" : "text-[var(--brand-primary)]"
            }`}
          >
            {evalResult.score}%
          </div>
          <div className="text-[0.72rem] font-bold uppercase tracking-wide text-[var(--text-secondary)]">
            {t("matchScoreLabel")}
          </div>
        </div>
      </div>

      {/* Summary */}
      <p className="mt-2 mb-3.5 text-sm text-[var(--text-primary)] sm:text-[0.94rem]">
        {opp.summary[lang]}
      </p>

      {/* Two-Column Breakdown & Document Checklist */}
      <div className="mb-3.5 grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-3">
          <h4 className="m-0 mb-2 text-sm font-extrabold text-[var(--text-primary)]">
            {t("whyQualifyTitle")}
          </h4>
          <ul className="m-0 list-disc space-y-1.5 pl-4 text-xs sm:text-[0.86rem]">
            {evalResult.reasons.map((reason, idx) => (
              <li
                key={idx}
                className={reason.gap ? "text-[var(--text-secondary)]" : "text-[var(--text-primary)]"}
              >
                {reason.text}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-3">
          <h4 className="m-0 mb-2 flex items-center justify-between gap-2 text-sm font-extrabold text-[var(--text-primary)]">
            <span>{t("docsTitle")}</span>
            <span className="text-xs font-bold text-[var(--brand-primary)]">
              {readyDocsCount}/{totalDocsCount}
            </span>
          </h4>
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
            {opp.documents.map((doc) => {
              const isChecked = cardState.checkedDocs.includes(doc.id);
              const label = lang === "hi" ? doc.hi : doc.en;
              return (
                <li key={doc.id}>
                  <label className="flex cursor-pointer items-center gap-2 text-xs sm:text-[0.86rem]">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={(e) => onToggleDoc(opp.id, doc.id, e.target.checked)}
                      className="h-4 w-4 shrink-0 cursor-pointer accent-[var(--brand-primary)]"
                    />
                    <span
                      className={
                        isChecked
                          ? "text-[var(--text-muted)] line-through"
                          : "text-[var(--text-primary)]"
                      }
                    >
                      {label}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Application Status Tracker */}
      <div className="mb-3 border-t border-dashed border-[var(--border-color)] pt-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase tracking-wide text-[var(--text-secondary)]">
            {t("trackerTitle")}
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" role="list" aria-label="Application status">
          <div
            role="listitem"
            className={`rounded-md border-[1.5px] px-2.5 py-1.5 text-center text-xs font-bold high-contrast:border-2 ${
              isSavedDone
                ? "border-[var(--success)] bg-[var(--bg-success-soft)] text-[var(--success)]"
                : "border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] text-[var(--brand-primary)]"
            }`}
          >
            {t("statusSaved")}
          </div>

          <div
            role="listitem"
            className={`rounded-md border-[1.5px] px-2.5 py-1.5 text-center text-xs font-bold high-contrast:border-2 ${
              isAppliedDone
                ? "border-[var(--success)] bg-[var(--bg-success-soft)] text-[var(--success)]"
                : isAppliedActive
                  ? "border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] text-[var(--brand-primary)]"
                  : "border-[var(--border-color)] bg-[var(--bg-page)] text-[var(--text-muted)]"
            }`}
          >
            {t("statusApplied")}
          </div>

          <div
            role="listitem"
            className={`rounded-md border-[1.5px] px-2.5 py-1.5 text-center text-xs font-bold high-contrast:border-2 ${
              isReviewActive
                ? "border-[var(--success)] bg-[var(--bg-success-soft)] text-[var(--success)]"
                : "border-[var(--border-color)] bg-[var(--bg-page)] text-[var(--text-muted)]"
            }`}
          >
            {t("statusUnderReview")}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        {cardState.status === "Saved" && (
          <button
            type="button"
            onClick={() => onApplyOneClick(opp.id)}
            className="inline-flex min-h-9 cursor-pointer items-center justify-center rounded-md border-[1.5px] border-transparent bg-[var(--brand-primary)] px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[var(--brand-primary-hover)] high-contrast:font-extrabold high-contrast:text-black sm:text-sm"
          >
            {t("btnApply")}
          </button>
        )}

        {cardState.status === "Applied" && (
          <>
            <button
              type="button"
              disabled
              className="inline-flex min-h-9 items-center justify-center rounded-md border-[1.5px] border-transparent bg-[var(--success)] px-3.5 py-1.5 text-xs font-bold text-white high-contrast:border-white high-contrast:text-black sm:text-sm"
            >
              {t("btnAppliedDone")}
            </button>
            <button
              type="button"
              onClick={() => onAdvanceReview(opp.id)}
              className="inline-flex min-h-9 cursor-pointer items-center justify-center rounded-md border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-bold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] sm:text-sm"
            >
              {t("btnAdvanceReview")}
            </button>
          </>
        )}

        {cardState.status === "Under Review" && (
          <button
            type="button"
            disabled
            className="inline-flex min-h-9 items-center justify-center rounded-md border-[1.5px] border-transparent bg-[var(--success)] px-3.5 py-1.5 text-xs font-bold text-white high-contrast:border-white high-contrast:text-black sm:text-sm"
          >
            {t("btnUnderReviewDone")} ✓
          </button>
        )}

        <button
          type="button"
          onClick={(e) => onBookMentor(opp.id, e.currentTarget)}
          className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-md border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-bold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] sm:text-sm"
        >
          <span aria-hidden="true">📅</span>
          <span>{t("btnMentor")}</span>
        </button>

        {cardState.mentorSlot && (
          <span className="inline-block rounded-md border border-[var(--success)] bg-[var(--bg-success-soft)] px-2.5 py-1.5 text-xs font-bold text-[var(--success)]">
            {t("mentorBookedLabel")} {cardState.mentorSlot}
          </span>
        )}
      </div>
    </article>
  );
}
