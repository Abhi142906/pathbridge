export default function TrackerAboutPage({
  evaluatedAll,
  oppState,
  lang,
  onInspect,
  onAdvanceReview,
  onNavigate,
  t
}) {
  const activeApps = evaluatedAll.filter(({ opp }) => {
    const st = oppState[opp.id]?.status;
    return st === "Applied" || st === "Under Review";
  });

  const bookedMentors = evaluatedAll.filter(({ opp }) => Boolean(oppState[opp.id]?.mentorSlot));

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
      {/* Live Application & Mentor Tracker */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-display m-0 text-lg font-bold text-[var(--text-primary)]">
              {t("trackerPageTitle")}
            </h2>
            <span className="font-mono-num rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-bold text-[var(--brand-primary)]">
              {activeApps.length}
            </span>
          </div>

          {activeApps.length === 0 ? (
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
              {activeApps.map(({ opp }) => {
                const st = oppState[opp.id]?.status || "Saved";
                return (
                  <div
                    key={opp.id}
                    className="flex flex-col justify-between gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-[var(--text-primary)]">
                        {opp.title[lang]}
                      </div>
                      <div className="text-xs font-semibold text-[var(--success)]">✓ {st}</div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {st === "Applied" && (
                        <button
                          type="button"
                          onClick={() => onAdvanceReview(opp.id)}
                          className="cursor-pointer rounded-full border border-[var(--border-strong)] bg-transparent px-3 py-1 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                        >
                          {t("btnAdvanceReview")}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onInspect(opp.id)}
                        className="cursor-pointer rounded-full bg-[var(--bg-accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)]"
                      >
                        {t("btnInspect")}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Booked Mentor Reviews */}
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
      </div>

      {/* Scoring & Architecture Breakdown */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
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

        <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
          <h3 className="font-display m-0 mb-4 text-base font-bold text-[var(--text-primary)]">
            {t("archTitle")}
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-[var(--bg-page)] p-3.5">
              <div className="text-[0.7rem] font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                Frontend
              </div>
              <div className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                React 19 + Vite 8 + Tailwind CSS · 4 themes &amp; 3 font pairings · Offline fallback
              </div>
            </div>
            <div className="rounded-xl bg-[var(--bg-page)] p-3.5">
              <div className="text-[0.7rem] font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                Backend &amp; DB
              </div>
              <div className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                Zero-dependency Node.js REST API + SQLite (node:sqlite) persistence
              </div>
            </div>
            <div className="rounded-xl bg-[var(--bg-page)] p-3.5">
              <div className="text-[0.7rem] font-bold uppercase tracking-wider text-[var(--success)]">
                Inclusive Access
              </div>
              <div className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                Dedicated matching for Divyangjan (PwD), Army wards &amp; Tier-3 students
              </div>
            </div>
            <div className="rounded-xl bg-[var(--bg-page)] p-3.5">
              <div className="text-[0.7rem] font-bold uppercase tracking-wider text-[var(--warning)]">
                Low-Bandwidth
              </div>
              <div className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                Lite HC theme strips transitions for 2G/3G networks &amp; budget screens
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
