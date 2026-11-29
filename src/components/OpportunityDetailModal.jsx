import { useEffect } from "react";
import { SPECIAL_CATEGORIES } from "../data/pathbridgeData";
import { formatDateReadable, getDaysUntil } from "../utils/matcher";

const SPECIAL_CAT_MAP = Object.fromEntries(SPECIAL_CATEGORIES.map((c) => [c.id, c]));

export default function OpportunityDetailModal({
  opp,
  evalResult,
  cardState,
  lang,
  onClose,
  onToggleDoc,
  onApplyOneClick,
  onAdvanceReview,
  onBookMentor,
  t
}) {
  useEffect(() => {
    if (!opp) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [opp, onClose]);

  if (!opp || !evalResult) return null;

  const daysLeft = getDaysUntil(opp.deadline);
  const categoryText = lang === "hi" ? opp.categoryHi : opp.category;
  const readyDocsCount = cardState.checkedDocs.length;
  const totalDocsCount = opp.documents.length;

  const isSavedDone = cardState.status === "Applied" || cardState.status === "Under Review";
  const isAppliedActive = cardState.status === "Applied";
  const isAppliedDone = cardState.status === "Under Review";
  const isReviewActive = cardState.status === "Under Review";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detailModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 p-3 sm:p-5"
    >
      <div className="max-h-[90vh] w-full max-w-[760px] overflow-y-auto rounded-2xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 shadow-xl high-contrast:shadow-none">
        {/* Header */}
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--brand-primary)]">
                {categoryText}
              </span>
              <span className="rounded-md border border-[var(--warning)] bg-[var(--bg-warn-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--warning)]">
                ⏳ {daysLeft} {t("daysLeft")} ({formatDateReadable(opp.deadline, lang)})
              </span>
              <span className="rounded-md bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--success)]">
                {evalResult.score}% {t("matchScoreLabel")}
              </span>
            </div>
            <h3 id="detailModalTitle" className="m-0 text-lg font-extrabold text-[var(--text-primary)] sm:text-xl">
              {opp.title[lang]}
            </h3>
            <p className="mt-1 mb-0 text-xs font-semibold text-[var(--text-secondary)] sm:text-sm">
              {opp.organization[lang]} • {opp.award[lang]}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-md border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-subtle)] text-lg font-bold text-[var(--text-primary)]"
          >
            ×
          </button>
        </div>

        <p className="mb-3 text-sm text-[var(--text-primary)]">{opp.summary[lang]}</p>

        {/* Special Category Badges */}
        {(opp.requiredCategories?.length > 0 || opp.preferredCategories?.length > 0) && (
          <div className="mb-4 flex flex-wrap gap-1.5">
            {(opp.requiredCategories || []).map((catId) => {
              const meta = SPECIAL_CAT_MAP[catId];
              if (!meta) return null;
              return (
                <span
                  key={`m-req-${catId}`}
                  className="inline-block rounded-full border border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--brand-primary)]"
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
                  key={`m-pref-${catId}`}
                  className="inline-block rounded-full border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text-secondary)]"
                >
                  {meta.icon} {t("priorityTagPrefix")} {lang === "hi" ? meta.hi : meta.en}
                </span>
              );
            })}
          </div>
        )}

        {/* Why You Qualify + Document Readiness */}
        <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-3.5">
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

          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-3.5">
            <h4 className="m-0 mb-2 flex items-center justify-between gap-2 text-sm font-extrabold text-[var(--text-primary)]">
              <span>{t("docsTitle")}</span>
              <span className="text-xs font-bold text-[var(--brand-primary)]">
                {readyDocsCount}/{totalDocsCount}
              </span>
            </h4>
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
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

        {/* Status Tracker */}
        <div className="mb-4 border-t border-dashed border-[var(--border-color)] pt-3">
          <span className="mb-2 block text-xs font-extrabold uppercase tracking-wide text-[var(--text-secondary)]">
            {t("trackerTitle")}
          </span>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <div
              className={`rounded-md border-[1.5px] px-2.5 py-1.5 text-center text-xs font-bold ${
                isSavedDone
                  ? "border-[var(--success)] bg-[var(--bg-success-soft)] text-[var(--success)]"
                  : "border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] text-[var(--brand-primary)]"
              }`}
            >
              {t("statusSaved")}
            </div>
            <div
              className={`rounded-md border-[1.5px] px-2.5 py-1.5 text-center text-xs font-bold ${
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
              className={`rounded-md border-[1.5px] px-2.5 py-1.5 text-center text-xs font-bold ${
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
        <div className="flex flex-wrap items-center gap-2">
          {cardState.status === "Saved" && (
            <button
              type="button"
              onClick={() => onApplyOneClick(opp.id)}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-md border-[1.5px] border-transparent bg-[var(--brand-primary)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--brand-primary-hover)] high-contrast:font-extrabold high-contrast:text-black sm:text-sm"
            >
              {t("btnApply")}
            </button>
          )}

          {cardState.status === "Applied" && (
            <>
              <button
                type="button"
                disabled
                className="inline-flex min-h-10 items-center justify-center rounded-md bg-[var(--success)] px-4 py-2 text-xs font-bold text-white high-contrast:text-black sm:text-sm"
              >
                {t("btnAppliedDone")}
              </button>
              <button
                type="button"
                onClick={() => onAdvanceReview(opp.id)}
                className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-md border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] sm:text-sm"
              >
                {t("btnAdvanceReview")}
              </button>
            </>
          )}

          {cardState.status === "Under Review" && (
            <button
              type="button"
              disabled
              className="inline-flex min-h-10 items-center justify-center rounded-md bg-[var(--success)] px-4 py-2 text-xs font-bold text-white high-contrast:text-black sm:text-sm"
            >
              {t("btnUnderReviewDone")} ✓
            </button>
          )}

          <button
            type="button"
            onClick={(e) => onBookMentor(opp.id, e.currentTarget)}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-md border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] sm:text-sm"
          >
            <span aria-hidden="true">📅</span>
            <span>{t("btnMentor")}</span>
          </button>

          {cardState.mentorSlot && (
            <span className="inline-block rounded-md border border-[var(--success)] bg-[var(--bg-success-soft)] px-3 py-2 text-xs font-bold text-[var(--success)]">
              {t("mentorBookedLabel")} {cardState.mentorSlot}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
