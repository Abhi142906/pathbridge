import { SPECIAL_CATEGORIES } from "../data/pathbridgeData";
import { formatDateReadable, getDaysUntil } from "../utils/matcher";

const SPECIAL_CAT_MAP = Object.fromEntries(SPECIAL_CATEGORIES.map((c) => [c.id, c]));

/**
 * Minimalist Opportunity Card — clean typography, subtle hairline border, zero noise.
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
  const readyDocsCount = cardState.checkedDocs.length;
  const totalDocsCount = opp.documents.length;

  const specialTagId = opp.requiredCategories?.[0] || opp.preferredCategories?.[0] || null;
  const specialMeta = specialTagId ? SPECIAL_CAT_MAP[specialTagId] : null;
  const isReserved = Boolean(opp.requiredCategories?.length);

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--border-strong)]">
      <div>
        {/* Minimal Meta Row */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 font-semibold text-[var(--text-primary)]">
              {categoryText}
            </span>
            <span className="font-mono-num text-[0.72rem] text-[var(--text-muted)]">
              {daysLeft}d · {formatDateReadable(opp.deadline, lang)}
            </span>
          </div>

          <span
            className={`font-mono-num text-sm font-bold ${
              evalResult.score >= 70 ? "text-[var(--success)]" : "text-[var(--brand-primary)]"
            }`}
          >
            {evalResult.score}%
          </span>
        </div>

        {/* Title, Org, Award */}
        <h3 className="font-display m-0 mb-1.5 text-base font-bold leading-snug text-[var(--text-primary)]">
          {opp.title[lang]}
        </h3>
        <p className="m-0 mb-2 text-xs text-[var(--text-secondary)]">
          {opp.organization[lang]}
        </p>
        <p className="m-0 mb-3 text-xs font-semibold text-[var(--brand-primary)]">
          {opp.award[lang]}
        </p>

        {specialMeta && (
          <div className="mb-3">
            <span
              className={`inline-block rounded-full px-2.5 py-0.5 text-[0.7rem] font-semibold ${
                isReserved
                  ? "bg-[var(--bg-accent-soft)] text-[var(--brand-primary)]"
                  : "bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
              }`}
            >
              {isReserved ? t("reservedTagPrefix") : t("priorityTagPrefix")}{" "}
              {lang === "hi" ? specialMeta.hi : specialMeta.en}
            </span>
          </div>
        )}
      </div>

      {/* Minimal Footer */}
      <div className="mt-2 border-t border-[var(--border-color)] pt-3">
        <div className="mb-3 flex items-center justify-between text-[0.75rem] text-[var(--text-muted)]">
          <span className="font-mono-num">
            {readyDocsCount}/{totalDocsCount} {t("docsShortLabel")} · ▶ {opp.videoGuide?.duration || "2:15"}
          </span>
          <span className={cardState.status !== "Saved" ? "font-semibold text-[var(--success)]" : ""}>
            {cardState.status}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onInspect(opp.id)}
            className="inline-flex min-h-8 flex-1 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-transparent px-3 py-1 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
          >
            {t("btnInspect")}
          </button>

          {cardState.status === "Saved" ? (
            <button
              type="button"
              onClick={() => onApplyOneClick(opp.id)}
              className="inline-flex min-h-8 flex-1 cursor-pointer items-center justify-center rounded-full border-0 bg-[var(--brand-primary)] px-3 py-1 text-xs font-semibold text-[var(--brand-on-primary)] transition-opacity hover:opacity-90"
            >
              {t("btnQuickApply")}
            </button>
          ) : (
            <span className="inline-flex min-h-8 flex-1 items-center justify-center rounded-full bg-[var(--bg-success-soft)] px-3 py-1 text-xs font-semibold text-[var(--success)]">
              ✓ {cardState.status}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
