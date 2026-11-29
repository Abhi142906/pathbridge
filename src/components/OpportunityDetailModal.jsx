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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs sm:p-5"
    >
      <div className="max-h-[90vh] w-full max-w-[720px] overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-2xl high-contrast:shadow-none">
        {/* Header */}
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 font-semibold text-[var(--text-primary)]">
                {categoryText}
              </span>
              <span className="font-mono-num text-[var(--text-muted)]">
                {daysLeft} {t("daysLeft")} · {formatDateReadable(opp.deadline, lang)}
              </span>
              <span className="font-mono-num font-bold text-[var(--success)]">
                {evalResult.score}% {t("matchScoreLabel")}
              </span>
            </div>
            <h3 id="detailModalTitle" className="font-display m-0 text-xl font-bold text-[var(--text-primary)]">
              {opp.title[lang]}
            </h3>
            <p className="mt-1 mb-0 text-xs text-[var(--text-secondary)] sm:text-sm">
              {opp.organization[lang]} · <span className="font-semibold text-[var(--brand-primary)]">{opp.award[lang]}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border border-[var(--border-color)] bg-transparent text-base text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
          >
            ×
          </button>
        </div>

        <p className="mb-4 text-sm leading-relaxed text-[var(--text-secondary)]">{opp.summary[lang]}</p>

        {/* Special Category Tags */}
        {(opp.requiredCategories?.length > 0 || opp.preferredCategories?.length > 0) && (
          <div className="mb-4 flex flex-wrap gap-1.5">
            {(opp.requiredCategories || []).map((catId) => {
              const meta = SPECIAL_CAT_MAP[catId];
              if (!meta) return null;
              return (
                <span
                  key={`m-req-${catId}`}
                  className="rounded-full bg-[var(--bg-accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--brand-primary)]"
                >
                  {t("reservedTagPrefix")} {lang === "hi" ? meta.hi : meta.en}
                </span>
              );
            })}
            {(opp.preferredCategories || []).map((catId) => {
              const meta = SPECIAL_CAT_MAP[catId];
              if (!meta) return null;
              return (
                <span
                  key={`m-pref-${catId}`}
                  className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-secondary)]"
                >
                  {t("priorityTagPrefix")} {lang === "hi" ? meta.hi : meta.en}
                </span>
              );
            })}
          </div>
        )}

        {/* Why You Qualify + Document Readiness */}
        <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/60 p-4">
            <h4 className="m-0 mb-2.5 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              {t("whyQualifyTitle")}
            </h4>
            <ul className="m-0 list-disc space-y-1.5 pl-4 text-xs sm:text-sm">
              {evalResult.reasons.map((reason, idx) => (
                <li
                  key={idx}
                  className={reason.gap ? "text-[var(--text-muted)]" : "text-[var(--text-primary)]"}
                >
                  {reason.text}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/60 p-4">
            <h4 className="m-0 mb-2.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              <span>{t("docsTitle")}</span>
              <span className="font-mono-num text-[var(--brand-primary)]">
                {readyDocsCount}/{totalDocsCount}
              </span>
            </h4>
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {opp.documents.map((doc) => {
                const isChecked = cardState.checkedDocs.includes(doc.id);
                const label = lang === "hi" ? doc.hi : doc.en;
                return (
                  <li key={doc.id}>
                    <label className="flex cursor-pointer items-center gap-2 text-xs sm:text-sm">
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
        <div className="mb-5 border-t border-[var(--border-color)] pt-4">
          <span className="mb-2 block text-[0.7rem] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            {t("trackerTitle")}
          </span>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <div
              className={`rounded-lg border px-3 py-1.5 text-center text-xs font-semibold ${
                isSavedDone
                  ? "border-[var(--success)] bg-[var(--bg-success-soft)] text-[var(--success)]"
                  : "border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] text-[var(--brand-primary)]"
              }`}
            >
              {t("statusSaved")}
            </div>
            <div
              className={`rounded-lg border px-3 py-1.5 text-center text-xs font-semibold ${
                isAppliedDone
                  ? "border-[var(--success)] bg-[var(--bg-success-soft)] text-[var(--success)]"
                  : isAppliedActive
                    ? "border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] text-[var(--brand-primary)]"
                    : "border-[var(--border-color)] bg-transparent text-[var(--text-muted)]"
              }`}
            >
              {t("statusApplied")}
            </div>
            <div
              className={`rounded-lg border px-3 py-1.5 text-center text-xs font-semibold ${
                isReviewActive
                  ? "border-[var(--success)] bg-[var(--bg-success-soft)] text-[var(--success)]"
                  : "border-[var(--border-color)] bg-transparent text-[var(--text-muted)]"
              }`}
            >
              {t("statusUnderReview")}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          {cardState.status === "Saved" && (
            <button
              type="button"
              onClick={() => onApplyOneClick(opp.id)}
              className="inline-flex min-h-9 cursor-pointer items-center justify-center rounded-full border-0 bg-[var(--brand-primary)] px-5 py-2 text-xs font-semibold text-[var(--brand-on-primary)] transition-opacity hover:opacity-90 sm:text-sm"
            >
              {t("btnApply")}
            </button>
          )}

          {cardState.status === "Applied" && (
            <>
              <span className="inline-flex min-h-9 items-center justify-center rounded-full bg-[var(--bg-success-soft)] px-4 py-2 text-xs font-semibold text-[var(--success)] sm:text-sm">
                {t("btnAppliedDone")}
              </span>
              <button
                type="button"
                onClick={() => onAdvanceReview(opp.id)}
                className="inline-flex min-h-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-transparent px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] sm:text-sm"
              >
                {t("btnAdvanceReview")}
              </button>
            </>
          )}

          {cardState.status === "Under Review" && (
            <span className="inline-flex min-h-9 items-center justify-center rounded-full bg-[var(--bg-success-soft)] px-4 py-2 text-xs font-semibold text-[var(--success)] sm:text-sm">
              {t("btnUnderReviewDone")} ✓
            </span>
          )}

          <button
            type="button"
            onClick={(e) => onBookMentor(opp.id, e.currentTarget)}
            className="inline-flex min-h-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-transparent px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] sm:text-sm"
          >
            {t("btnMentor")}
          </button>

          {cardState.mentorSlot && (
            <span className="text-xs font-semibold text-[var(--success)]">
              {t("mentorBookedLabel")} {cardState.mentorSlot}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
