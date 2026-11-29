export const CATEGORY_LABELS = {
  pwd: { en: "Physical Disability (PwD / Divyangjan)", hi: "दिव्यांगजन (PwD) श्रेणी" },
  army_family: { en: "Army / Defence & Ex-Servicemen Family", hi: "सैन्य / भूतपूर्व सैनिक परिवार" },
  first_gen: { en: "First-Generation Learner", hi: "प्रथम पीढ़ी के छात्र" },
  girl_student: { en: "Girl Student / Women in STEM", hi: "छात्रा / महिला प्रोत्साहन" }
};

export function formatINR(amount) {
  const num = Number(amount) || 0;
  return "₹" + num.toLocaleString("en-IN");
}

export function getDaysUntil(dateStr) {
  const target = new Date(dateStr + "T23:59:59");
  const now = new Date();
  const diffMs = target - now;
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export function formatDateReadable(dateStr, lang = "en") {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function formatCategoryList(ids, lang) {
  return ids
    .map((id) => (CATEGORY_LABELS[id] ? CATEGORY_LABELS[id][lang] : id))
    .join(" / ");
}

export function evaluateOpportunity(opp, profile, lang = "en") {
  let score = 0;
  const reasons = [];
  const breakdown = [];
  const hi = lang === "hi";
  let missingRequiredCategory = false;

  // A. Education Level (30 points)
  const eduMatch = opp.eligibleEducation.includes(profile.educationLevel);
  const eduPts = eduMatch ? 30 : 0;
  score += eduPts;
  breakdown.push({
    key: "education",
    label: hi ? "शैक्षणिक स्तर" : "Education Level",
    earned: eduPts,
    max: 30,
    matched: eduMatch
  });
  if (eduMatch) {
    reasons.push({
      gap: false,
      text: hi
        ? `आपका शैक्षणिक स्तर (${profile.educationLevel}) इसके लिए पूर्णतः योग्य है।`
        : `Your education level (${profile.educationLevel}) directly meets the eligibility criteria.`
    });
  } else {
    reasons.push({
      gap: true,
      text: hi
        ? `यह अवसर मुख्यतः ${opp.eligibleEducation.join(" / ")} छात्रों के लिए है।`
        : `Note: Open primarily to ${opp.eligibleEducation.join(" / ")} students.`
    });
  }

  // B. Annual Family Income (20 points)
  const income = Number(profile.annualIncome) || 0;
  const incomeMatch = opp.maxIncome === null || income <= opp.maxIncome;
  const incomePts = incomeMatch ? 20 : 0;
  score += incomePts;
  breakdown.push({
    key: "income",
    label: hi ? "पारिवारिक आय (₹)" : "Family Income",
    earned: incomePts,
    max: 20,
    matched: incomeMatch
  });
  if (opp.maxIncome === null) {
    reasons.push({
      gap: false,
      text: hi
        ? "सभी पारिवारिक आय वर्गों के छात्र इसके लिए आवेदन कर सकते हैं।"
        : "No income cap — open to students from all family income backgrounds."
    });
  } else if (income <= opp.maxIncome) {
    reasons.push({
      gap: false,
      text: hi
        ? `आपकी पारिवारिक आय (${formatINR(income)}) निर्धारित सीमा (${formatINR(opp.maxIncome)}) के भीतर है।`
        : `Your family income (${formatINR(income)}) is comfortably under the ${formatINR(opp.maxIncome)} limit.`
    });
  } else {
    reasons.push({
      gap: true,
      text: hi
        ? `आय सीमा ${formatINR(opp.maxIncome)} है (आपकी दर्ज आय: ${formatINR(income)})।`
        : `Note: Income cap is ${formatINR(opp.maxIncome)} (entered: ${formatINR(income)}).`
    });
  }

  // C. Town / City Tier Priority (15 points)
  const tierMatch = opp.preferredTiers.includes(profile.cityTier);
  const tierPts = tierMatch ? 15 : 8;
  score += tierPts;
  breakdown.push({
    key: "tier",
    label: hi ? "शहर / क्षेत्र प्राथमिकता" : "City Tier Priority",
    earned: tierPts,
    max: 15,
    matched: tierMatch
  });
  if (tierMatch) {
    reasons.push({
      gap: false,
      text: hi
        ? `${profile.cityTier} के छात्रों को इस कार्यक्रम में विशेष प्राथमिकता दी जाती है।`
        : `Gives regional access priority to applicants from ${profile.cityTier} communities.`
    });
  }

  // D. Skill & Interest Overlap (up to 20 points)
  const skills = Array.isArray(profile.skills) ? profile.skills : [];
  const matchedSkills = opp.desiredSkills.filter((s) => skills.includes(s));
  const skillPts =
    matchedSkills.length > 0
      ? Math.min(20, Math.round((matchedSkills.length / Math.min(3, opp.desiredSkills.length)) * 20))
      : 0;
  score += skillPts;
  breakdown.push({
    key: "skills",
    label: hi ? "कौशल और रुचियाँ" : "Skills & Interests",
    earned: skillPts,
    max: 20,
    matched: matchedSkills.length > 0
  });
  if (matchedSkills.length > 0) {
    reasons.push({
      gap: false,
      text: hi
        ? `आपके चुने गए कौशल मेल खाते हैं: ${matchedSkills.join(", ")}।`
        : `Matches your selected skills & interests: ${matchedSkills.join(", ")}.`
    });
  } else {
    reasons.push({
      gap: true,
      text: hi
        ? `बेहतर मैच के लिए इनमें से कौशल जोड़ें: ${opp.desiredSkills.slice(0, 3).join(", ")}।`
        : `Tip: Selecting skills like ${opp.desiredSkills.slice(0, 3).join(", ")} boosts your fit.`
    });
  }

  // E. Special Eligibility & Background (15 points)
  const studentCats = Array.isArray(profile.specialCategories) ? profile.specialCategories : [];
  const reqCats = Array.isArray(opp.requiredCategories) ? opp.requiredCategories : [];
  const prefCats = Array.isArray(opp.preferredCategories) ? opp.preferredCategories : [];
  let specialPts = 15;
  let specialMatched = true;

  if (reqCats.length > 0) {
    const matchedReq = reqCats.filter((c) => studentCats.includes(c));
    const matchedPrefToo = prefCats.filter((c) => studentCats.includes(c));
    const combinedMatched = [...new Set([...matchedReq, ...matchedPrefToo])];
    if (matchedReq.length > 0) {
      specialPts = 15;
      specialMatched = true;
      reasons.push({
        gap: false,
        text: hi
          ? `विशेष पात्रता मेल खाती है: ${formatCategoryList(combinedMatched, "hi")}।`
          : `Qualifies under dedicated/priority categories: ${formatCategoryList(combinedMatched, "en")}.`
      });
    } else {
      specialPts = 0;
      specialMatched = false;
      missingRequiredCategory = true;
      reasons.push({
        gap: true,
        text: hi
          ? `यह विशेष अवसर केवल ${formatCategoryList(reqCats, "hi")} के लिए आरक्षित है।`
          : `Dedicated to: ${formatCategoryList(reqCats, "en")} (toggle in profile if applicable).`
      });
    }
  } else if (prefCats.length > 0) {
    const matchedPref = prefCats.filter((c) => studentCats.includes(c));
    if (matchedPref.length > 0) {
      specialPts = 15;
      specialMatched = true;
      reasons.push({
        gap: false,
        text: hi
          ? `प्राथमिकता लाभ प्राप्त: ${formatCategoryList(matchedPref, "hi")}।`
          : `Priority preference applies for: ${formatCategoryList(matchedPref, "en")}.`
      });
    } else {
      specialPts = 10;
      specialMatched = false;
    }
  }

  score += specialPts;
  breakdown.push({
    key: "special",
    label: hi ? "विशेष पात्रता / कोटा" : "Special / Priority Quota",
    earned: specialPts,
    max: 15,
    matched: specialMatched
  });

  const finalScore = missingRequiredCategory ? Math.min(45, score) : Math.min(100, score);

  return {
    score: finalScore,
    cappedByQuota: missingRequiredCategory,
    breakdown,
    reasons
  };
}
