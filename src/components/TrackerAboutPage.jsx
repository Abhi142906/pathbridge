import { useState } from "react";
import { PIPELINE_STAGES } from "../data/pathbridgeData";

export default function TrackerAboutPage({
  evaluatedAll,
  oppState,
  lang,
  onInspect,
  onUpdateStatus,
  onSaveNote,
  onNavigate,
  t
}) {
  const [stageFilter, setStageFilter] = useState("active");
  const [noteDrafts, setNoteDrafts] = useState({});

  const activeItems = evaluatedAll.filter(({ opp }) => {
    const entry = oppState[opp.id];
    if (!entry) return false;
    return (
      entry.status !== "Saved" ||
      (entry.checkedDocs && entry.checkedDocs.length > 0) ||
      Boolean(entry.note)
    );
  });

  const displayedItems =
    stageFilter === "all"
      ? evaluatedAll
      : stageFilter === "active"
        ? activeItems
        : evaluatedAll.filter(({ opp }) => (oppState[opp.id]?.status || "Saved") === stageFilter);

  const bookedMentors = evaluatedAll.filter(({ opp }) => Boolean(oppState[opp.id]?.mentorSlot));

  const stageCounts = PIPELINE_STAGES.reduce((acc, st) => {
    acc[st.id] = evaluatedAll.filter(
      ({ opp }) => (oppState[opp.id]?.status || "Saved") === st.id
    ).length;
    return acc;
  }, {});

  const scoreWeights =
    lang === "hi"
      ? [
          { label: "शैक्षणिक स्तर", pts: 30 },
          { label: "पारिवारिक आय (₹)", pts: 20 },
          { label: "टियर-2 / टियर-3 प्राथमिकता", pts: 15 },
          { label: "कौशल और रुचियाँ", pts: 20 },
          { label: "विशेष पात्रता (PwD / सैन्य / प्रथम पीढ़ी)", pts: 15 }
        ]
      : [
          { label: "Education Level (9–12, Diploma, UG, PG)", pts: 30 },
          { label: "Annual Family Income (₹)", pts: 20 },
          { label: "Tier-2 / Tier-3 Regional Priority", pts: 15 },
          { label: "Skills & Interests Overlap", pts: 20 },
          { label: "Special Eligibility (PwD, Army Family, First-Gen)", pts: 15 }
        ];

  return (
    <div className="space-y-8">
      {/* 5-Stage Pipeline Overview */}
      <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display m-0 text-xl font-bold text-[var(--text-primary)]">
              {t("trackerPageTitle")}
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setStageFilter("active")}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold ${
                stageFilter === "active"
                  ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                  : "border-[var(--border-color)] bg-transparent text-[var(--text-secondary)]"
              }`}
            >
              Active ({activeItems.length})
            </button>
            <button
              type="button"
              onClick={() => setStageFilter("all")}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold ${
                stageFilter === "all"
                  ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                  : "border-[var(--border-color)] bg-transparent text-[var(--text-secondary)]"
              }`}
            >
              {t("filterAll")} ({evaluatedAll.length})
            </button>
          </div>
        </div>

        {/* Clickable Stage Summary Counters */}
        <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {PIPELINE_STAGES.map((st) => {
            const active = stageFilter === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setStageFilter(active ? "active" : st.id)}
                className={`cursor-pointer rounded-xl border p-3 text-left transition-colors ${
                  active
                    ? "border-[var(--brand-primary)] bg-[var(--bg-accent-soft)]"
                    : "border-[var(--border-color)] bg-[var(--bg-page)] hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="font-mono-num text-lg font-bold text-[var(--text-primary)]">
                  {stageCounts[st.id] || 0}
                </div>
                <div className="text-[0.72rem] font-semibold text-[var(--text-secondary)]">
                  {lang === "hi" ? st.hi : st.en}
                </div>
              </button>
            );
          })}
        </div>

        {/* Pipeline Items with Stage Selector + Note Field */}
        {displayedItems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-page)] p-6 text-center">
            <p className="m-0 mb-3 text-xs text-[var(--text-secondary)] sm:text-sm">
              {t("trackerEmpty")}
            </p>
            <button
              type="button"
              onClick={() => onNavigate("opportunities")}
              className="cursor-pointer rounded-full border-0 bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-[var(--brand-on-primary)]"
            >
              {t("heroBtnExplore")} →
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-color)]">
            {displayedItems.map(({ opp, evalResult }) => {
              const entry = oppState[opp.id] || { status: "Saved", checkedDocs: [], note: "" };
              const currentNote =
                noteDrafts[opp.id] !== undefined ? noteDrafts[opp.id] : entry.note || "";
              const noteDirty =
                noteDrafts[opp.id] !== undefined && noteDrafts[opp.id] !== (entry.note || "");

              return (
                <div key={opp.id} className="space-y-2.5 py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-bold text-[var(--text-primary)]">
                          {opp.title[lang]}
                        </span>
                        <span className="font-mono-num text-xs font-semibold text-[var(--brand-primary)]">
                          {evalResult.score}%
                        </span>
                      </div>
                      <div className="font-mono-num mt-0.5 text-xs text-[var(--text-muted)]">
                        {entry.checkedDocs.length}/{opp.documents.length} {t("docsShortLabel")} ·{" "}
                        {opp.organization[lang]}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                        <span>{t("pipelineStageLabel")}</span>
                        <select
                          value={entry.status}
                          onChange={(e) => onUpdateStatus(opp.id, e.target.value)}
                          className="cursor-pointer rounded-full border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-1 text-xs font-semibold text-[var(--text-primary)]"
                        >
                          {PIPELINE_STAGES.map((st) => (
                            <option key={st.id} value={st.id}>
                              {lang === "hi" ? st.hi : st.en}
                            </option>
                          ))}
                        </select>
                      </label>

                      <button
                        type="button"
                        onClick={() => onInspect(opp.id)}
                        className="cursor-pointer rounded-full bg-[var(--bg-accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)]"
                      >
                        {t("btnInspect")}
                      </button>
                    </div>
                  </div>

                  {/* Personal Application Note */}
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      value={currentNote}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({ ...prev, [opp.id]: e.target.value }))
                      }
                      placeholder={t("appNotePlaceholder")}
                      aria-label={`${t("appNoteLabel")} - ${opp.title[lang]}`}
                      className="flex-1 rounded-full border border-[var(--border-color)] bg-[var(--bg-page)] px-3.5 py-1.5 text-xs text-[var(--text-primary)]"
                    />
                    {noteDirty && (
                      <button
                        type="button"
                        onClick={() => onSaveNote(opp.id, currentNote)}
                        className="shrink-0 cursor-pointer rounded-full border-0 bg-[var(--brand-primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--brand-on-primary)]"
                      >
                        {t("saveNoteBtn")}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Booked Mentor Reviews + Scoring & Architecture */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-display m-0 text-lg font-bold text-[var(--text-primary)]">
              {t("mentorListTitle")}
            </h2>
            <span className="font-mono-num rounded-full bg-[var(--bg-success-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--success)]">
              {bookedMentors.length}
            </span>
          </div>

          {bookedMentors.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-page)] p-6 text-center text-xs text-[var(--text-secondary)] sm:text-sm">
              {t("mentorListEmpty")}
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-color)]">
              {bookedMentors.map(({ opp }) => (
                <div
                  key={opp.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-[var(--text-primary)]">
                      {opp.title[lang]}
                    </div>
                    <div className="text-xs font-medium text-[var(--success)]">
                      {oppState[opp.id].mentorSlot}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onInspect(opp.id)}
                    className="shrink-0 cursor-pointer rounded-full border border-[var(--border-color)] bg-transparent px-3 py-1 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    {t("btnInspect")}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
          <h3 className="font-display m-0 mb-4 text-base font-bold text-[var(--text-primary)]">
            {t("howItWorksTitle")}
          </h3>
          <div className="space-y-3">
            {scoreWeights.map((item) => (
              <div key={item.label}>
                <div className="mb-1 flex justify-between text-xs font-medium text-[var(--text-secondary)]">
                  <span>{item.label}</span>
                  <span className="font-mono-num font-bold text-[var(--brand-primary)]">{item.pts} pts</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                  <div
                    className="h-full rounded-full bg-[var(--brand-primary)]"
                    style={{ width: `${item.pts * 2.8}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
