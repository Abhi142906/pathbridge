/**
 * Opportune AI Assistant Engine
 * Analyzes a student's live profile, multi-category eligibility, document readiness,
 * and pipeline performance to answer questions in plain English or Hindi.
 */

const { CATEGORY_LABELS, evaluateOpportunity, formatINR } = require("./matcher");

const ALL_SKILLS = [
  "Python",
  "Web Development",
  "Data Science",
  "Public Speaking",
  "Design",
  "Core Engineering",
  "Merit Scholarship",
  "Research"
];

function buildStudentAnalytics(profile, opportunitiesWithState, lang = "en") {
  const scored = opportunitiesWithState
    .map((opp) => ({
      opp,
      evalResult: evaluateOpportunity(opp, profile, lang),
      app: opp.application || { status: "Saved", checkedDocs: [] }
    }))
    .sort((a, b) => b.evalResult.score - a.evalResult.score);

  const eligible = scored.filter((x) => x.evalResult.score >= 55);
  const avgScore = Math.round(
    scored.reduce((sum, x) => sum + x.evalResult.score, 0) / Math.max(1, scored.length)
  );

  // Document readiness across eligible opportunities
  let readyDocs = 0;
  let totalDocs = 0;
  for (const item of eligible) {
    totalDocs += item.opp.documents.length;
    readyDocs += Math.min(item.opp.documents.length, (item.app.checkedDocs || []).length);
  }
  const docReadinessPct = totalDocs > 0 ? Math.round((readyDocs / totalDocs) * 100) : 0;

  const docsReadyCount = scored.filter((x) => x.app.status === "Docs Ready").length;
  const appliedCount = scored.filter((x) =>
    ["Applied", "Under Review", "Selected"].includes(x.app.status)
  ).length;
  const selectedCount = scored.filter((x) => x.app.status === "Selected").length;

  // Profile completeness (name + edu + income + tier + >=2 skills)
  let completeness = 40;
  if (profile.fullName && profile.fullName.trim().length >= 2) completeness += 20;
  if ((profile.skills || []).length >= 2) completeness += 20;
  if ((profile.skills || []).length >= 4) completeness += 10;
  if ((profile.specialCategories || []).length > 0) completeness += 10;

  // Find top skill to add for score boost
  const currentSkills = new Set(profile.skills || []);
  let bestSkillTip = null;
  for (const sk of ALL_SKILLS) {
    if (currentSkills.has(sk)) continue;
    const altProfile = { ...profile, skills: [...currentSkills, sk] };
    const newTotal = opportunitiesWithState.reduce(
      (sum, o) => sum + evaluateOpportunity(o, altProfile, lang).score,
      0
    );
    const oldTotal = scored.reduce((sum, x) => sum + x.evalResult.score, 0);
    const gain = newTotal - oldTotal;
    if (!bestSkillTip || gain > bestSkillTip.gain) {
      bestSkillTip = { skill: sk, gain };
    }
  }

  return {
    scored,
    eligible,
    avgScore,
    readyDocs,
    totalDocs,
    docReadinessPct,
    docsReadyCount,
    appliedCount,
    selectedCount,
    completeness: Math.min(100, completeness),
    bestSkillTip
  };
}

function generateAssistantReply({ question = "", profile, opportunities, opportunityId = null, lang = "en" }) {
  const hi = lang === "hi";
  const q = String(question || "").toLowerCase().trim();
  const analytics = buildStudentAnalytics(profile, opportunities, lang);
  const {
    scored,
    eligible,
    avgScore,
    readyDocs,
    totalDocs,
    docReadinessPct,
    docsReadyCount,
    appliedCount,
    selectedCount,
    completeness,
    bestSkillTip
  } = analytics;

  const specialLabels = (profile.specialCategories || [])
    .map((id) => (CATEGORY_LABELS[id] ? CATEGORY_LABELS[id][lang] : id))
    .join(" + ");

  // 1. Specific opportunity requested or matched by keyword
  let targetItem = opportunityId ? scored.find((x) => x.opp.id === opportunityId) : null;
  if (!targetItem && q) {
    targetItem = scored.find(({ opp }) => {
      const hay = `${opp.id} ${opp.title.en} ${opp.title.hi} ${opp.organization.en}`.toLowerCase();
      return (
        (q.includes("saksham") && hay.includes("saksham")) ||
        (q.includes("pragati") && hay.includes("pragati")) ||
        ((q.includes("pmss") || q.includes("army") || q.includes("defence") || q.includes("सैन्य")) && hay.includes("pmss")) ||
        (q.includes("nhfdc") && hay.includes("nhfdc")) ||
        (q.includes("drdo") && hay.includes("drdo")) ||
        (q.includes("inspire") && hay.includes("inspire")) ||
        ((q.includes("nic") || q.includes("digital india")) && hay.includes("digital india")) ||
        ((q.includes("hackathon") || q.includes("sih") || q.includes("challenge")) && hay.includes("challenge")) ||
        (q.includes("reliance") && hay.includes("reliance"))
      );
    });
  }

  if (targetItem) {
    const { opp, evalResult, app } = targetItem;
    const missed = evalResult.breakdown.filter((b) => !b.matched);
    const missingDocs = opp.documents.filter((d) => !(app.checkedDocs || []).includes(d.id));

    if (hi) {
      return {
        title: `${opp.title.hi} — AI विश्लेषण (${evalResult.score}%)`,
        summary:
          evalResult.score >= 55
            ? `आप इस अवसर के लिए पात्र हैं (${evalResult.score}/100 अंक)।`
            : `अभी आपका स्कोर ${evalResult.score}/100 है — मुख्य कारण नीचे देखें:`,
        bullets: [
          ...evalResult.reasons.map((r) => r.text),
          missed.length > 0
            ? `कमी वाले क्षेत्र: ${missed.map((m) => `${m.label} (${m.earned}/${m.max})`).join(", ")}`
            : "सभी मुख्य मानदंड पूरे हो चुके हैं!",
          missingDocs.length > 0
            ? `बाकी दस्तावेज़ (${missingDocs.length}): ${missingDocs.map((d) => d.hi).join(", ")}`
            : "सभी आवश्यक दस्तावेज़ तैयार हैं — आप वन-क्लिक आवेदन कर सकते हैं!"
        ],
        metrics: {
          matchScore: `${evalResult.score}%`,
          docReadiness: `${(app.checkedDocs || []).length}/${opp.documents.length}`,
          stage: app.status
        }
      };
    }

    return {
      title: `${opp.title.en} — AI Breakdown (${evalResult.score}%)`,
      summary:
        evalResult.score >= 55
          ? `You qualify well for this opportunity with a ${evalResult.score}/100 match.`
          : `Current score is ${evalResult.score}/100 — here is exactly why and what would unlock it:`,
      bullets: [
        ...evalResult.reasons.map((r) => r.text),
        missed.length > 0
          ? `Points gap: ${missed.map((m) => `${m.label} (${m.earned}/${m.max})`).join(", ")}`
          : "All core eligibility criteria are fully satisfied!",
        missingDocs.length > 0
          ? `Missing docs (${missingDocs.length}): ${missingDocs.map((d) => d.en).join(", ")}`
          : "All required documents are ready — you can submit via One-Click Apply!"
      ],
      metrics: {
        matchScore: `${evalResult.score}%`,
        docReadiness: `${(app.checkedDocs || []).length}/${opp.documents.length}`,
        stage: app.status
      }
    };
  }

  // 2. Performance & Readiness Analysis
  if (
    q.includes("performance") ||
    q.includes("readiness") ||
    q.includes("progress") ||
    q.includes("प्रदर्शन") ||
    q.includes("तैयारी") ||
    q.includes("document") ||
    q.includes("दस्तावेज़")
  ) {
    const nextPriority = eligible.find((x) => x.app.status === "Saved" || x.app.status === "Docs Ready");
    if (hi) {
      return {
        title: `${profile.fullName || "छात्र"} — प्रदर्शन और तैयारी रिपोर्ट`,
        summary: `प्रोफ़ाइल पूर्णता ${completeness}% है, औसत मैच स्कोर ${avgScore}% है, और दस्तावेज़ तैयारी ${docReadinessPct}% है।`,
        bullets: [
          `योग्य अवसर: ${eligible.length}/${scored.length} योजनाएं (≥55% मैच)।`,
          `दस्तावेज़ तैयारी: योग्य अवसरों में ${readyDocs}/${totalDocs} दस्तावेज़ तैयार (${docReadinessPct}%)।`,
          `पाइपलाइन प्रगति: ${docsReadyCount} दस्तावेज़ तैयार, ${appliedCount} आवेदित/समीक्षाधीन, ${selectedCount} चयनित।`,
          nextPriority
            ? `अगला कदम: '${nextPriority.opp.title.hi}' (${nextPriority.evalResult.score}%) के दस्तावेज़ पूरे करके वन-क्लिक आवेदन करें।`
            : "शानदार! आपने सभी शीर्ष अवसरों पर आवेदन शुरू कर दिया है।"
        ],
        metrics: {
          profileStrength: `${completeness}%`,
          docReadiness: `${docReadinessPct}%`,
          applied: `${appliedCount}`
        }
      };
    }

    return {
      title: `${profile.fullName || "Student"} — Performance & Readiness Report`,
      summary: `Your profile completeness is ${completeness}%, average fit across all schemes is ${avgScore}%, and document readiness is ${docReadinessPct}%.`,
      bullets: [
        `Eligible matches: ${eligible.length} of ${scored.length} opportunities score ≥55%.`,
        `Document readiness: ${readyDocs}/${totalDocs} required documents checked (${docReadinessPct}%).`,
        `Pipeline momentum: ${docsReadyCount} Docs Ready · ${appliedCount} Applied/In-Review · ${selectedCount} Selected.`,
        nextPriority
          ? `Recommended next step: Finish documents for "${nextPriority.opp.title.en}" (${nextPriority.evalResult.score}%) and click One-Click Apply.`
          : "Great momentum! All top eligible matches are already in your active application pipeline."
      ],
      metrics: {
        profileStrength: `${completeness}%`,
        docReadiness: `${docReadinessPct}%`,
        applied: `${appliedCount}`
      }
    };
  }

  // 3. How to Improve Match Score
  if (
    q.includes("improve") ||
    q.includes("boost") ||
    q.includes("increase") ||
    q.includes("बढ़ा") ||
    q.includes("सुधार")
  ) {
    if (hi) {
      return {
        title: "मैच स्कोर बढ़ाने के AI सुझाव",
        summary: `अभी आपका औसत स्कोर ${avgScore}% है और ${eligible.length} अवसर अनलॉक हैं।`,
        bullets: [
          bestSkillTip && bestSkillTip.gain > 0
            ? `सुझावित कौशल: '${bestSkillTip.skill}' जोड़ने से कुल +${bestSkillTip.gain} अंक बढ़ेंगे।`
            : "आपके कौशल पहले से ही शीर्ष अवसरों के साथ बेहतरीन मेल खाते हैं।",
          (profile.specialCategories || []).length === 0
            ? "यदि आप PwD, सैन्य परिवार, प्रथम पीढ़ी या छात्रा श्रेणी में आते हैं, तो प्रोफ़ाइल में सभी लागू श्रेणियाँ चुनें।"
            : `सक्रिय श्रेणियाँ (${specialLabels}) पहले से ही विशेष छात्रवृत्तियाँ अनलॉक कर रही हैं।`,
          "किसी भी अवसर के 'Details & What-If' में जाकर अपनी प्रोफ़ाइल बदले बिना बदलावों का असर टेस्ट करें।"
        ],
        metrics: {
          avgScore: `${avgScore}%`,
          eligible: `${eligible.length}/${scored.length}`,
          topBoost: bestSkillTip ? `+${bestSkillTip.gain} pts` : "Maxed"
        }
      };
    }

    return {
      title: "How to Boost Your Match Score",
      summary: `Your current average match across all schemes is ${avgScore}%, with ${eligible.length} unlocked opportunities.`,
      bullets: [
        bestSkillTip && bestSkillTip.gain > 0
          ? `Highest-impact skill to add: "${bestSkillTip.skill}" (+${bestSkillTip.gain} total points across opportunities).`
          : "Your current skills already cover the highest-scoring tracks.",
        (profile.specialCategories || []).length === 0
          ? "Multi-select any applicable Special Eligibility flags (e.g., PwD + Girl Student, or Army Family) in Profile to unlock dedicated schemes."
          : `Active categories (${specialLabels}) are already boosting your dedicated & priority eligibility.`,
        "Open any opportunity's 'Details & What-If' simulator to test income, education, or skill changes safely."
      ],
      metrics: {
        avgScore: `${avgScore}%`,
        eligible: `${eligible.length}/${scored.length}`,
        topBoost: bestSkillTip ? `+${bestSkillTip.gain} pts` : "Optimal"
      }
    };
  }

  // 4. Default: Full Eligibility Summary
  const top3 = scored.slice(0, 3);
  if (hi) {
    return {
      title: `${profile.fullName || "छात्र"} — पात्रता सारांश`,
      summary: `${profile.educationLevel} स्तर, ${formatINR(profile.annualIncome)} आय और ${profile.cityTier} के आधार पर आप ${eligible.length}/${scored.length} अवसरों के लिए पात्र हैं।`,
      bullets: [
        specialLabels
          ? `चयनित श्रेणियाँ: ${specialLabels}`
          : "विशेष श्रेणी: कोई नहीं (यदि लागू हो तो एक से अधिक चुन सकते हैं)",
        ...top3.map(
          ({ opp, evalResult }) =>
            `शीर्ष मैच (${evalResult.score}%): ${opp.title.hi} — ${opp.award.hi}`
        ),
        `दस्तावेज़ तैयारी: ${docReadinessPct}% (${readyDocs}/${totalDocs})`
      ],
      metrics: {
        eligible: `${eligible.length}/${scored.length}`,
        avgScore: `${avgScore}%`,
        readiness: `${docReadinessPct}%`
      }
    };
  }

  return {
    title: `${profile.fullName || "Student"} — Eligibility Summary`,
    summary: `Based on ${profile.educationLevel}, ${formatINR(profile.annualIncome)}/yr income, and ${profile.cityTier}, you match ${eligible.length} of ${scored.length} opportunities (≥55% fit).`,
    bullets: [
      specialLabels
        ? `Multi-selected categories: ${specialLabels}`
        : "Special categories: None selected (you can multi-select PwD, Girl Student, Army Family, or First-Gen in Profile).",
      ...top3.map(
        ({ opp, evalResult }) =>
          `Top match (${evalResult.score}%): ${opp.title.en} — ${opp.award.en}`
      ),
      `Overall document readiness: ${docReadinessPct}% (${readyDocs}/${totalDocs} docs ready).`
    ],
    metrics: {
      eligible: `${eligible.length}/${scored.length}`,
      avgScore: `${avgScore}%`,
      readiness: `${docReadinessPct}%`
    }
  };
}

module.exports = { buildStudentAnalytics, generateAssistantReply };
