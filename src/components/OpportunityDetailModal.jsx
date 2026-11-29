import { useEffect, useMemo, useState } from "react";
import {
  AVAILABLE_SKILLS,
  getVideoGuide,
  PIPELINE_STAGES,
  SPECIAL_CATEGORIES
} from "../data/pathbridgeData";
import { evaluateOpportunity, formatDateReadable, formatINR, getDaysUntil } from "../utils/matcher";

const SPECIAL_CAT_MAP = Object.fromEntries(SPECIAL_CATEGORIES.map((c) => [c.id, c]));
const INCOME_PRESETS = [150000, 300000, 500000, 800000, 1000000];

function extractYoutubeId(rawInput) {
  const val = String(rawInput || "").trim();
  if (!val) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(val)) return val;
  try {
    const u = new URL(val);
    if (u.hostname.includes("youtu.be")) {
      const id = u.pathname.replace("/", "");
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    const v = u.searchParams.get("v");
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
    const parts = u.pathname.split("/").filter(Boolean);
    const embedIdx = parts.indexOf("embed");
    if (embedIdx >= 0 && parts[embedIdx + 1]) return parts[embedIdx + 1];
  } catch {
    return null;
  }
  return null;
}

export default function OpportunityDetailModal({
  opp,
  profile,
  evalResult,
  cardState,
  lang,
  onClose,
  onToggleDoc,
  onApplyOneClick,
  onUpdateStatus,
  onApplySimulatedProfile,
  onBookMentor,
  onAskAI,
  t
}) {
  const [activeTab, setActiveTab] = useState("eligibility");
  const [simProfile, setSimProfile] = useState(null);
  const [videoStepIdx, setVideoStepIdx] = useState(0);
  const [customYtInput, setCustomYtInput] = useState("");
  const [embeddedYtId, setEmbeddedYtId] = useState(null);

  useEffect(() => {
    if (!opp || !profile) return;
    setSimProfile(structuredClone(profile));
    setActiveTab("eligibility");
    setVideoStepIdx(0);
    setCustomYtInput("");
    setEmbeddedYtId(opp.videoGuide?.youtubeId || null);

    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [opp, profile, onClose]);

  const simResult = useMemo(() => {
    if (!opp || !simProfile) return null;
    return evaluateOpportunity(opp, simProfile, lang);
  }, [opp, simProfile, lang]);

  if (!opp || !evalResult || !cardState) return null;

  const daysLeft = getDaysUntil(opp.deadline);
  const categoryText = lang === "hi" ? opp.categoryHi : opp.category;
  const readyDocsCount = cardState.checkedDocs.length;
  const totalDocsCount = opp.documents.length;
  const readinessPct = totalDocsCount > 0 ? Math.round((readyDocsCount / totalDocsCount) * 100) : 0;

  const currentStageIdx = PIPELINE_STAGES.findIndex((s) => s.id === cardState.status);
  const activeEval = simResult || evalResult;
  const simDelta = simResult ? simResult.score - evalResult.score : 0;
  const videoGuide = getVideoGuide(opp);
  const activeVideoStep = videoGuide.steps[videoStepIdx] || videoGuide.steps[0];

  const toggleSimCategory = (catId) => {
    setSimProfile((prev) => {
      const current = prev.specialCategories || [];
      const next = current.includes(catId)
        ? current.filter((c) => c !== catId)
        : [...current, catId];
      return { ...prev, specialCategories: next };
    });
  };

  const toggleSimSkill = (skillId) => {
    setSimProfile((prev) => {
      const current = prev.skills || [];
      const next = current.includes(skillId)
        ? current.filter((s) => s !== skillId)
        : [...current, skillId];
      return { ...prev, skills: next };
    });
  };

  const isSimModified = simProfile && JSON.stringify(simProfile) !== JSON.stringify(profile);

  const handleEmbedCustomVideo = (e) => {
    e.preventDefault();
    const id = extractYoutubeId(customYtInput);
    if (id) setEmbeddedYtId(id);
  };

  const tabs = [
    { id: "eligibility", label: t("tabEligibility") },
    { id: "docs", label: `${t("tabDocsPrep")} (${readyDocsCount}/${totalDocsCount})` },
    { id: "video", label: t("tabVideoApply") }
  ];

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
      <div className="max-h-[92vh] w-full max-w-[760px] overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 shadow-2xl high-contrast:shadow-none sm:p-6">
        {/* Header */}
        <div className="mb-3 flex items-start justify-between gap-4">
          <div>
            <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs">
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
              {opp.organization[lang]} ·{" "}
              <span className="font-semibold text-[var(--brand-primary)]">{opp.award[lang]}</span>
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

        <p className="mb-4 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
          {opp.summary[lang]}
        </p>

        {/* Clean 3-Tab Switcher */}
        <div
          role="tablist"
          aria-label="Opportunity sections"
          className="mb-5 flex flex-wrap gap-1.5 border-b border-[var(--border-color)] pb-3"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                    : "border-[var(--border-color)] bg-[var(--bg-page)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: ELIGIBILITY BREAKDOWN & WHAT-IF SIMULATOR */}
        {activeTab === "eligibility" && (
          <div className="space-y-4">
            {(opp.requiredCategories?.length > 0 || opp.preferredCategories?.length > 0) && (
              <div className="flex flex-wrap gap-1.5">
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

            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h4 className="m-0 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  {t("whyQualifyTitle")}
                </h4>
                <span className="font-mono-num text-xs font-bold text-[var(--brand-primary)]">
                  {activeEval.score}/100
                </span>
              </div>

              {Array.isArray(activeEval.breakdown) && (
                <div className="mb-3 grid grid-cols-1 gap-x-6 gap-y-1.5 border-b border-[var(--border-color)] pb-3 sm:grid-cols-2">
                  {activeEval.breakdown.map((b) => (
                    <div key={b.key} className="flex items-center justify-between text-xs">
                      <span className={b.matched ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]"}>
                        {b.matched ? "✓" : "○"} {b.label}
                      </span>
                      <span className="font-mono-num font-semibold text-[var(--text-secondary)]">
                        {b.earned}/{b.max}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <ul className="m-0 list-disc space-y-1.5 pl-4 text-xs">
                {activeEval.reasons.map((reason, idx) => (
                  <li
                    key={idx}
                    className={reason.gap ? "text-[var(--text-muted)]" : "text-[var(--text-primary)]"}
                  >
                    {reason.text}
                  </li>
                ))}
              </ul>
            </div>

            {/* Interactive What-If Simulator */}
            {simProfile && simResult && (
              <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="m-0 text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                      {t("whatIfTitle")}
                    </h4>
                    <p className="mt-0.5 mb-0 text-[0.75rem] text-[var(--text-muted)]">
                      {t("whatIfSubtitle")}
                    </p>
                  </div>

                  <div className="font-mono-num rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-bold">
                    <span className="text-[var(--text-muted)]">{t("whatIfCurrent")}: {evalResult.score}%</span>
                    <span className="mx-1.5 text-[var(--text-muted)]">→</span>
                    <span className={simResult.score >= 55 ? "text-[var(--success)]" : "text-[var(--brand-primary)]"}>
                      {t("whatIfSimulated")}: {simResult.score}%
                      {simDelta !== 0 && ` (${simDelta > 0 ? "+" : ""}${simDelta}%)`}
                    </span>
                  </div>
                </div>

                <div className="space-y-3 border-t border-[var(--border-color)] pt-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[0.7rem] font-semibold uppercase text-[var(--text-secondary)]">
                        {t("labelEducation")}
                      </label>
                      <select
                        value={simProfile.educationLevel}
                        onChange={(e) =>
                          setSimProfile((p) => ({ ...p, educationLevel: e.target.value }))
                        }
                        className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                      >
                        <option value="School 9-12">{t("eduSchool")}</option>
                        <option value="Diploma">{t("eduDiploma")}</option>
                        <option value="Undergraduate">{t("eduUG")}</option>
                        <option value="Postgraduate">{t("eduPG")}</option>
                      </select>
                    </div>

                    <div>
                      <span className="mb-1 block text-[0.7rem] font-semibold uppercase text-[var(--text-secondary)]">
                        {t("labelIncome")} ({formatINR(simProfile.annualIncome)})
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {INCOME_PRESETS.map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => setSimProfile((p) => ({ ...p, annualIncome: amt }))}
                            className={`font-mono-num cursor-pointer rounded-full border px-2 py-0.5 text-[0.7rem] font-semibold ${
                              Number(simProfile.annualIncome) === amt
                                ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                                : "border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                            }`}
                          >
                            ₹{amt / 100000}L
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <span className="mb-1 block text-[0.7rem] font-semibold uppercase text-[var(--text-secondary)]">
                      {t("labelSpecialCategories")}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {SPECIAL_CATEGORIES.map((cat) => {
                        const active = (simProfile.specialCategories || []).includes(cat.id);
                        return (
                          <button
                            key={`sim-${cat.id}`}
                            type="button"
                            onClick={() => toggleSimCategory(cat.id)}
                            className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[0.72rem] font-semibold ${
                              active
                                ? "border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] text-[var(--brand-primary)]"
                                : "border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                            }`}
                          >
                            {active ? "✓ " : "+ "}
                            {lang === "hi" ? cat.hi : cat.en}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="mb-1 block text-[0.7rem] font-semibold uppercase text-[var(--text-secondary)]">
                      {t("labelSkills")}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {AVAILABLE_SKILLS.map((sk) => {
                        const active = (simProfile.skills || []).includes(sk.id);
                        return (
                          <button
                            key={`sim-sk-${sk.id}`}
                            type="button"
                            onClick={() => toggleSimSkill(sk.id)}
                            className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[0.72rem] font-semibold ${
                              active
                                ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                                : "border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                            }`}
                          >
                            {active ? "✓ " : "+ "}
                            {lang === "hi" ? sk.hi : sk.en}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {isSimModified && (
                    <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setSimProfile(structuredClone(profile))}
                        className="cursor-pointer rounded-full border border-[var(--border-strong)] bg-transparent px-3 py-1 text-xs font-semibold text-[var(--text-secondary)]"
                      >
                        {t("whatIfReset")}
                      </button>
                      <button
                        type="button"
                        onClick={() => onApplySimulatedProfile(simProfile)}
                        className="cursor-pointer rounded-full border-0 bg-[var(--brand-primary)] px-4 py-1 text-xs font-semibold text-[var(--brand-on-primary)]"
                      >
                        {t("whatIfApplyBtn")}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: DOCUMENT CHECKLIST & PREP NOTES */}
        {activeTab === "docs" && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] p-4">
              <h4 className="m-0 mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                <span>{t("docsTitle")}</span>
                <span className="font-mono-num text-[var(--brand-primary)]">
                  {readyDocsCount}/{totalDocsCount} {t("docProgressLabel")} · {readinessPct}%
                </span>
              </h4>

              <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                <div
                  className="h-full rounded-full bg-[var(--success)] transition-all"
                  style={{ width: `${readinessPct}%` }}
                />
              </div>

              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {opp.documents.map((doc) => {
                  const isChecked = cardState.checkedDocs.includes(doc.id);
                  const label = lang === "hi" ? doc.hi : doc.en;
                  const docNote = doc.note ? (lang === "hi" ? doc.note.hi : doc.note.en) : "";
                  return (
                    <li key={doc.id} className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2.5">
                      <label className="flex cursor-pointer items-start gap-2.5 text-xs sm:text-sm">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => onToggleDoc(opp.id, doc.id, e.target.checked)}
                          className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[var(--brand-primary)]"
                        />
                        <div>
                          <span
                            className={`block font-semibold ${
                              isChecked
                                ? "text-[var(--text-muted)] line-through"
                                : "text-[var(--text-primary)]"
                            }`}
                          >
                            {label}
                          </span>
                          {docNote && (
                            <span className="mt-0.5 block text-[0.74rem] leading-snug text-[var(--text-muted)]">
                              {docNote}
                            </span>
                          )}
                        </div>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>

            {(opp.prepNotes?.expect || opp.prepNotes?.mistakes) && (
              <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] p-4">
                <h4 className="m-0 mb-2.5 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  {t("prepTitle")}
                </h4>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {opp.prepNotes?.expect && (
                    <div className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
                      <div className="mb-1 text-[0.72rem] font-bold text-[var(--brand-primary)]">
                        {t("prepExpectLabel")}
                      </div>
                      <p className="m-0 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {opp.prepNotes.expect[lang]}
                      </p>
                    </div>
                  )}
                  {opp.prepNotes?.mistakes && (
                    <div className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
                      <div className="mb-1 text-[0.72rem] font-bold text-[var(--warning)]">
                        {t("prepMistakesLabel")}
                      </div>
                      <p className="m-0 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {opp.prepNotes.mistakes[lang]}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: VIDEO TUTORIAL WALKTHROUGH & APPLICATION PIPELINE */}
        {activeTab === "video" && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="m-0 text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                    {t("videoTutorialTitle")}
                  </h4>
                  <p className="mt-0.5 mb-0 text-xs font-semibold text-[var(--text-primary)]">
                    {videoGuide.title?.[lang] || opp.title[lang]}
                  </p>
                </div>
                <span className="font-mono-num rounded-full bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs font-bold text-[var(--text-secondary)] ring-1 ring-[var(--border-color)]">
                  ▶ {videoGuide.duration || "2:15"}
                </span>
              </div>

              {/* Embedded YouTube Player (if user supplied a YouTube link/ID) OR Lite Interactive Step Player */}
              {embeddedYtId ? (
                <div className="mb-3 overflow-hidden rounded-xl border border-[var(--border-color)] bg-black">
                  <iframe
                    className="aspect-video w-full"
                    src={`https://www.youtube.com/embed/${embeddedYtId}`}
                    title={videoGuide.title?.[lang] || opp.title[lang]}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="mb-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-bold text-[var(--brand-primary)]">
                      {t("videoStepLabel")} {videoStepIdx + 1} / {videoGuide.steps.length}
                    </span>
                    <span className="font-mono-num text-[var(--text-muted)]">
                      {activeVideoStep?.time}
                    </span>
                  </div>
                  <p className="m-0 mb-3 text-sm font-medium leading-relaxed text-[var(--text-primary)]">
                    {activeVideoStep?.[lang] || activeVideoStep?.en}
                  </p>

                  {/* Timeline Step Chips */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex gap-1.5">
                      {videoGuide.steps.map((st, idx) => (
                        <button
                          key={st.time}
                          type="button"
                          onClick={() => setVideoStepIdx(idx)}
                          className={`font-mono-num cursor-pointer rounded-full border px-2.5 py-0.5 text-[0.72rem] font-semibold ${
                            idx === videoStepIdx
                              ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                              : "border-[var(--border-color)] bg-[var(--bg-page)] text-[var(--text-secondary)]"
                          }`}
                        >
                          {st.time}
                        </button>
                      ))}
                    </div>

                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        disabled={videoStepIdx === 0}
                        onClick={() => setVideoStepIdx((i) => Math.max(0, i - 1))}
                        className="cursor-pointer rounded-full border border-[var(--border-color)] bg-transparent px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] disabled:opacity-40"
                      >
                        {t("videoPrevStep")}
                      </button>
                      <button
                        type="button"
                        disabled={videoStepIdx >= videoGuide.steps.length - 1}
                        onClick={() =>
                          setVideoStepIdx((i) => Math.min(videoGuide.steps.length - 1, i + 1))
                        }
                        className="cursor-pointer rounded-full border-0 bg-[var(--brand-primary)] px-3 py-1 text-xs font-semibold text-[var(--brand-on-primary)] disabled:opacity-40"
                      >
                        {t("videoNextStep")}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Direct YouTube Link + Custom Demo Video Embed Input */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <a
                  href={videoGuide.youtubeSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[var(--brand-primary)] no-underline hover:underline"
                >
                  {t("videoOpenYoutube")}
                </a>

                <form onSubmit={handleEmbedCustomVideo} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={customYtInput}
                    onChange={(e) => setCustomYtInput(e.target.value)}
                    placeholder={t("videoCustomPlaceholder")}
                    className="w-48 rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-1 text-[0.72rem] text-[var(--text-primary)] sm:w-56"
                  />
                  <button
                    type="submit"
                    className="cursor-pointer rounded-full border border-[var(--border-strong)] bg-transparent px-2.5 py-1 text-[0.72rem] font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    {t("videoEmbedBtn")}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Always-Accessible 5-Stage Pipeline + Actions Footer */}
        <div className="mt-5 border-t border-[var(--border-color)] pt-4">
          <span className="mb-2 block text-[0.7rem] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            {t("trackerTitle")}
          </span>
          <div className="mb-4 grid grid-cols-2 gap-1.5 sm:grid-cols-5">
            {PIPELINE_STAGES.map((stage, idx) => {
              const isDone =
                idx < currentStageIdx ||
                (stage.id === "Selected" && cardState.status === "Selected");
              const isActive = idx === currentStageIdx && stage.id !== "Selected";
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => onUpdateStatus(opp.id, stage.id)}
                  className={`cursor-pointer rounded-lg border px-2 py-1.5 text-center text-[0.72rem] font-semibold transition-colors ${
                    isDone
                      ? "border-[var(--success)] bg-[var(--bg-success-soft)] text-[var(--success)]"
                      : isActive
                        ? "border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] text-[var(--brand-primary)]"
                        : "border-[var(--border-color)] bg-transparent text-[var(--text-muted)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  {idx + 1}. {lang === "hi" ? stage.hi : stage.en}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(cardState.status === "Saved" || cardState.status === "Docs Ready") && (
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
                  onClick={() => onUpdateStatus(opp.id, "Under Review")}
                  className="inline-flex min-h-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-transparent px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] sm:text-sm"
                >
                  {t("btnAdvanceReview")}
                </button>
              </>
            )}

            {(cardState.status === "Under Review" || cardState.status === "Selected") && (
              <span className="inline-flex min-h-9 items-center justify-center rounded-full bg-[var(--bg-success-soft)] px-4 py-2 text-xs font-semibold text-[var(--success)] sm:text-sm">
                ✓ {lang === "hi" ? PIPELINE_STAGES[currentStageIdx]?.hi : cardState.status}
              </span>
            )}

            <button
              type="button"
              onClick={(e) => onBookMentor(opp.id, e.currentTarget)}
              className="inline-flex min-h-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-transparent px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] sm:text-sm"
            >
              {t("btnMentor")}
            </button>

            {onAskAI && (
              <button
                type="button"
                onClick={() => onAskAI(opp.id, opp.title[lang])}
                className="inline-flex min-h-9 cursor-pointer items-center justify-center rounded-full border border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] px-4 py-2 text-xs font-semibold text-[var(--brand-primary)] hover:opacity-90 sm:text-sm"
              >
                ✦ {t("aiAskAboutOpp")}
              </button>
            )}

            {cardState.mentorSlot && (
              <span className="text-xs font-semibold text-[var(--success)]">
                {t("mentorBookedLabel")} {cardState.mentorSlot}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
