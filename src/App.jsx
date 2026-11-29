import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Header from "./components/Header";
import MetricsBar from "./components/MetricsBar";
import ProfileForm from "./components/ProfileForm";
import OpportunityCard from "./components/OpportunityCard";
import MentorModal from "./components/MentorModal";
import { DEFAULT_STATE, I18N, OPPORTUNITIES_DATA } from "./data/pathbridgeData";
import { evaluateOpportunity } from "./utils/matcher";
import { apiRequest, loadPersistedState, mergeServerSnapshot, persistState } from "./utils/api";

const CATEGORIES = [
  { id: "all", i18nKey: "filterAll" },
  { id: "Scholarship", i18nKey: "filterScholarship" },
  { id: "Internship", i18nKey: "filterInternship" },
  { id: "Fellowship", i18nKey: "filterFellowship" },
  { id: "Grant", i18nKey: "filterGrant" }
];

export default function App() {
  const [state, setState] = useState(() => loadPersistedState());
  const [backendAvailable, setBackendAvailable] = useState(false);
  const [saveFeedbackVisible, setSaveFeedbackVisible] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [modalOppId, setModalOppId] = useState(null);

  const toastTimerRef = useRef(null);
  const lastFocusedRef = useRef(null);

  const t = useCallback(
    (key) => I18N[state.lang]?.[key] || I18N.en[key] || key,
    [state.lang]
  );

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(""), 3200);
  }, []);

  // Sync body class and document language
  useEffect(() => {
    document.body.classList.toggle("high-contrast", state.highContrast);
    document.documentElement.lang = state.lang;
  }, [state.highContrast, state.lang]);

  // Persist to localStorage on state changes
  useEffect(() => {
    persistState(state);
  }, [state]);

  // Hydrate from optional Node/SQLite backend if running
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const snapshot = await apiRequest(`/api/bootstrap?lang=${state.lang}`);
        if (active && snapshot) {
          setBackendAvailable(true);
          setState((prev) => mergeServerSnapshot(prev, snapshot));
        }
      } catch {
        if (active) setBackendAvailable(false);
      }
    })();
    return () => {
      active = false;
      clearTimeout(toastTimerRef.current);
    };
    // Run once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const evaluatedAll = useMemo(
    () =>
      OPPORTUNITIES_DATA.map((opp) => ({
        opp,
        evalResult: evaluateOpportunity(opp, state.profile, state.lang)
      })),
    [state.profile, state.lang]
  );

  const rankedOpportunities = useMemo(
    () =>
      evaluatedAll
        .filter(
          ({ opp, evalResult }) =>
            (state.activeCategory === "all" || opp.category === state.activeCategory) &&
            (!state.eligibleOnly || evalResult.score >= 55)
        )
        .sort((a, b) => {
          if (state.sortBy === "deadline") {
            return new Date(a.opp.deadline) - new Date(b.opp.deadline);
          }
          return b.evalResult.score - a.evalResult.score;
        }),
    [evaluatedAll, state.activeCategory, state.eligibleOnly, state.sortBy]
  );

  const eligibleCount = useMemo(
    () => evaluatedAll.filter(({ evalResult }) => evalResult.score >= 55).length,
    [evaluatedAll]
  );

  const { appliedOrReviewCount, underReviewCount } = useMemo(() => {
    const entries = Object.values(state.oppState);
    return {
      appliedOrReviewCount: entries.filter(
        (o) => o.status === "Applied" || o.status === "Under Review"
      ).length,
      underReviewCount: entries.filter((o) => o.status === "Under Review").length
    };
  }, [state.oppState]);

  const handleToggleLang = () => {
    setState((prev) => ({ ...prev, lang: prev.lang === "en" ? "hi" : "en" }));
  };

  const handleToggleContrast = () => {
    setState((prev) => ({ ...prev, highContrast: !prev.highContrast }));
  };

  const handleFieldChange = (field, value) => {
    setSaveFeedbackVisible(false);
    setState((prev) => ({
      ...prev,
      profileSaved: false,
      profile: {
        ...prev.profile,
        [field]: value
      }
    }));
  };

  const handleToggleSkill = (skillId) => {
    setSaveFeedbackVisible(false);
    setState((prev) => {
      const exists = prev.profile.skills.includes(skillId);
      const nextSkills = exists
        ? prev.profile.skills.filter((s) => s !== skillId)
        : [...prev.profile.skills, skillId];
      return {
        ...prev,
        profileSaved: false,
        profile: { ...prev.profile, skills: nextSkills }
      };
    });
  };

  const handleToggleSpecialCategory = (catId) => {
    setSaveFeedbackVisible(false);
    setState((prev) => {
      const current = prev.profile.specialCategories || [];
      const exists = current.includes(catId);
      const nextCats = exists ? current.filter((c) => c !== catId) : [...current, catId];
      return {
        ...prev,
        profileSaved: false,
        profile: { ...prev.profile, specialCategories: nextCats }
      };
    });
  };

  const handleSaveProfile = async () => {
    const cleanedProfile = {
      ...state.profile,
      fullName: state.profile.fullName.trim() || "Student"
    };

    setState((prev) => ({
      ...prev,
      profileSaved: true,
      profile: cleanedProfile
    }));
    setSaveFeedbackVisible(true);
    showToast(t("savedToast"));

    if (backendAvailable) {
      try {
        const snapshot = await apiRequest(`/api/profile?lang=${state.lang}`, {
          method: "PUT",
          body: JSON.stringify({ ...cleanedProfile, profileSaved: true })
        });
        if (snapshot) setState((prev) => mergeServerSnapshot(prev, snapshot));
      } catch (err) {
        showToast(err.message);
      }
    }
  };

  const handleResetDemo = async () => {
    const fresh = structuredClone(DEFAULT_STATE);
    fresh.lang = state.lang;
    fresh.highContrast = state.highContrast;
    setSaveFeedbackVisible(false);

    if (backendAvailable) {
      try {
        const snapshot = await apiRequest(`/api/reset?lang=${state.lang}`, { method: "POST" });
        setState(mergeServerSnapshot(fresh, snapshot));
        showToast(t("resetToast"));
        return;
      } catch (err) {
        showToast(err.message);
      }
    }

    setState(fresh);
    showToast(t("resetToast"));
  };

  const handleToggleDoc = async (oppId, docId, checked) => {
    let nextDocs = [];
    setState((prev) => {
      const current = prev.oppState[oppId] || { status: "Saved", checkedDocs: [], mentorSlot: null };
      nextDocs = checked
        ? current.checkedDocs.includes(docId)
          ? current.checkedDocs
          : [...current.checkedDocs, docId]
        : current.checkedDocs.filter((id) => id !== docId);
      return {
        ...prev,
        oppState: {
          ...prev.oppState,
          [oppId]: { ...current, checkedDocs: nextDocs }
        }
      };
    });

    if (backendAvailable) {
      try {
        await apiRequest(`/api/opportunities/${encodeURIComponent(oppId)}/documents`, {
          method: "PATCH",
          body: JSON.stringify({ checkedDocs: nextDocs })
        });
      } catch (err) {
        showToast(err.message);
      }
    }
  };

  const handleApplyOneClick = async (oppId) => {
    setState((prev) => ({
      ...prev,
      profileSaved: true,
      oppState: {
        ...prev.oppState,
        [oppId]: {
          ...(prev.oppState[oppId] || { checkedDocs: [], mentorSlot: null }),
          status: "Applied"
        }
      }
    }));
    showToast(t("appliedToast"));

    if (backendAvailable) {
      try {
        const snapshot = await apiRequest(
          `/api/opportunities/${encodeURIComponent(oppId)}/apply?lang=${state.lang}`,
          {
            method: "POST",
            body: JSON.stringify({ profile: state.profile })
          }
        );
        if (snapshot) setState((prev) => mergeServerSnapshot(prev, snapshot));
      } catch (err) {
        showToast(err.message);
      }
    }
  };

  const handleAdvanceReview = async (oppId) => {
    setState((prev) => ({
      ...prev,
      oppState: {
        ...prev.oppState,
        [oppId]: {
          ...(prev.oppState[oppId] || { checkedDocs: [], mentorSlot: null }),
          status: "Under Review"
        }
      }
    }));
    showToast(t("reviewToast"));

    if (backendAvailable) {
      try {
        const snapshot = await apiRequest(
          `/api/opportunities/${encodeURIComponent(oppId)}/status?lang=${state.lang}`,
          {
            method: "PATCH",
            body: JSON.stringify({ status: "Under Review" })
          }
        );
        if (snapshot) setState((prev) => mergeServerSnapshot(prev, snapshot));
      } catch (err) {
        showToast(err.message);
      }
    }
  };

  const handleOpenMentorModal = (oppId, triggerEl) => {
    lastFocusedRef.current = triggerEl;
    setModalOppId(oppId);
  };

  const handleCloseMentorModal = useCallback(() => {
    setModalOppId(null);
    lastFocusedRef.current?.focus();
  }, []);

  const handleConfirmMentor = async ({ opportunityId, slot, callMode, note }) => {
    setState((prev) => ({
      ...prev,
      oppState: {
        ...prev.oppState,
        [opportunityId]: {
          ...(prev.oppState[opportunityId] || { status: "Saved", checkedDocs: [] }),
          mentorSlot: slot
        }
      }
    }));
    handleCloseMentorModal();
    showToast(t("mentorToast"));

    if (backendAvailable) {
      try {
        await apiRequest("/api/mentor-bookings", {
          method: "POST",
          body: JSON.stringify({ opportunityId, slot, callMode, note })
        });
      } catch (err) {
        showToast(err.message);
      }
    }
  };

  const activeModalOpp = useMemo(
    () => OPPORTUNITIES_DATA.find((o) => o.id === modalOppId) || null,
    [modalOppId]
  );

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
      <Header
        lang={state.lang}
        highContrast={state.highContrast}
        onToggleLang={handleToggleLang}
        onToggleContrast={handleToggleContrast}
        t={t}
      />

      <main className="mx-auto w-full max-w-[1180px] px-4 pb-12">
        <MetricsBar
          eligibleCount={eligibleCount}
          totalOpportunities={OPPORTUNITIES_DATA.length}
          profileSaved={state.profileSaved}
          studentName={state.profile.fullName}
          appliedOrReviewCount={appliedOrReviewCount}
          underReviewCount={underReviewCount}
          lang={state.lang}
          t={t}
        />

        <div className="mt-5 grid grid-cols-1 items-start gap-5 lg:grid-cols-[360px_1fr]">
          <ProfileForm
            profile={state.profile}
            lang={state.lang}
            saveFeedbackVisible={saveFeedbackVisible}
            onFieldChange={handleFieldChange}
            onToggleSkill={handleToggleSkill}
            onToggleSpecialCategory={handleToggleSpecialCategory}
            onSaveProfile={handleSaveProfile}
            onResetDemo={handleResetDemo}
            t={t}
          />

          <section aria-labelledby="feedHeading">
            <div className="mb-3.5 flex flex-col gap-2.5">
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <h2 id="feedHeading" className="m-0 text-lg font-extrabold text-[var(--text-primary)]">
                  {t("feedTitle")}
                </h2>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-pressed={Boolean(state.eligibleOnly)}
                    onClick={() =>
                      setState((prev) => ({ ...prev, eligibleOnly: !prev.eligibleOnly }))
                    }
                    className={`cursor-pointer rounded-md border-[1.5px] px-2.5 py-1 text-xs font-bold transition-colors ${
                      state.eligibleOnly
                        ? "border-[var(--success)] bg-[var(--bg-success-soft)] text-[var(--success)] high-contrast:border-[#ffeb3b] high-contrast:bg-[#ffeb3b] high-contrast:text-black"
                        : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                    }`}
                  >
                    {state.eligibleOnly ? "✓ " : ""}{t("eligibleOnlyLabel")}
                  </button>

                  <label className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-secondary)]">
                    <span>{t("sortLabel")}</span>
                    <select
                      value={state.sortBy || "match"}
                      onChange={(e) => setState((prev) => ({ ...prev, sortBy: e.target.value }))}
                      className="rounded-md border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-1 text-xs font-bold text-[var(--text-primary)]"
                    >
                      <option value="match">{t("sortMatch")}</option>
                      <option value="deadline">{t("sortDeadline")}</option>
                    </select>
                  </label>
                </div>
              </div>

              <div
                className="flex flex-wrap gap-1.5"
                role="group"
                aria-label="Filter by category"
              >
                {CATEGORIES.map((cat) => {
                  const active = state.activeCategory === cat.id;
                  const label =
                    cat.id === "all"
                      ? `${t(cat.i18nKey)} (${OPPORTUNITIES_DATA.length})`
                      : t(cat.i18nKey);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setState((prev) => ({ ...prev, activeCategory: cat.id }))}
                      aria-pressed={active}
                      className={`cursor-pointer rounded-full border-[1.5px] px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                        active
                          ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white high-contrast:border-[#ffeb3b] high-contrast:bg-[#ffeb3b] high-contrast:text-black"
                          : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-4">
              {rankedOpportunities.length === 0 ? (
                <div className="rounded-2xl border-[1.5px] border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-8 text-center">
                  <h3 className="m-0 mb-1 text-base font-extrabold text-[var(--text-primary)]">
                    {t("emptyFilterTitle")}
                  </h3>
                  <p className="m-0 text-sm text-[var(--text-secondary)]">
                    {t("emptyFilterDesc")}
                  </p>
                </div>
              ) : (
                rankedOpportunities.map(({ opp, evalResult }) => (
                  <OpportunityCard
                    key={opp.id}
                    opp={opp}
                    evalResult={evalResult}
                    cardState={
                      state.oppState[opp.id] || { status: "Saved", checkedDocs: [], mentorSlot: null }
                    }
                    lang={state.lang}
                    onToggleDoc={handleToggleDoc}
                    onApplyOneClick={handleApplyOneClick}
                    onAdvanceReview={handleAdvanceReview}
                    onBookMentor={handleOpenMentorModal}
                    t={t}
                  />
                ))
              )}
            </div>
          </section>
        </div>
      </main>

      <MentorModal
        opportunity={activeModalOpp}
        lang={state.lang}
        onClose={handleCloseMentorModal}
        onConfirm={handleConfirmMentor}
        t={t}
      />

      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 left-4 z-50 rounded-xl border-2 border-[var(--border-strong)] bg-[var(--text-primary)] px-4 py-3 text-sm font-semibold text-[var(--bg-surface)] shadow-lg high-contrast:shadow-none sm:left-auto sm:max-w-[360px]"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
