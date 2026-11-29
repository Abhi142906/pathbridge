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
  const hi = lang === "hi";
  let missingRequiredCategory = false;

  // A. Education Level (30 points)
  const eduMatch = opp.eligibleEducation.includes(profile.educationLevel);
  if (eduMatch) {
    score += 30;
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
  if (opp.maxIncome === null) {
    score += 20;
    reasons.push({
      gap: false,
      text: hi
        ? "सभी पारिवारिक आय वर्गों के छात्र इसके लिए आवेदन कर सकते हैं।"
        : "No income cap — open to students from all family income backgrounds."
    });
  } else if (income <= opp.maxIncome) {
    score += 20;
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
  if (opp.preferredTiers.includes(profile.cityTier)) {
    score += 15;
    reasons.push({
      gap: false,
      text: hi
        ? `${profile.cityTier} के छात्रों को इस कार्यक्रम में विशेष प्राथमिकता दी जाती है।`
        : `Gives regional access priority to applicants from ${profile.cityTier} communities.`
    });
  } else {
    score += 8;
  }

  // D. Skill & Interest Overlap (up to 20 points)
  const skills = Array.isArray(profile.skills) ? profile.skills : [];
  const matchedSkills = opp.desiredSkills.filter((s) => skills.includes(s));
  if (matchedSkills.length > 0) {
    const skillPts = Math.min(
      20,
      Math.round((matchedSkills.length / Math.min(3, opp.desiredSkills.length)) * 20)
    );
    score += skillPts;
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

  if (reqCats.length > 0) {
    const matchedReq = reqCats.filter((c) => studentCats.includes(c));
    if (matchedReq.length > 0) {
      score += 15;
      reasons.push({
        gap: false,
        text: hi
          ? `विशेष पात्रता मेल खाती है: ${formatCategoryList(matchedReq, "hi")}।`
          : `Qualifies under dedicated category: ${formatCategoryList(matchedReq, "en")}.`
      });
    } else {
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
      score += 15;
      reasons.push({
        gap: false,
        text: hi
          ? `प्राथमिकता लाभ प्राप्त: ${formatCategoryList(matchedPref, "hi")}।`
          : `Priority preference applies for: ${formatCategoryList(matchedPref, "en")}.`
      });
    } else {
      score += 10;
    }
  } else {
    score += 15;
  }

  const finalScore = missingRequiredCategory ? Math.min(45, score) : Math.min(100, score);

  return {
    score: finalScore,
    reasons
  };
}
