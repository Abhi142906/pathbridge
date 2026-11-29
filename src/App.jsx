import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Header from "./components/Header";
import ProfileForm from "./components/ProfileForm";
import OpportunityCard from "./components/OpportunityCard";
import OpportunityDetailModal from "./components/OpportunityDetailModal";
import MentorModal from "./components/MentorModal";
import OverviewPage from "./components/OverviewPage";
import TrackerAboutPage from "./components/TrackerAboutPage";
import AIAssistantDrawer from "./components/AIAssistantDrawer";
import { DEFAULT_STATE, I18N, OPPORTUNITIES_DATA, SPECIAL_CATEGORIES } from "./data/pathbridgeData";
import { evaluateOpportunity, formatINR } from "./utils/matcher";
import { buildLocalAssistantReply } from "./utils/assistant";
import { apiRequest, loadPersistedState, mergeServerSnapshot, persistState } from "./utils/api";

const CATEGORIES = [
  { id: "all", i18nKey: "filterAll", match: () => true },
  {
    id: "scholarships_grants",
    i18nKey: "filterScholarshipsGrants",
    match: (opp) => opp.category === "Scholarship" || opp.category === "Grant"
  },
  {
    id: "Fellowship",
    i18nKey: "filterFellowships",
    match: (opp) => opp.category === "Fellowship"
  },
  {
    id: "Challenge",
    i18nKey: "filterChallenges",
    match: (opp) => opp.category === "Challenge" || opp.id === "smart-india-prototype-grant"
  },
  {
    id: "Internship",
    i18nKey: "filterInternships",
    match: (opp) => opp.category === "Internship"
  }
];

const VALID_PAGES = new Set(["overview", "profile", "opportunities", "tracker"]);

function getPageFromHash() {
  if (typeof window === "undefined") return "overview";
  const raw = window.location.hash.replace(/^#/, "");
  return VALID_PAGES.has(raw) ? raw : "overview";
}

export default function App() {
  const [state, setState] = useState(() => loadPersistedState());
  const [activePage, setActivePage] = useState(() => getPageFromHash());
  const [searchQuery, setSearchQuery] = useState("");
  const [backendAvailable, setBackendAvailable] = useState(false);
  const [saveFeedbackVisible, setSaveFeedbackVisible] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [detailOppId, setDetailOppId] = useState(null);
  const [modalOppId, setModalOppId] = useState(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessages, setAiMessages] = useState([]);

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

  const navigate = useCallback((pageId) => {
    if (!VALID_PAGES.has(pageId)) return;
    setActivePage(pageId);
    if (typeof window !== "undefined") {
      window.location.hash = pageId;
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => setActivePage(getPageFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // Sync body theme, font pairing, high-contrast, and document language
  useEffect(() => {
    const activeTheme = state.highContrast ? "contrast" : state.theme || "paper";
    document.body.classList.remove("theme-paper", "theme-midnight", "theme-sage", "high-contrast");
    if (activeTheme === "contrast") {
      document.body.classList.add("high-contrast");
    } else {
      document.body.classList.add(`theme-${activeTheme}`);
    }

    const activeFont = state.fontStyle || "sans";
    document.body.classList.remove("font-sans", "font-editorial", "font-tech");
    document.body.classList.add(`font-${activeFont}`);

    document.documentElement.lang = state.lang;
  }, [state.theme, state.highContrast, state.fontStyle, state.lang]);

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

  const sortedByScore = useMemo(
    () => [...evaluatedAll].sort((a, b) => b.evalResult.score - a.evalResult.score),
    [evaluatedAll]
  );

  const rankedOpportunities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const activeCatObj = CATEGORIES.find((c) => c.id === state.activeCategory) || CATEGORIES[0];
    return evaluatedAll
      .filter(({ opp, evalResult }) => {
        if (!activeCatObj.match(opp)) return false;
        if (state.eligibleOnly && evalResult.score < 55) return false;
        if (q) {
          const hay = `${opp.title.en} ${opp.title.hi} ${opp.organization.en} ${opp.summary.en} ${opp.desiredSkills.join(" ")}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (state.sortBy === "deadline") {
          return new Date(a.opp.deadline) - new Date(b.opp.deadline);
        }
        return b.evalResult.score - a.evalResult.score;
      });
  }, [evaluatedAll, state.activeCategory, state.eligibleOnly, state.sortBy, searchQuery]);

  const categoryEligibleCounts = useMemo(() => {
    const counts = {};
    CATEGORIES.forEach((cat) => {
      counts[cat.id] = evaluatedAll.filter(
        ({ opp, evalResult }) => cat.match(opp) && evalResult.score >= 55
      ).length;
    });
    return counts;
  }, [evaluatedAll]);

  const eligibleCount = useMemo(
    () => evaluatedAll.filter(({ evalResult }) => evalResult.score >= 55).length,
    [evaluatedAll]
  );

  const { appliedOrReviewCount, underReviewCount, docsReadyCount, selectedCount } = useMemo(() => {
    const entries = Object.values(state.oppState);
    return {
      appliedOrReviewCount: entries.filter((o) =>
        ["Applied", "Under Review", "Selected"].includes(o.status)
      ).length,
      underReviewCount: entries.filter((o) => o.status === "Under Review").length,
      docsReadyCount: entries.filter((o) => o.status === "Docs Ready").length,
      selectedCount: entries.filter((o) => o.status === "Selected").length
    };
  }, [state.oppState]);

  const handleToggleLang = () => {
    setState((prev) => ({ ...prev, lang: prev.lang === "en" ? "hi" : "en" }));
  };

  const handleSelectTheme = (themeId) => {
    setState((prev) => ({
      ...prev,
      theme: themeId,
      highContrast: themeId === "contrast"
    }));
  };

  const handleSelectFont = (fontId) => {
    setState((prev) => ({ ...prev, fontStyle: fontId }));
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

  const handleSelectPersona = async (persona) => {
    const nextProfile = structuredClone(persona.profile);
    setState((prev) => ({
      ...prev,
      profileSaved: true,
      profile: nextProfile
    }));
    showToast(`${persona.icon} ${persona.label[state.lang]}`);

    if (backendAvailable) {
      try {
        const snapshot = await apiRequest(`/api/profile?lang=${state.lang}`, {
          method: "PUT",
          body: JSON.stringify({ ...nextProfile, profileSaved: true })
        });
        if (snapshot) setState((prev) => mergeServerSnapshot(prev, snapshot));
      } catch (err) {
        showToast(err.message);
      }
    }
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
    setSearchQuery("");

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
    let autoNextStatus = null;
    const targetOpp = OPPORTUNITIES_DATA.find((o) => o.id === oppId);
    const totalDocs = targetOpp ? targetOpp.documents.length : 0;

    setState((prev) => {
      const current = prev.oppState[oppId] || {
        status: "Saved",
        checkedDocs: [],
        note: "",
        mentorSlot: null
      };
      nextDocs = checked
        ? current.checkedDocs.includes(docId)
          ? current.checkedDocs
          : [...current.checkedDocs, docId]
        : current.checkedDocs.filter((id) => id !== docId);

      let nextStatus = current.status;
      if (totalDocs > 0 && nextDocs.length === totalDocs && current.status === "Saved") {
        nextStatus = "Docs Ready";
        autoNextStatus = "Docs Ready";
      } else if (nextDocs.length < totalDocs && current.status === "Docs Ready") {
        nextStatus = "Saved";
        autoNextStatus = "Saved";
      }

      return {
        ...prev,
        oppState: {
          ...prev.oppState,
          [oppId]: { ...current, checkedDocs: nextDocs, status: nextStatus }
        }
      };
    });

    if (backendAvailable) {
      try {
        await apiRequest(`/api/opportunities/${encodeURIComponent(oppId)}/documents`, {
          method: "PATCH",
          body: JSON.stringify({ checkedDocs: nextDocs })
        });
        if (autoNextStatus) {
          await apiRequest(`/api/opportunities/${encodeURIComponent(oppId)}/status?lang=${state.lang}`, {
            method: "PATCH",
            body: JSON.stringify({ status: autoNextStatus })
          });
        }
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
          ...(prev.oppState[oppId] || { checkedDocs: [], note: "", mentorSlot: null }),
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

  const handleUpdateStatus = async (oppId, nextStatus) => {
    setState((prev) => ({
      ...prev,
      oppState: {
        ...prev.oppState,
        [oppId]: {
          ...(prev.oppState[oppId] || { checkedDocs: [], note: "", mentorSlot: null }),
          status: nextStatus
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
            body: JSON.stringify({ status: nextStatus })
          }
        );
        if (snapshot) setState((prev) => mergeServerSnapshot(prev, snapshot));
      } catch (err) {
        showToast(err.message);
      }
    }
  };

  const handleSaveNote = async (oppId, noteText) => {
    setState((prev) => ({
      ...prev,
      oppState: {
        ...prev.oppState,
        [oppId]: {
          ...(prev.oppState[oppId] || { status: "Saved", checkedDocs: [], mentorSlot: null }),
          note: noteText
        }
      }
    }));
    showToast(t("noteSavedToast"));

    if (backendAvailable) {
      try {
        const snapshot = await apiRequest(
          `/api/opportunities/${encodeURIComponent(oppId)}/status?lang=${state.lang}`,
          {
            method: "PATCH",
            body: JSON.stringify({ note: noteText })
          }
        );
        if (snapshot) setState((prev) => mergeServerSnapshot(prev, snapshot));
      } catch (err) {
        showToast(err.message);
      }
    }
  };

  const handleApplySimulatedProfile = async (simProfile) => {
    const cleaned = {
      ...simProfile,
      fullName: (simProfile.fullName || state.profile.fullName).trim() || "Student"
    };
    setState((prev) => ({
      ...prev,
      profileSaved: true,
      profile: cleaned
    }));
    showToast(t("whatIfAppliedToast"));

    if (backendAvailable) {
      try {
        const snapshot = await apiRequest(`/api/profile?lang=${state.lang}`, {
          method: "PUT",
          body: JSON.stringify({ ...cleaned, profileSaved: true })
        });
        if (snapshot) setState((prev) => mergeServerSnapshot(prev, snapshot));
      } catch (err) {
        showToast(err.message);
      }
    }
  };

  const askAssistant = async (question, opportunityId = null) => {
    setAiLoading(true);
    if (question) {
      setAiMessages((prev) => [...prev, { role: "user", text: question }]);
    }

    try {
      let reply = null;
      if (backendAvailable) {
        const res = await apiRequest(`/api/assistant?lang=${state.lang}`, {
          method: "POST",
          body: JSON.stringify({
            question,
            opportunityId,
            profile: state.profile
          })
        });
        reply = res?.reply || null;
      }
      if (!reply) {
        reply = buildLocalAssistantReply({
          question,
          profile: state.profile,
          opportunities: OPPORTUNITIES_DATA,
          oppState: state.oppState,
          opportunityId,
          lang: state.lang
        });
      }
      setAiMessages((prev) => [...prev, { role: "assistant", reply }]);
    } catch {
      const reply = buildLocalAssistantReply({
        question,
        profile: state.profile,
        opportunities: OPPORTUNITIES_DATA,
        oppState: state.oppState,
        opportunityId,
        lang: state.lang
      });
      setAiMessages((prev) => [...prev, { role: "assistant", reply }]);
    } finally {
      setAiLoading(false);
    }
  };

  const handleOpenAI = () => {
    setAiOpen(true);
    if (aiMessages.length === 0) {
      askAssistant("", null);
    }
  };

  const handleAskAIAboutOpp = (oppId, oppTitle) => {
    setDetailOppId(null);
    setAiOpen(true);
    const prompt =
      state.lang === "hi"
        ? `${oppTitle} के लिए मेरी पात्रता समझाएं`
        : `Explain my eligibility for ${oppTitle}`;
    askAssistant(prompt, oppId);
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

  const activeDetailItem = useMemo(
    () => evaluatedAll.find((item) => item.opp.id === detailOppId) || null,
    [evaluatedAll, detailOppId]
  );

  const activeModalOpp = useMemo(
    () => OPPORTUNITIES_DATA.find((o) => o.id === modalOppId) || null,
    [modalOppId]
  );

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
      <Header
        activePage={activePage}
        onNavigate={navigate}
        eligibleCount={eligibleCount}
        appliedCount={appliedOrReviewCount}
        lang={state.lang}
        theme={state.highContrast ? "contrast" : state.theme || "paper"}
        fontStyle={state.fontStyle || "sans"}
        onSelectTheme={handleSelectTheme}
        onSelectFont={handleSelectFont}
        onToggleLang={handleToggleLang}
        t={t}
      />

      <main className="mx-auto w-full max-w-[1060px] px-4 py-6 pb-16 sm:px-6">
        {/* PAGE 1: OVERVIEW (HOME) */}
        {activePage === "overview" && (
          <OverviewPage
            state={state}
            eligibleCount={eligibleCount}
            totalOpportunities={OPPORTUNITIES_DATA.length}
            appliedOrReviewCount={appliedOrReviewCount}
            underReviewCount={underReviewCount}
            docsReadyCount={docsReadyCount}
            selectedCount={selectedCount}
            topMatches={sortedByScore.slice(0, 3)}
            onNavigate={navigate}
            onSelectPersona={handleSelectPersona}
            onInspect={setDetailOppId}
            onApplyOneClick={handleApplyOneClick}
            t={t}
          />
        )}

        {/* PAGE 2: PROFILE BUILDER + LIVE ELIGIBILITY SIDEBAR */}
        {activePage === "profile" && (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1.15fr_0.85fr]">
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

            <aside className="space-y-4">
              <div className="rounded-2xl border-[1.5px] border-[var(--border-color)] bg-[var(--bg-surface)] p-5 shadow-sm high-contrast:shadow-none">
                <h3 className="m-0 text-base font-extrabold text-[var(--text-primary)]">
                  {t("profileImpactTitle")}
                </h3>
                <p className="mt-1 mb-3 text-xs text-[var(--text-secondary)]">
                  {t("profileImpactDesc")}
                </p>

                <div className="mb-3 flex items-baseline gap-2">
                  <span className="text-3xl font-black text-[var(--brand-primary)]">
                    {eligibleCount}
                  </span>
                  <span className="text-sm font-bold text-[var(--text-secondary)]">
                    / {OPPORTUNITIES_DATA.length} {t("navOpportunities")}
                  </span>
                </div>

                <div className="mb-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-3 text-xs font-semibold text-[var(--text-primary)]">
                  {state.profile.fullName || "Student"} • {state.profile.educationLevel} •{" "}
                  {formatINR(state.profile.annualIncome)} {t("perYear")} • {state.profile.cityTier}
                </div>

                <div className="mb-4">
                  <div className="mb-1.5 text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
                    {t("unlockedSpecialTitle")}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(state.profile.specialCategories || []).length === 0 ? (
                      <span className="text-xs text-[var(--text-muted)]">—</span>
                    ) : (
                      (state.profile.specialCategories || []).map((id) => {
                        const meta = SPECIAL_CATEGORIES.find((c) => c.id === id);
                        if (!meta) return null;
                        return (
                          <span
                            key={id}
                            className="rounded-full border border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--brand-primary)]"
                          >
                            {meta.icon} {state.lang === "hi" ? meta.hi : meta.en}
                          </span>
                        );
                      })
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate("opportunities")}
                  className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center rounded-full border-0 bg-[var(--brand-primary)] px-5 py-2 text-sm font-semibold text-[var(--brand-on-primary)] transition-opacity hover:opacity-90"
                >
                  {t("heroBtnExplore")} ({eligibleCount}) →
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* PAGE 3: LITE OPPORTUNITIES EXPLORER */}
        {activePage === "opportunities" && (
          <section aria-labelledby="feedHeading" className="space-y-5">
            <div className="flex flex-col gap-3 border-b border-[var(--border-color)] pb-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <h2 id="feedHeading" className="font-display m-0 text-2xl font-bold text-[var(--text-primary)]">
                  {t("feedTitle")} <span className="font-mono-num text-base font-medium text-[var(--text-muted)]">({rankedOpportunities.length})</span>
                </h2>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t("searchPlaceholder")}
                    className="min-w-[200px] flex-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] sm:flex-initial sm:text-sm"
                  />

                  <button
                    type="button"
                    aria-pressed={Boolean(state.eligibleOnly)}
                    onClick={() =>
                      setState((prev) => ({ ...prev, eligibleOnly: !prev.eligibleOnly }))
                    }
                    className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      state.eligibleOnly
                        ? "border-[var(--success)] bg-[var(--bg-success-soft)] text-[var(--success)]"
                        : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                    }`}
                  >
                    {state.eligibleOnly ? "✓ " : ""}
                    {t("eligibleOnlyLabel")}
                  </button>

                  <select
                    aria-label={t("sortLabel")}
                    value={state.sortBy || "match"}
                    onChange={(e) => setState((prev) => ({ ...prev, sortBy: e.target.value }))}
                    className="cursor-pointer rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    <option value="match">{t("sortMatch")}</option>
                    <option value="deadline">{t("sortDeadline")}</option>
                  </select>
                </div>
              </div>

              <div
                className="flex flex-wrap gap-1.5"
                role="group"
                aria-label="Filter by category"
              >
                {CATEGORIES.map((cat) => {
                  const active = state.activeCategory === cat.id;
                  const matchCount = categoryEligibleCounts[cat.id] ?? 0;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setState((prev) => ({ ...prev, activeCategory: cat.id }))}
                      aria-pressed={active}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors ${
                        active
                          ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                          : "border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <span>{t(cat.i18nKey)}</span>
                      <span className="font-mono-num text-[0.7rem] opacity-80">{matchCount}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {rankedOpportunities.length === 0 ? (
              <div className="rounded-2xl border-[1.5px] border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-8 text-center">
                <h3 className="m-0 mb-1 text-base font-extrabold text-[var(--text-primary)]">
                  {t("emptyFilterTitle")}
                </h3>
                <p className="m-0 text-sm text-[var(--text-secondary)]">{t("emptyFilterDesc")}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {rankedOpportunities.map(({ opp, evalResult }) => (
                  <OpportunityCard
                    key={opp.id}
                    opp={opp}
                    evalResult={evalResult}
                    cardState={
                      state.oppState[opp.id] || {
                        status: "Saved",
                        checkedDocs: [],
                        mentorSlot: null
                      }
                    }
                    lang={state.lang}
                    onInspect={setDetailOppId}
                    onApplyOneClick={handleApplyOneClick}
                    t={t}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* PAGE 4: TRACKER & JUDGE INFO */}
        {activePage === "tracker" && (
          <TrackerAboutPage
            evaluatedAll={evaluatedAll}
            oppState={state.oppState}
            lang={state.lang}
            onInspect={setDetailOppId}
            onUpdateStatus={handleUpdateStatus}
            onSaveNote={handleSaveNote}
            onNavigate={navigate}
            t={t}
          />
        )}
      </main>

      {/* Interactive Detail, What-If Simulator & Document Readiness Modal */}
      <OpportunityDetailModal
        opp={activeDetailItem?.opp || null}
        profile={state.profile}
        evalResult={activeDetailItem?.evalResult || null}
        cardState={
          activeDetailItem
            ? state.oppState[activeDetailItem.opp.id] || {
                status: "Saved",
                checkedDocs: [],
                note: "",
                mentorSlot: null
              }
            : null
        }
        lang={state.lang}
        onClose={() => setDetailOppId(null)}
        onToggleDoc={handleToggleDoc}
        onApplyOneClick={handleApplyOneClick}
        onUpdateStatus={handleUpdateStatus}
        onApplySimulatedProfile={handleApplySimulatedProfile}
        onBookMentor={handleOpenMentorModal}
        onAskAI={handleAskAIAboutOpp}
        t={t}
      />

      {/* 15-Min Alumni / Mentor Review Modal */}
      <MentorModal
        opportunity={activeModalOpp}
        lang={state.lang}
        onClose={handleCloseMentorModal}
        onConfirm={handleConfirmMentor}
        t={t}
      />

      {/* Floating Opportune AI Assistant Trigger */}
      <button
        type="button"
        onClick={handleOpenAI}
        className="fixed right-5 bottom-5 z-40 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--brand-primary)] px-4 py-2.5 text-xs font-bold text-[var(--brand-on-primary)] shadow-lg transition-transform hover:scale-105 high-contrast:shadow-none sm:text-sm"
      >
        <span aria-hidden="true">✦</span>
        <span>{t("aiBtnLabel")}</span>
      </button>

      {/* Opportune AI Assistant Drawer */}
      <AIAssistantDrawer
        isOpen={aiOpen}
        onClose={() => setAiOpen(false)}
        messages={aiMessages}
        onAsk={(q) => askAssistant(q, null)}
        loading={aiLoading}
        lang={state.lang}
        t={t}
      />

      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 left-4 z-[60] rounded-xl border-2 border-[var(--border-strong)] bg-[var(--text-primary)] px-4 py-3 text-sm font-semibold text-[var(--bg-surface)] shadow-lg high-contrast:shadow-none sm:left-auto sm:max-w-[360px]"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
