/**
 * PathBridge SQLite Database Layer (using built-in node:sqlite)
 * Persists student profiles (including PwD, Defence/Army family, First-Gen, Girl Student),
 * 10 pre-loaded Indian opportunities, document readiness checklists, application statuses,
 * and mentor bookings.
 */

const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const DEFAULT_STUDENT_ID = "default-student";

const DEFAULT_PROFILE = {
  fullName: "Ananya Verma",
  educationLevel: "Undergraduate",
  annualIncome: 320000,
  cityTier: "Tier-3/Rural Town",
  skills: ["Python", "Web Development", "Merit Scholarship"],
  specialCategories: []
};

const SEED_OPPORTUNITIES = [
  {
    id: "nsp-pragati-saksham",
    category: "Scholarship",
    categoryHi: "छात्रवृत्ति",
    title: {
      en: "AICTE Pragati Merit-cum-Means Scholarship",
      hi: "AICTE प्रगति मेरिट-कम-मीन्स छात्रवृत्ति"
    },
    organization: {
      en: "National Scholarship Portal (AICTE / MoE)",
      hi: "नेशनल स्कॉलरशिप पोर्टल (AICTE / शिक्षा मंत्रालय)"
    },
    award: {
      en: "₹50,000 / year tuition + contingency",
      hi: "₹50,000 / वर्ष ट्यूशन एवं अध्ययन सहायता"
    },
    deadline: "2026-12-18",
    eligibleEducation: ["Diploma", "Undergraduate"],
    maxIncome: 800000,
    preferredTiers: ["Tier-2 City", "Tier-3/Rural Town"],
    desiredSkills: ["Core Engineering", "Merit Scholarship", "Python"],
    requiredCategories: [],
    preferredCategories: ["girl_student", "first_gen"],
    summary: {
      en: "Supports technical Diploma and Undergraduate students from families earning up to ₹8 Lakh/year, with dedicated seats for girl students.",
      hi: "₹8 लाख तक वार्षिक आय वाले परिवारों के डिप्लोमा व स्नातक तकनीकी छात्रों (विशेषकर छात्राओं) को आर्थिक सहायता।"
    },
    documents: [
      { id: "income_cert", en: "Family Income Certificate (Tehsildar)", hi: "पारिवारिक आय प्रमाणपत्र (तहसीलदार)" },
      { id: "marksheet", en: "Previous Year Marksheet", hi: "पिछले वर्ष की अंकतालिका (मार्कशीट)" },
      { id: "aadhaar", en: "Aadhaar Card (Linked to Bank)", hi: "आधार कार्ड (बैंक खाते से लिंक)" },
      { id: "bonafide", en: "College Bonafide & Fee Receipt", hi: "कॉलेज बोनाफाइड व शुल्क रसीद" }
    ]
  },
  {
    id: "aicte-saksham-pwd",
    category: "Scholarship",
    categoryHi: "छात्रवृत्ति",
    title: {
      en: "AICTE Saksham Scholarship for Divyangjan (PwD)",
      hi: "AICTE सक्षम दिव्यांगजन (PwD) छात्रवृत्ति"
    },
    organization: {
      en: "AICTE / Dept. of Empowerment of Persons with Disabilities",
      hi: "AICTE / दिव्यांगजन सशक्तिकरण विभाग"
    },
    award: {
      en: "₹50,000 / year + assistive device support",
      hi: "₹50,000 / वर्ष + सहायक उपकरण सहायता"
    },
    deadline: "2026-12-22",
    eligibleEducation: ["Diploma", "Undergraduate"],
    maxIncome: 800000,
    preferredTiers: ["Tier-1 Metro", "Tier-2 City", "Tier-3/Rural Town"],
    desiredSkills: ["Core Engineering", "Merit Scholarship", "Web Development", "Design"],
    requiredCategories: ["pwd"],
    preferredCategories: [],
    summary: {
      en: "Dedicated financial support for differently-abled students (≥40% disability) pursuing AICTE-approved technical Diploma or Degree courses.",
      hi: "40% या अधिक दिव्यांगता वाले तकनीकी डिप्लोमा एवं स्नातक छात्रों को प्रत्येक वर्ष ₹50,000 की सुनिश्चित सहायता।"
    },
    documents: [
      { id: "udid_cert", en: "UDID Card / Disability Certificate (≥40%)", hi: "UDID कार्ड / दिव्यांगता प्रमाणपत्र (≥40%)" },
      { id: "income_cert", en: "Family Income Certificate (≤ ₹8 Lakh)", hi: "पारिवारिक आय प्रमाणपत्र (≤ ₹8 लाख)" },
      { id: "marksheet", en: "Class 10 / 12 / Diploma Marksheet", hi: "कक्षा 10 / 12 / डिप्लोमा अंकतालिका" },
      { id: "aadhaar", en: "Aadhaar & Bank Passbook", hi: "आधार एवं बैंक पासबुक" }
    ]
  },
  {
    id: "pmss-army-defence-scholarship",
    category: "Scholarship",
    categoryHi: "छात्रवृत्ति",
    title: {
      en: "PM's Scholarship Scheme (PMSS) — Army & Defence Wards",
      hi: "प्रधानमंत्री छात्रवृत्ति योजना (PMSS) — सैन्य एवं रक्षा परिवार"
    },
    organization: {
      en: "Kendriya Sainik Board (Ministry of Defence)",
      hi: "केंद्रीय सैनिक बोर्ड (रक्षा मंत्रालय)"
    },
    award: {
      en: "₹30,000–₹36,000 / year throughout degree",
      hi: "₹30,000–₹36,000 / वर्ष (पूर्ण डिग्री अवधि)"
    },
    deadline: "2026-12-30",
    eligibleEducation: ["Undergraduate", "Postgraduate"],
    maxIncome: null,
    preferredTiers: ["Tier-1 Metro", "Tier-2 City", "Tier-3/Rural Town"],
    desiredSkills: ["Core Engineering", "Merit Scholarship", "Public Speaking", "Research"],
    requiredCategories: ["army_family"],
    preferredCategories: ["girl_student"],
    summary: {
      en: "Supports dependent wards & widows of Ex-Servicemen, Army, Navy, Air Force, and Coast Guard personnel in professional degree courses.",
      hi: "भारतीय थल सेना, नौसेना, वायु सेना एवं भूतपूर्व सैनिकों के आश्रित छात्रों को व्यावसायिक स्नातक व स्नातकोत्तर पढ़ाई हेतु छात्रवृत्ति।"
    },
    documents: [
      { id: "esm_cert", en: "Ex-Servicemen / Armed Forces Dependent Certificate", hi: "भूतपूर्व सैनिक / सैन्य आश्रित प्रमाणपत्र" },
      { id: "ppo_book", en: "PPO / Discharge Book Copy", hi: "PPO / डिस्चार्ज बुक की प्रति" },
      { id: "marksheet", en: "Qualifying Exam Marksheet (≥60%)", hi: "पिछली परीक्षा अंकतालिका (≥60%)" },
      { id: "bonafide", en: "College Bonafide Certificate", hi: "कॉलेज बोनाफाइड प्रमाणपत्र" }
    ]
  },
  {
    id: "nhfdc-pwd-trust-scholarship",
    category: "Scholarship",
    categoryHi: "छात्रवृत्ति",
    title: {
      en: "NHFDC Trust Fund Scholarship for Students with Disabilities",
      hi: "NHFDC ट्रस्ट फंड दिव्यांग छात्रवृत्ति"
    },
    organization: {
      en: "National Divyangjan Finance & Development Corp.",
      hi: "राष्ट्रीय दिव्यांगजन वित्त एवं विकास निगम"
    },
    award: {
      en: "₹25,000–₹50,000 + laptop/assistive software reimbursement",
      hi: "₹25,000–₹50,000 + लैपटॉप/सहायक उपकरण प्रतिपूर्ति"
    },
    deadline: "2027-01-18",
    eligibleEducation: ["Diploma", "Undergraduate", "Postgraduate"],
    maxIncome: 300000,
    preferredTiers: ["Tier-2 City", "Tier-3/Rural Town"],
    desiredSkills: ["Python", "Web Development", "Data Science", "Design", "Merit Scholarship"],
    requiredCategories: ["pwd"],
    preferredCategories: ["first_gen"],
    summary: {
      en: "Covers tuition, books, and assistive technology for low-income Divyangjan students pursuing professional or technical education.",
      hi: "कम आय वाले दिव्यांग छात्रों की तकनीकी शिक्षा, पुस्तकों और सहायक सॉफ्टवेयर/लैपटॉप के खर्च हेतु विशेष सहायता।"
    },
    documents: [
      { id: "udid_cert", en: "Disability Certificate / UDID Card", hi: "दिव्यांगता प्रमाणपत्र / UDID कार्ड" },
      { id: "income_cert", en: "Family Income Proof (≤ ₹3 Lakh)", hi: "पारिवारिक आय प्रमाणपत्र (≤ ₹3 लाख)" },
      { id: "aadhaar", en: "Aadhaar Card", hi: "आधार कार्ड" },
      { id: "fee_receipt", en: "Tuition Fee & Equipment Estimate", hi: "शुल्क रसीद व उपकरण अनुमान पत्र" }
    ]
  },
  {
    id: "foundation-merit-tech-grant",
    category: "Scholarship",
    categoryHi: "छात्रवृत्ति",
    title: {
      en: "Reliance & NSDC Future-Skills Undergraduate Scholarship",
      hi: "रिलायंस एवं NSDC फ्यूचर-स्किल्स स्नातक छात्रवृत्ति"
    },
    organization: {
      en: "Youth Futures India Alliance",
      hi: "यूथ फ्यूचर्स इंडिया अलायंस"
    },
    award: {
      en: "Up to ₹2,00,000 total support + career mentorship",
      hi: "₹2,00,000 तक की सहायता + करियर मेंटरशिप"
    },
    deadline: "2027-02-05",
    eligibleEducation: ["Undergraduate"],
    maxIncome: 500000,
    preferredTiers: ["Tier-2 City", "Tier-3/Rural Town"],
    desiredSkills: ["Python", "Data Science", "Web Development", "Merit Scholarship", "Public Speaking"],
    requiredCategories: [],
    preferredCategories: ["first_gen", "girl_student"],
    summary: {
      en: "Merit-cum-means scholarship for first-generation and low-income undergraduates building future-ready digital and leadership skills.",
      hi: "कम आय वाले स्नातक छात्रों के लिए डिजिटल और नेतृत्व कौशल विकास हेतु मेरिट-कम-मीन्स छात्रवृत्ति।"
    },
    documents: [
      { id: "income_cert", en: "Valid Family Income Certificate", hi: "वैध पारिवारिक आय प्रमाणपत्र" },
      { id: "marksheet", en: "Class 12 & Current Marksheet", hi: "कक्षा 12 एवं वर्तमान अंकतालिका" },
      { id: "aadhaar", en: "Aadhaar Card", hi: "आधार कार्ड" },
      { id: "resume", en: "Short Bio / Resume", hi: "संक्षिप्त बायो / रिज्यूमे" }
    ]
  },
  {
    id: "digital-india-civic-intern",
    category: "Internship",
    categoryHi: "इंटर्नशिप",
    title: {
      en: "Digital India & NIC Civic-Tech Summer Internship",
      hi: "डिजिटल इंडिया एवं NIC सिविक-टेक समर इंटर्नशिप"
    },
    organization: {
      en: "Ministry of Electronics & IT (MeitY)",
      hi: "इलेक्ट्रॉनिकी और सूचना प्रौद्योगिकी मंत्रालय (MeitY)"
    },
    award: {
      en: "₹12,000 / month stipend • Remote-friendly",
      hi: "₹12,000 / माह स्टाइपेंड • रिमोट सुविधा"
    },
    deadline: "2026-12-28",
    eligibleEducation: ["Diploma", "Undergraduate", "Postgraduate"],
    maxIncome: null,
    preferredTiers: ["Tier-1 Metro", "Tier-2 City", "Tier-3/Rural Town"],
    desiredSkills: ["Python", "Web Development", "Data Science", "Design"],
    requiredCategories: [],
    preferredCategories: ["pwd", "first_gen"],
    summary: {
      en: "Build public-service dashboards, accessibility tools, and low-bandwidth citizen portals with government engineering mentors.",
      hi: "सरकारी इंजीनियरिंग मेंटर्स के साथ जन-सेवा डैशबोर्ड और कम-इंटरनेट वाले पोर्टल बनाने का व्यावहारिक अनुभव।"
    },
    documents: [
      { id: "resume", en: "1-Page Resume / Project Links", hi: "1-पेज का रिज्यूमे / प्रोजेक्ट लिंक" },
      { id: "marksheet", en: "Latest Semester Marksheet", hi: "नवीनतम सेमेस्टर अंकतालिका" },
      { id: "aadhaar", en: "Aadhaar / Student College ID", hi: "आधार / कॉलेज पहचान पत्र" },
      { id: "noc", en: "Institute No-Objection Letter (NOC)", hi: "संस्थान अनापत्ति प्रमाणपत्र (NOC)" }
    ]
  },
  {
    id: "drdo-isro-defence-intern",
    category: "Internship",
    categoryHi: "इंटर्नशिप",
    title: {
      en: "DRDO & Defence-Tech Student Research Internship",
      hi: "DRDO एवं रक्षा-प्रौद्योगिकी छात्र रिसर्च इंटर्नशिप"
    },
    organization: {
      en: "Defence R&D Labs & Partner Universities",
      hi: "रक्षा अनुसंधान प्रयोगशालाएं एवं सहयोगी विश्वविद्यालय"
    },
    award: {
      en: "₹15,000 / month stipend + lab certificate",
      hi: "₹15,000 / माह स्टाइपेंड + लैब प्रमाणपत्र"
    },
    deadline: "2027-01-15",
    eligibleEducation: ["Undergraduate", "Postgraduate"],
    maxIncome: null,
    preferredTiers: ["Tier-1 Metro", "Tier-2 City", "Tier-3/Rural Town"],
    desiredSkills: ["Core Engineering", "Python", "Data Science", "Research"],
    requiredCategories: [],
    preferredCategories: ["army_family", "girl_student"],
    summary: {
      en: "Hands-on engineering, telemetry, and embedded systems research internship with preference slots for Defence/Army family students.",
      hi: "सैन्य परिवारों के छात्रों को प्राथमिकता के साथ एम्बेडेड सिस्टम, टेलीमेट्री और कोर इंजीनियरिंग में रिसर्च इंटर्नशिप।"
    },
    documents: [
      { id: "resume", en: "Technical CV & Mini-Project Summary", hi: "तकनीकी CV व मिनी-प्रोजेक्ट सारांश" },
      { id: "marksheet", en: "Semester Transcripts (≥65%)", hi: "सेमेस्टर अंकतालिका (≥65%)" },
      { id: "noc", en: "Department HOD Recommendation / NOC", hi: "विभागाध्यक्ष अनुशंसा / NOC" },
      { id: "id_proof", en: "Aadhaar / Defence Dependent ID (if applicable)", hi: "आधार / सैन्य आश्रित कार्ड (यदि लागू हो)" }
    ]
  },
  {
    id: "rural-tier3-innovation-fellowship",
    category: "Fellowship",
    categoryHi: "फ़ेलोशिप",
    title: {
      en: "Bharat Yuva Rural & Tier-3 Innovation Fellowship",
      hi: "भारत युवा ग्रामीण एवं टियर-3 नवाचार फ़ेलोशिप"
    },
    organization: {
      en: "Atal Innovation Mission & Social Alpha",
      hi: "अटल इनोवेशन मिशन एवं सोशल अल्फा"
    },
    award: {
      en: "₹25,000 prototype grant + 1:1 alumni mentorship",
      hi: "₹25,000 प्रोटोटाइप अनुदान + एलुमनाई मेंटरशिप"
    },
    deadline: "2027-01-12",
    eligibleEducation: ["School 9-12", "Diploma", "Undergraduate"],
    maxIncome: 600000,
    preferredTiers: ["Tier-2 City", "Tier-3/Rural Town"],
    desiredSkills: ["Design", "Public Speaking", "Web Development", "Core Engineering", "Research"],
    requiredCategories: [],
    preferredCategories: ["first_gen"],
    summary: {
      en: "Empowers students outside metro hubs to solve local agriculture, water, education, or healthcare problems with mentor backing.",
      hi: "महानगरों से बाहर के छात्रों को कृषि, जल, शिक्षा या स्वास्थ्य से जुड़ी स्थानीय समस्याओं का समाधान बनाने हेतु सहायता।"
    },
    documents: [
      { id: "aadhaar", en: "Aadhaar / School-College ID", hi: "आधार / स्कूल-कॉलेज आईडी" },
      { id: "income_cert", en: "Income Certificate (if applying for fee waiver)", hi: "आय प्रमाणपत्र (शुल्क छूट हेतु)" },
      { id: "idea_note", en: "300-Word Problem Idea Note (Hindi/English)", hi: "300 शब्दों का आइडिया नोट (हिंदी/अंग्रेज़ी)" }
    ]
  },
  {
    id: "inspire-manak-fellowship",
    category: "Fellowship",
    categoryHi: "फ़ेलोशिप",
    title: {
      en: "DST INSPIRE-MANAK Young Scientist Fellowship",
      hi: "DST इंस्पायर-मानक युवा वैज्ञानिक फ़ेलोशिप"
    },
    organization: {
      en: "Department of Science & Technology (Govt. of India)",
      hi: "विज्ञान और प्रौद्योगिकी विभाग (भारत सरकार)"
    },
    award: {
      en: "₹10,000 project award + National Exhibition entry",
      hi: "₹10,000 प्रोजेक्ट पुरस्कार + राष्ट्रीय प्रदर्शनी अवसर"
    },
    deadline: "2027-01-22",
    eligibleEducation: ["School 9-12"],
    maxIncome: null,
    preferredTiers: ["Tier-1 Metro", "Tier-2 City", "Tier-3/Rural Town"],
    desiredSkills: ["Research", "Merit Scholarship", "Python", "Core Engineering"],
    requiredCategories: [],
    preferredCategories: ["girl_student", "pwd"],
    summary: {
      en: "Designed for Class 9–12 students curious about science, coding, and grassroots inventions to showcase prototypes at district and national levels.",
      hi: "कक्षा 9–12 के जिज्ञासु छात्रों के लिए विज्ञान, कोडिंग और जमीनी आविष्कारों को राष्ट्रीय मंच पर लाने का अवसर।"
    },
    documents: [
      { id: "marksheet", en: "Class 8/9/10 Progress Report", hi: "कक्षा 8/9/10 की अंकतालिका" },
      { id: "aadhaar", en: "Student Aadhaar & Bank Passbook", hi: "छात्र का आधार व बैंक पासबुक" },
      { id: "school_rec", en: "School Principal Recommendation", hi: "प्रधानाचार्य का अनुशंसा पत्र" }
    ]
  },
  {
    id: "smart-india-prototype-grant",
    category: "Grant",
    categoryHi: "अनुदान / हैकाथॉन",
    title: {
      en: "Smart India Student Prototype & Civic Micro-Grant",
      hi: "स्मार्ट इंडिया छात्र प्रोटोटाइप एवं सिविक माइक्रो-ग्रांट"
    },
    organization: {
      en: "MoE Innovation Cell & NIDHI PRAYAS",
      hi: "शिक्षा मंत्रालय इनोवेशन सेल एवं NIDHI प्रयास"
    },
    award: {
      en: "Up to ₹1,00,000 hardware/cloud seed grant",
      hi: "₹1,00,000 तक प्रोटोटाइप व क्लाउड सीड ग्रांट"
    },
    deadline: "2027-02-14",
    eligibleEducation: ["School 9-12", "Diploma", "Undergraduate", "Postgraduate"],
    maxIncome: null,
    preferredTiers: ["Tier-1 Metro", "Tier-2 City", "Tier-3/Rural Town"],
    desiredSkills: ["Web Development", "Python", "Design", "Public Speaking", "Core Engineering"],
    requiredCategories: [],
    preferredCategories: ["pwd", "first_gen", "girl_student"],
    summary: {
      en: "Seed micro-grant for student teams building inclusive civic tools, assistive hardware, or low-bandwidth edtech prototypes.",
      hi: "समावेशी सिविक टूल्स, दिव्यांग-सहायक हार्डवेयर या कम-डेटा एडटेक प्रोटोटाइप बनाने वाले छात्रों के लिए सीड ग्रांट।"
    },
    documents: [
      { id: "idea_deck", en: "2-Page Prototype Pitch / Architecture Note", hi: "2-पेज प्रोटोटाइप पिच / आर्किटेक्चर नोट" },
      { id: "aadhaar", en: "Team Lead Aadhaar / College ID", hi: "टीम लीड का आधार / कॉलेज आईडी" },
      { id: "budget", en: "Simple Component / Cloud Cost Breakdown", hi: "उपकरण / क्लाउड खर्च का संक्षिप्त विवरण" }
    ]
  }
];

const DEFAULT_APP_PROGRESS = {
  "nsp-pragati-saksham": { status: "Saved", checkedDocs: ["aadhaar"] },
  "foundation-merit-tech-grant": { status: "Saved", checkedDocs: ["marksheet"] }
};

function ensureColumn(db, tableName, columnName, alterSql) {
  const cols = db.prepare(`PRAGMA table_info(${tableName})`).all();
  if (!cols.some((c) => c.name === columnName)) {
    db.exec(alterSql);
  }
}

function initDatabase(dbPath = path.join(__dirname, "pathbridge.db")) {
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      education_level TEXT NOT NULL,
      annual_income INTEGER NOT NULL,
      city_tier TEXT NOT NULL,
      skills_json TEXT NOT NULL,
      special_categories_json TEXT NOT NULL DEFAULT '[]',
      is_saved INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS opportunities (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      category_hi TEXT NOT NULL,
      title_json TEXT NOT NULL,
      organization_json TEXT NOT NULL,
      award_json TEXT NOT NULL,
      deadline TEXT NOT NULL,
      eligible_education_json TEXT NOT NULL,
      max_income INTEGER,
      preferred_tiers_json TEXT NOT NULL,
      desired_skills_json TEXT NOT NULL,
      required_categories_json TEXT NOT NULL DEFAULT '[]',
      preferred_categories_json TEXT NOT NULL DEFAULT '[]',
      summary_json TEXT NOT NULL,
      documents_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS applications (
      student_id TEXT NOT NULL,
      opportunity_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Saved',
      checked_docs_json TEXT NOT NULL DEFAULT '[]',
      applied_at TEXT,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (student_id, opportunity_id),
      FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS mentor_bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id TEXT NOT NULL,
      opportunity_id TEXT NOT NULL,
      slot TEXT NOT NULL,
      call_mode TEXT NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE
    );
  `);

  // Safe migrations for existing pathbridge.db files
  ensureColumn(
    db,
    "profiles",
    "special_categories_json",
    "ALTER TABLE profiles ADD COLUMN special_categories_json TEXT NOT NULL DEFAULT '[]';"
  );
  ensureColumn(
    db,
    "opportunities",
    "required_categories_json",
    "ALTER TABLE opportunities ADD COLUMN required_categories_json TEXT NOT NULL DEFAULT '[]';"
  );
  ensureColumn(
    db,
    "opportunities",
    "preferred_categories_json",
    "ALTER TABLE opportunities ADD COLUMN preferred_categories_json TEXT NOT NULL DEFAULT '[]';"
  );

  seedOpportunities(db);
  seedDefaultStudentState(db);
  return db;
}

function seedOpportunities(db) {
  const upsert = db.prepare(`
    INSERT INTO opportunities (
      id, category, category_hi, title_json, organization_json, award_json,
      deadline, eligible_education_json, max_income, preferred_tiers_json,
      desired_skills_json, required_categories_json, preferred_categories_json,
      summary_json, documents_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      category = excluded.category,
      category_hi = excluded.category_hi,
      title_json = excluded.title_json,
      organization_json = excluded.organization_json,
      award_json = excluded.award_json,
      deadline = excluded.deadline,
      eligible_education_json = excluded.eligible_education_json,
      max_income = excluded.max_income,
      preferred_tiers_json = excluded.preferred_tiers_json,
      desired_skills_json = excluded.desired_skills_json,
      required_categories_json = excluded.required_categories_json,
      preferred_categories_json = excluded.preferred_categories_json,
      summary_json = excluded.summary_json,
      documents_json = excluded.documents_json
  `);

  for (const opp of SEED_OPPORTUNITIES) {
    upsert.run(
      opp.id,
      opp.category,
      opp.categoryHi,
      JSON.stringify(opp.title),
      JSON.stringify(opp.organization),
      JSON.stringify(opp.award),
      opp.deadline,
      JSON.stringify(opp.eligibleEducation),
      opp.maxIncome,
      JSON.stringify(opp.preferredTiers),
      JSON.stringify(opp.desiredSkills),
      JSON.stringify(opp.requiredCategories || []),
      JSON.stringify(opp.preferredCategories || []),
      JSON.stringify(opp.summary),
      JSON.stringify(opp.documents)
    );
  }
}

function seedDefaultStudentState(db) {
  const existingProfile = db
    .prepare("SELECT id FROM profiles WHERE id = ?")
    .get(DEFAULT_STUDENT_ID);

  if (!existingProfile) {
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO profiles (id, full_name, education_level, annual_income, city_tier, skills_json, special_categories_json, is_saved, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)
    `).run(
      DEFAULT_STUDENT_ID,
      DEFAULT_PROFILE.fullName,
      DEFAULT_PROFILE.educationLevel,
      DEFAULT_PROFILE.annualIncome,
      DEFAULT_PROFILE.cityTier,
      JSON.stringify(DEFAULT_PROFILE.skills),
      JSON.stringify(DEFAULT_PROFILE.specialCategories),
      now
    );
  }

  const insertApp = db.prepare(`
    INSERT OR IGNORE INTO applications (student_id, opportunity_id, status, checked_docs_json, applied_at, updated_at)
    VALUES (?, ?, ?, ?, NULL, ?)
  `);

  const now = new Date().toISOString();
  for (const opp of SEED_OPPORTUNITIES) {
    const preset = DEFAULT_APP_PROGRESS[opp.id] || { status: "Saved", checkedDocs: [] };
    insertApp.run(
      DEFAULT_STUDENT_ID,
      opp.id,
      preset.status,
      JSON.stringify(preset.checkedDocs),
      now
    );
  }
}

function getProfile(db, studentId = DEFAULT_STUDENT_ID) {
  const row = db.prepare("SELECT * FROM profiles WHERE id = ?").get(studentId);
  if (!row) {
    return { profile: { ...DEFAULT_PROFILE }, profileSaved: false };
  }
  return {
    profileSaved: Boolean(row.is_saved),
    profile: {
      fullName: row.full_name,
      educationLevel: row.education_level,
      annualIncome: row.annual_income,
      cityTier: row.city_tier,
      skills: JSON.parse(row.skills_json),
      specialCategories: row.special_categories_json ? JSON.parse(row.special_categories_json) : []
    }
  };
}

function saveProfile(db, payload, isSaved = true, studentId = DEFAULT_STUDENT_ID) {
  const now = new Date().toISOString();
  const specialCats = Array.isArray(payload.specialCategories) ? payload.specialCategories : [];
  db.prepare(`
    INSERT INTO profiles (id, full_name, education_level, annual_income, city_tier, skills_json, special_categories_json, is_saved, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      full_name = excluded.full_name,
      education_level = excluded.education_level,
      annual_income = excluded.annual_income,
      city_tier = excluded.city_tier,
      skills_json = excluded.skills_json,
      special_categories_json = excluded.special_categories_json,
      is_saved = excluded.is_saved,
      updated_at = excluded.updated_at
  `).run(
    studentId,
    payload.fullName,
    payload.educationLevel,
    payload.annualIncome,
    payload.cityTier,
    JSON.stringify(payload.skills),
    JSON.stringify(specialCats),
    isSaved ? 1 : 0,
    now
  );
  return getProfile(db, studentId);
}

function listOpportunitiesWithState(db, studentId = DEFAULT_STUDENT_ID) {
  const oppRows = db.prepare("SELECT * FROM opportunities").all();
  const appRows = db
    .prepare("SELECT * FROM applications WHERE student_id = ?")
    .all(studentId);
  const bookingRows = db
    .prepare(`
      SELECT opportunity_id, slot, call_mode, note, created_at
      FROM mentor_bookings
      WHERE student_id = ?
      ORDER BY id DESC
    `)
    .all(studentId);

  const appByOpp = new Map(appRows.map((r) => [r.opportunity_id, r]));
  const latestBookingByOpp = new Map();
  for (const b of bookingRows) {
    if (!latestBookingByOpp.has(b.opportunity_id)) {
      latestBookingByOpp.set(b.opportunity_id, b);
    }
  }

  return oppRows.map((row) => {
    const app = appByOpp.get(row.id);
    const booking = latestBookingByOpp.get(row.id);
    return {
      id: row.id,
      category: row.category,
      categoryHi: row.category_hi,
      title: JSON.parse(row.title_json),
      organization: JSON.parse(row.organization_json),
      award: JSON.parse(row.award_json),
      deadline: row.deadline,
      eligibleEducation: JSON.parse(row.eligible_education_json),
      maxIncome: row.max_income,
      preferredTiers: JSON.parse(row.preferred_tiers_json),
      desiredSkills: JSON.parse(row.desired_skills_json),
      requiredCategories: row.required_categories_json ? JSON.parse(row.required_categories_json) : [],
      preferredCategories: row.preferred_categories_json ? JSON.parse(row.preferred_categories_json) : [],
      summary: JSON.parse(row.summary_json),
      documents: JSON.parse(row.documents_json),
      application: {
        status: app ? app.status : "Saved",
        checkedDocs: app ? JSON.parse(app.checked_docs_json) : [],
        appliedAt: app ? app.applied_at : null
      },
      mentorBooking: booking
        ? {
            slot: booking.slot,
            callMode: booking.call_mode,
            note: booking.note,
            createdAt: booking.created_at
          }
        : null
    };
  });
}

function updateCheckedDocs(db, opportunityId, checkedDocs, studentId = DEFAULT_STUDENT_ID) {
  const now = new Date().toISOString();
  const info = db
    .prepare(`
      UPDATE applications
      SET checked_docs_json = ?, updated_at = ?
      WHERE student_id = ? AND opportunity_id = ?
    `)
    .run(JSON.stringify(checkedDocs), now, studentId, opportunityId);

  return info.changes > 0;
}

function updateApplicationStatus(db, opportunityId, nextStatus, studentId = DEFAULT_STUDENT_ID) {
  const now = new Date().toISOString();
  const current = db
    .prepare("SELECT status, applied_at FROM applications WHERE student_id = ? AND opportunity_id = ?")
    .get(studentId, opportunityId);

  if (!current) return null;

  const appliedAt =
    nextStatus === "Applied" || nextStatus === "Under Review"
      ? current.applied_at || now
      : null;

  db.prepare(`
    UPDATE applications
    SET status = ?, applied_at = ?, updated_at = ?
    WHERE student_id = ? AND opportunity_id = ?
  `).run(nextStatus, appliedAt, now, studentId, opportunityId);

  return { status: nextStatus, appliedAt };
}

function createMentorBooking(db, { opportunityId, slot, callMode, note }, studentId = DEFAULT_STUDENT_ID) {
  const now = new Date().toISOString();
  const res = db
    .prepare(`
      INSERT INTO mentor_bookings (student_id, opportunity_id, slot, call_mode, note, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    .run(studentId, opportunityId, slot, callMode, note || "", now);

  return {
    id: Number(res.lastInsertRowid),
    opportunityId,
    slot,
    callMode,
    note: note || "",
    createdAt: now
  };
}

function resetDemoState(db, studentId = DEFAULT_STUDENT_ID) {
  db.prepare("DELETE FROM mentor_bookings WHERE student_id = ?").run(studentId);
  db.prepare("DELETE FROM applications WHERE student_id = ?").run(studentId);
  db.prepare("DELETE FROM profiles WHERE id = ?").run(studentId);
  seedDefaultStudentState(db);
}

module.exports = {
  DEFAULT_STUDENT_ID,
  initDatabase,
  getProfile,
  saveProfile,
  listOpportunitiesWithState,
  updateCheckedDocs,
  updateApplicationStatus,
  createMentorBooking,
  resetDemoState
};
