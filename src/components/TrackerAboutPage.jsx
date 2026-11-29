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
    <div className="space-y-6">
      {/* Live Application & Mentor Tracker */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border-[1.5px] border-[var(--border-color)] bg-[var(--bg-surface)] p-5 shadow-sm high-contrast:shadow-none">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="m-0 text-lg font-extrabold text-[var(--text-primary)]">
              {t("trackerPageTitle")}
            </h2>
            <span className="rounded-full bg-[var(--bg-accent-soft)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--brand-primary)]">
              {activeApps.length}
            </span>
          </div>

          {activeApps.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] p-5 text-center">
              <p className="m-0 mb-3 text-sm text-[var(--text-secondary)]">{t("trackerEmpty")}</p>
              <button
                type="button"
                onClick={() => onNavigate("opportunities")}
                className="cursor-pointer rounded-md border-0 bg-[var(--brand-primary)] px-4 py-2 text-xs font-bold text-white high-contrast:text-black"
              >
                {t("heroBtnExplore")} →
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {activeApps.map(({ opp }) => {
                const st = oppState[opp.id]?.status || "Saved";
                return (
                  <div
                    key={opp.id}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-3 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-extrabold text-[var(--text-primary)]">
                        {opp.title[lang]}
                      </div>
                      <div className="text-xs font-semibold text-[var(--success)]">
                        ✓ {st}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {st === "Applied" && (
                        <button
                          type="button"
                          onClick={() => onAdvanceReview(opp.id)}
                          className="cursor-pointer rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-bold text-[var(--text-primary)]"
                        >
                          {t("btnAdvanceReview")}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onInspect(opp.id)}
                        className="cursor-pointer rounded-md border border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] px-2.5 py-1 text-xs font-bold text-[var(--brand-primary)]"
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

        {/* Booked 15-Min Mentor Reviews */}
        <section className="rounded-2xl border-[1.5px] border-[var(--border-color)] bg-[var(--bg-surface)] p-5 shadow-sm high-contrast:shadow-none">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="m-0 text-lg font-extrabold text-[var(--text-primary)]">
              {t("mentorListTitle")}
            </h2>
            <span className="rounded-full bg-[var(--bg-success-soft)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--success)]">
              {bookedMentors.length}
            </span>
          </div>

          {bookedMentors.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] p-5 text-center text-sm text-[var(--text-secondary)]">
              {t("mentorListEmpty")}
            </div>
          ) : (
            <div className="space-y-2.5">
              {bookedMentors.map(({ opp }) => (
                <div
                  key={opp.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-extrabold text-[var(--text-primary)]">
                      {opp.title[lang]}
                    </div>
                    <div className="text-xs font-bold text-[var(--success)]">
                      📅 {oppState[opp.id].mentorSlot}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onInspect(opp.id)}
                    className="shrink-0 cursor-pointer rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-bold text-[var(--text-primary)]"
                  >
                    {t("btnInspect")}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Informative Breakdown for Hackathon Judges */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border-[1.5px] border-[var(--border-color)] bg-[var(--bg-surface)] p-5 shadow-sm high-contrast:shadow-none">
          <h3 className="m-0 mb-3 text-base font-extrabold text-[var(--text-primary)]">
            {t("howItWorksTitle")}
          </h3>
          <div className="space-y-2.5">
            {scoreWeights.map((item) => (
              <div key={item.label}>
                <div className="mb-1 flex justify-between text-xs font-bold text-[var(--text-secondary)]">
                  <span>{item.label}</span>
                  <span className="text-[var(--brand-primary)]">{item.pts} pts</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                  <div
                    className="h-full rounded-full bg-[var(--brand-primary)]"
                    style={{ width: `${item.pts * 2.8}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border-[1.5px] border-[var(--border-color)] bg-[var(--bg-surface)] p-5 shadow-sm high-contrast:shadow-none">
          <h3 className="m-0 mb-3 text-base font-extrabold text-[var(--text-primary)]">
            {t("archTitle")}
          </h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-3">
              <div className="text-xs font-extrabold text-[var(--brand-primary)]">FRONTEND</div>
              <div className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
                React 19 + Vite 8 + Tailwind CSS • Bilingual EN/हिंदी • Offline localStorage fallback
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-3">
              <div className="text-xs font-extrabold text-[var(--brand-primary)]">BACKEND &amp; DB</div>
              <div className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
                Zero-dependency Node.js (node:http) REST API + SQLite (node:sqlite)
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-3">
              <div className="text-xs font-extrabold text-[var(--success)]">INCLUSIVE ACCESS</div>
              <div className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
                Dedicated matching for Divyangjan (PwD), Army/Defence wards &amp; Tier-3 students
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-3">
              <div className="text-xs font-extrabold text-[var(--warning)]">LOW-BANDWIDTH</div>
              <div className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
                High-Contrast Lite UI strips animations &amp; loads fast on 2G/3G networks
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
