/**
 * PathBridge SQLite Database Layer (using built-in node:sqlite)
 * Persists student profiles, 11 pre-loaded Indian opportunities (with document validity
 * notes & prep tips), application pipeline stages + notes, and mentor bookings.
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
    prepNotes: {
      expect: {
        en: "Apply via scholarships.gov.in (NSP OTR ID), followed by institute-level document verification before state nodal approval.",
        hi: "NSP पोर्टल (OTR ID) से आवेदन के बाद कॉलेज स्तर और फिर राज्य नोडल अधिकारी द्वारा दस्तावेज़ सत्यापन होता है।"
      },
      mistakes: {
        en: "Uploading an expired income certificate from a previous financial year, or submitting a bank account not seeded with Aadhaar (NPCI).",
        hi: "पिछले वित्तीय वर्ष का पुराना आय प्रमाणपत्र अपलोड करना या आधार-सीडेड (NPCI) बैंक खाता न देना।"
      }
    },
    documents: [
      {
        id: "income_cert",
        en: "Family Income Certificate (Tehsildar)",
        hi: "पारिवारिक आय प्रमाणपत्र (तहसीलदार)",
        note: {
          en: "Issued by Tehsildar/SDM for current Financial Year (Apr–Mar); income ≤ ₹8L.",
          hi: "तहसीलदार/SDM द्वारा वर्तमान वित्तीय वर्ष (अप्रैल–मार्च) का वैध प्रमाणपत्र।"
        }
      },
      {
        id: "marksheet",
        en: "Previous Year Marksheet",
        hi: "पिछले वर्ष की अंकतालिका (मार्कशीट)",
        note: {
          en: "Self-attested Class 12 or latest semester marksheet PDF (< 200 KB).",
          hi: "स्व-प्रमाणित कक्षा 12 या अंतिम सेमेस्टर मार्कशीट PDF (< 200 KB)।"
        }
      },
      {
        id: "aadhaar",
        en: "Aadhaar Card (Linked to Bank)",
        hi: "आधार कार्ड (बैंक खाते से लिंक)",
        note: {
          en: "Ensure Aadhaar is NPCI-mapped to your active savings account for DBT.",
          hi: "DBT भुगतान के लिए आधार का बैंक खाते से NPCI लिंक होना आवश्यक है।"
        }
      },
      {
        id: "bonafide",
        en: "College Bonafide & Fee Receipt",
        hi: "कॉलेज बोनाफाइड व शुल्क रसीद",
        note: {
          en: "Current-year bonafide signed by Principal/Registrar + admission fee receipt.",
          hi: "प्राचार्य/रजिस्ट्रार द्वारा हस्ताक्षरित वर्तमान वर्ष का बोनाफाइड व शुल्क रसीद।"
        }
      }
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
    prepNotes: {
      expect: {
        en: "All eligible AICTE-approved 1st-year Diploma/UG students with ≥40% UDID disability receive ₹50,000/year directly via DBT.",
        hi: "AICTE मान्यता प्राप्त कॉलेज में ≥40% दिव्यांगता वाले पात्र छात्रों को सीधे DBT से ₹50,000/वर्ष मिलते हैं।"
      },
      mistakes: {
        en: "Using a private doctor's note instead of a Government Medical Board / UDID certificate, or missing the college verification deadline.",
        hi: "सरकारी मेडिकल बोर्ड / UDID कार्ड की जगह निजी डॉक्टर का प्रमाणपत्र लगाना या कॉलेज वेरिफिकेशन चूकना।"
      }
    },
    documents: [
      {
        id: "udid_cert",
        en: "UDID Card / Disability Certificate (≥40%)",
        hi: "UDID कार्ड / दिव्यांगता प्रमाणपत्र (≥40%)",
        note: {
          en: "Issued by Govt Medical Board / Swavlamban UDID portal showing ≥40% disability.",
          hi: "सरकारी मेडिकल बोर्ड या स्वावलंबन UDID पोर्टल से ≥40% दिव्यांगता प्रमाणपत्र।"
        }
      },
      {
        id: "income_cert",
        en: "Family Income Certificate (≤ ₹8 Lakh)",
        hi: "पारिवारिक आय प्रमाणपत्र (≤ ₹8 लाख)",
        note: {
          en: "Current FY certificate from Tehsildar/Revenue Officer.",
          hi: "तहसीलदार/राजस्व अधिकारी द्वारा जारी वर्तमान वित्तीय वर्ष का प्रमाणपत्र।"
        }
      },
      {
        id: "marksheet",
        en: "Class 10 / 12 / Diploma Marksheet",
        hi: "कक्षा 10 / 12 / डिप्लोमा अंकतालिका",
        note: {
          en: "Clear scan of qualifying exam marksheet (no cropped corners).",
          hi: "योग्यता परीक्षा की स्पष्ट स्कैन की हुई अंकतालिका।"
        }
      },
      {
        id: "aadhaar",
        en: "Aadhaar & Bank Passbook",
        hi: "आधार एवं बैंक पासबुक",
        note: {
          en: "Student's own single-holder savings account with IFSC clearly visible.",
          hi: "छात्र का स्वयं का बैंक खाता और स्पष्ट IFSC कोड।"
        }
      }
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
    prepNotes: {
      expect: {
        en: "Online application at ksb.gov.in followed by Zila Sainik Board (ZSB) verification and annual renewal submission.",
        hi: "ksb.gov.in पर ऑनलाइन आवेदन के बाद जिला सैनिक बोर्ड (ZSB) द्वारा प्रमाणपत्र सत्यापन होता है।"
      },
      mistakes: {
        en: "Applying for distance/correspondence courses (only regular AICTE/UGC/MCI degree programs qualify) or unverified ZSB Annexure-1.",
        hi: "डिस्टेंस कोर्स के लिए आवेदन करना (केवल नियमित डिग्री मान्य है) या ZSB Annexure-1 पर मुहर न होना।"
      }
    },
    documents: [
      {
        id: "esm_cert",
        en: "Ex-Servicemen / Armed Forces Dependent Certificate",
        hi: "भूतपूर्व सैनिक / सैन्य आश्रित प्रमाणपत्र",
        note: {
          en: "Signed by Zila Sainik Board (ZSB) / Record Office in official Annexure-1 format.",
          hi: "जिला सैनिक बोर्ड (ZSB) / रिकॉर्ड ऑफिस से आधिकारिक Annexure-1 प्रारूप में।"
        }
      },
      {
        id: "ppo_book",
        en: "PPO / Discharge Book Copy",
        hi: "PPO / डिस्चार्ज बुक की प्रति",
        note: {
          en: "Pension Payment Order or Service Discharge Book clearly showing service number.",
          hi: "सर्विस नंबर के साथ PPO या डिस्चार्ज बुक की स्पष्ट प्रति।"
        }
      },
      {
        id: "marksheet",
        en: "Qualifying Exam Marksheet (≥60%)",
        hi: "पिछली परीक्षा अंकतालिका (≥60%)",
        note: {
          en: "Minimum 60% in Class 12 / Diploma / Graduation for first-time applicants.",
          hi: "प्रथम बार आवेदन हेतु 12वीं / डिप्लोमा / स्नातक में न्यूनतम 60% अंक।"
        }
      },
      {
        id: "bonafide",
        en: "College Bonafide Certificate",
        hi: "कॉलेज बोनाफाइड प्रमाणपत्र",
        note: {
          en: "Must mention regular full-time course name, year, and affiliation.",
          hi: "नियमित पूर्णकालिक पाठ्यक्रम का नाम, वर्ष व मान्यता स्पष्ट लिखी हो।"
        }
      }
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
    prepNotes: {
      expect: {
        en: "Quarterly selection cycles; covers non-refundable tuition plus a one-time assistive device/laptop reimbursement.",
        hi: "तिमाही चयन प्रक्रिया; इसमें ट्यूशन फीस के साथ एक बार सहायक उपकरण/लैपटॉप की प्रतिपूर्ति भी मिलती है।"
      },
      mistakes: {
        en: "Omitting GST invoice/quotation for assistive devices or submitting combined family income above ₹3 Lakh.",
        hi: "सहायक उपकरण का GST कोटेशन न लगाना या ₹3 लाख से अधिक आय प्रमाणपत्र देना।"
      }
    },
    documents: [
      {
        id: "udid_cert",
        en: "Disability Certificate / UDID Card",
        hi: "दिव्यांगता प्रमाणपत्र / UDID कार्ड",
        note: {
          en: "Valid UDID or State Medical Board certificate (≥40%).",
          hi: "वैध UDID या राज्य मेडिकल बोर्ड प्रमाणपत्र (≥40%)।"
        }
      },
      {
        id: "income_cert",
        en: "Family Income Proof (≤ ₹3 Lakh)",
        hi: "पारिवारिक आय प्रमाणपत्र (≤ ₹3 लाख)",
        note: {
          en: "Combined parents/guardian annual income certificate issued within 6 months.",
          hi: "माता-पिता की संयुक्त आय का 6 माह के भीतर जारी प्रमाणपत्र।"
        }
      },
      {
        id: "aadhaar",
        en: "Aadhaar Card",
        hi: "आधार कार्ड",
        note: {
          en: "Matched with bank account & college admission records.",
          hi: "बैंक खाते और कॉलेज प्रवेश विवरण से मेल खाता हुआ आधार।"
        }
      },
      {
        id: "fee_receipt",
        en: "Tuition Fee & Equipment Estimate",
        hi: "शुल्क रसीद व उपकरण अनुमान पत्र",
        note: {
          en: "Official college fee receipt + stamped vendor quote if requesting assistive gear.",
          hi: "आधिकारिक कॉलेज शुल्क रसीद + उपकरण हेतु विक्रेता कोटेशन।"
        }
      }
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
    prepNotes: {
      expect: {
        en: "Online aptitude test (basic quant, verbal, and digital logic) followed by document verification and a short video/bio review.",
        hi: "ऑनलाइन एप्टीट्यूड टेस्ट (गणित, तर्क व बेसिक डिजिटल) के बाद दस्तावेज़ सत्यापन होता है।"
      },
      mistakes: {
        en: "Writing AI-copied generic bios instead of sharing real personal obstacles, community context, and projects.",
        hi: "असली व्यक्तिगत कहानी और प्रोजेक्ट्स लिखने के बजाय कॉपी-पेस्ट बायो डालना।"
      }
    },
    documents: [
      {
        id: "income_cert",
        en: "Valid Family Income Certificate",
        hi: "वैध पारिवारिक आय प्रमाणपत्र",
        note: {
          en: "Latest FY income certificate or BPL/Ration Card if below ₹5 Lakh.",
          hi: "₹5 लाख से कम आय का नवीनतम प्रमाणपत्र या BPL/राशन कार्ड।"
        }
      },
      {
        id: "marksheet",
        en: "Class 12 & Current Marksheet",
        hi: "कक्षा 12 एवं वर्तमान अंकतालिका",
        note: {
          en: "Class 12 board marksheet + 1st/2nd semester grade card if available.",
          hi: "कक्षा 12 बोर्ड अंकतालिका व उपलब्ध सेमेस्टर ग्रेड कार्ड।"
        }
      },
      {
        id: "aadhaar",
        en: "Aadhaar Card",
        hi: "आधार कार्ड",
        note: {
          en: "Front & back PDF with clear DOB and address.",
          hi: "जन्मतिथि और पते के साथ आगे-पीछे का स्पष्ट स्कैन।"
        }
      },
      {
        id: "resume",
        en: "Short Bio / Resume",
        hi: "संक्षिप्त बायो / रिज्यूमे",
        note: {
          en: "1-page PDF highlighting 1–2 projects, volunteering, or school leadership.",
          hi: "1-पेज PDF जिसमें 1–2 प्रोजेक्ट्स या स्कूल/कॉलेज की उपलब्धियाँ हों।"
        }
      }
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
    prepNotes: {
      expect: {
        en: "Shortlisting based on 1–2 live GitHub/deployed projects + a 15-minute technical walkthrough call.",
        hi: "1–2 लाइव GitHub/प्रोजेक्ट लिंक और 15-मिनट की तकनीकी बातचीत के आधार पर चयन होता है।"
      },
      mistakes: {
        en: "Submitting broken Google Drive links without view permissions, or forgetting the college NOC letter.",
        hi: "बिना View एक्सेस वाले ड्राइव लिंक देना या कॉलेज NOC पत्र समय पर न बनवाना।"
      }
    },
    documents: [
      {
        id: "resume",
        en: "1-Page Resume / Project Links",
        hi: "1-पेज का रिज्यूमे / प्रोजेक्ट लिंक",
        note: {
          en: "Include working GitHub repo or live demo URLs; keep under 1 MB PDF.",
          hi: "चालू GitHub या लाइव डेमो लिंक के साथ 1-पेज PDF।"
        }
      },
      {
        id: "marksheet",
        en: "Latest Semester Marksheet",
        hi: "नवीनतम सेमेस्टर अंकतालिका",
        note: {
          en: "Consolidated or latest semester marksheet showing no active backlogs.",
          hi: "नवीनतम सेमेस्टर अंकतालिका (कॉलेज पोर्टल प्रिंट भी मान्य)।"
        }
      },
      {
        id: "aadhaar",
        en: "Aadhaar / Student College ID",
        hi: "आधार / कॉलेज पहचान पत्र",
        note: {
          en: "Valid college photo ID card for current academic session.",
          hi: "वर्तमान सत्र का वैध कॉलेज फोटो पहचान पत्र।"
        }
      },
      {
        id: "noc",
        en: "Institute No-Objection Letter (NOC)",
        hi: "संस्थान अनापत्ति प्रमाणपत्र (NOC)",
        note: {
          en: "Signed by TPO / HOD confirming availability for 8-week summer period.",
          hi: "TPO / HOD द्वारा हस्ताक्षरित 8-सप्ताह की इंटर्नशिप अनुमति।"
        }
      }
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
    prepNotes: {
      expect: {
        en: "Lab scientist reviews your core coursework & mini-project statement, followed by an interview on fundamentals.",
        hi: "लैब वैज्ञानिक आपके कोर्स और मिनी-प्रोजेक्ट के आधार पर बुनियादी तकनीकी साक्षात्कार लेते हैं।"
      },
      mistakes: {
        en: "Applying without HOD seal on NOC or listing skills without any mini-project proof.",
        hi: "NOC पर विभागाध्यक्ष की मुहर न होना या बिना किसी प्रोजेक्ट उदाहरण के कौशल लिखना।"
      }
    },
    documents: [
      {
        id: "resume",
        en: "Technical CV & Mini-Project Summary",
        hi: "तकनीकी CV व मिनी-प्रोजेक्ट सारांश",
        note: {
          en: "Highlight core subjects, lab tools (Python/MATLAB/CAD), and 1 mini-project.",
          hi: "मुख्य विषय, लैब टूल्स और कम से कम 1 मिनी-प्रोजेक्ट स्पष्ट लिखें।"
        }
      },
      {
        id: "marksheet",
        en: "Semester Transcripts (≥65%)",
        hi: "सेमेस्टर अंकतालिका (≥65%)",
        note: {
          en: "Aggregate ≥65% or 6.5 CGPA up to latest declared semester.",
          hi: "अंतिम घोषित सेमेस्टर तक न्यूनतम 65% या 6.5 CGPA।"
        }
      },
      {
        id: "noc",
        en: "Department HOD Recommendation / NOC",
        hi: "विभागाध्यक्ष अनुशंसा / NOC",
        note: {
          en: "Printed on college letterhead with official department stamp.",
          hi: "कॉलेज लेटरहेड पर विभाग की मुहर सहित अनुशंसा पत्र।"
        }
      },
      {
        id: "id_proof",
        en: "Aadhaar / Defence Dependent ID (if applicable)",
        hi: "आधार / सैन्य आश्रित कार्ड (यदि लागू हो)",
        note: {
          en: "Attach Defence Dependent Card along with Aadhaar if claiming priority.",
          hi: "प्राथमिकता के लिए आधार के साथ सैन्य आश्रित कार्ड संलग्न करें।"
        }
      }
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
    prepNotes: {
      expect: {
        en: "Evaluators value clarity on a real local problem from your town/village over flashy jargon; Hindi & English entries are graded equally.",
        hi: "मूल्यांकनकर्ता आपके गाँव/शहर की वास्तविक समस्या की समझ को महत्व देते हैं; हिंदी और अंग्रेज़ी दोनों समान मान्य हैं।"
      },
      mistakes: {
        en: "Writing vague 2-line ideas without explaining who faces the problem and how your ₹25k prototype helps.",
        hi: "बिना लाभार्थी और ₹25k उपयोग बताए केवल 2 पंक्तियों का अधूरा आइडिया लिखना।"
      }
    },
    documents: [
      {
        id: "aadhaar",
        en: "Aadhaar / School-College ID",
        hi: "आधार / स्कूल-कॉलेज आईडी",
        note: {
          en: "Shows current hometown/district address and institution.",
          hi: "वर्तमान शहर/ज़िले का पता और स्कूल-कॉलेज आईडी।"
        }
      },
      {
        id: "income_cert",
        en: "Income Certificate (if applying for fee waiver)",
        hi: "आय प्रमाणपत्र (शुल्क छूट हेतु)",
        note: {
          en: "Required only if claiming travel/bootcamp stipend waiver (≤ ₹6L).",
          hi: "केवल यात्रा/बूटकैंप सहायता लेने पर आवश्यक (≤ ₹6 लाख)।"
        }
      },
      {
        id: "idea_note",
        en: "300-Word Problem Idea Note (Hindi/English)",
        hi: "300 शब्दों का आइडिया नोट (हिंदी/अंग्रेज़ी)",
        note: {
          en: "Structure: (1) Local problem, (2) Who it affects, (3) Your simple solution.",
          hi: "क्रम: (1) स्थानीय समस्या, (2) किसे लाभ होगा, (3) आपका सरल समाधान।"
        }
      }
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
    prepNotes: {
      expect: {
        en: "School nominates up to 5 original ideas on the E-MIAS portal; selected students get ₹10,000 to build a working model for District Exhibition.",
        hi: "स्कूल E-MIAS पोर्टल पर आइडिया भेजता है; चयनित छात्रों को मॉडल बनाने के लिए ₹10,000 मिलते हैं।"
      },
      mistakes: {
        en: "Submitting textbook science fair models (e.g., volcano) instead of original daily-life problem-solving ideas.",
        hi: "किताबी पुराने मॉडल (जैसे ज्वालामुखी) भेजना; नया व उपयोगी आइडिया चुनें।"
      }
    },
    documents: [
      {
        id: "marksheet",
        en: "Class 8/9/10 Progress Report",
        hi: "कक्षा 8/9/10 की अंकतालिका",
        note: {
          en: "Attested by school science teacher or Principal.",
          hi: "स्कूल के विज्ञान शिक्षक या प्रधानाचार्य द्वारा प्रमाणित।"
        }
      },
      {
        id: "aadhaar",
        en: "Student Aadhaar & Bank Passbook",
        hi: "छात्र का आधार व बैंक पासबुक",
        note: {
          en: "Student's own or joint minor bank account with parent.",
          hi: "छात्र का स्वयं का या अभिभावक के साथ संयुक्त बैंक खाता।"
        }
      },
      {
        id: "school_rec",
        en: "School Principal Recommendation",
        hi: "प्रधानाचार्य का अनुशंसा पत्र",
        note: {
          en: "School UDISE code + Principal sign for E-MIAS nomination.",
          hi: "E-MIAS नामांकन हेतु स्कूल UDISE कोड व प्रधानाचार्य के हस्ताक्षर।"
        }
      }
    ]
  },
  {
    id: "smart-india-prototype-grant",
    category: "Grant",
    categoryHi: "अनुदान",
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
    prepNotes: {
      expect: {
        en: "Short 2-page pitch screening followed by a 10-minute online demo of your wireframe or working MVP.",
        hi: "2-पेज पिच की जांच के बाद आपके वायरफ्रेम या वर्किंग MVP का 10-मिनट का ऑनलाइन डेमो होता है।"
      },
      mistakes: {
        en: "Listing unrealistic ₹1L budgets without itemizing components, cloud credits, or user testing milestones.",
        hi: "बिना वास्तविक खर्च विभाजन के ₹1 लाख का अनुमान देना।"
      }
    },
    documents: [
      {
        id: "idea_deck",
        en: "2-Page Prototype Pitch / Architecture Note",
        hi: "2-पेज प्रोटोटाइप पिच / आर्किटेक्चर नोट",
        note: {
          en: "PDF showing problem, simple architecture diagram, and screenshots.",
          hi: "समस्या, सरल आर्किटेक्चर और स्क्रीनशॉट्स के साथ PDF।"
        }
      },
      {
        id: "aadhaar",
        en: "Team Lead Aadhaar / College ID",
        hi: "टीम लीड का आधार / कॉलेज आईडी",
        note: {
          en: "Required for milestone disbursement to lead student.",
          hi: "अनुदान राशि के लिए टीम लीड का वैध पहचान पत्र।"
        }
      },
      {
        id: "budget",
        en: "Simple Component / Cloud Cost Breakdown",
        hi: "उपकरण / क्लाउड खर्च का संक्षिप्त विवरण",
        note: {
          en: "Table listing sensors/servers/testing costs in INR.",
          hi: "सेंसर/सर्वर/परीक्षण खर्च की रुपये (₹) में संक्षिप्त तालिका।"
        }
      }
    ]
  },
  {
    id: "sih-civic-innovation-challenge",
    category: "Challenge",
    categoryHi: "हैकाथॉन / चैलेंज",
    title: {
      en: "Bharat Civic-Tech & Accessibility Hackathon Challenge",
      hi: "भारत सिविक-टेक एवं सुगम्यता हैकाथॉन चैलेंज"
    },
    organization: {
      en: "NERDS Room × AICTE Innovation Hub",
      hi: "NERDS रूम × AICTE इनोवेशन हब"
    },
    award: {
      en: "₹75,000 cash prize + fast-track incubation",
      hi: "₹75,000 नकद पुरस्कार + इनक्यूबेशन अवसर"
    },
    deadline: "2026-12-20",
    eligibleEducation: ["Diploma", "Undergraduate", "Postgraduate"],
    maxIncome: null,
    preferredTiers: ["Tier-1 Metro", "Tier-2 City", "Tier-3/Rural Town"],
    desiredSkills: ["Web Development", "Python", "Design", "Public Speaking", "Data Science"],
    requiredCategories: [],
    preferredCategories: ["pwd", "army_family", "first_gen"],
    summary: {
      en: "National 36-hour product challenge inviting student builders to create low-bandwidth, regional-language public utility apps.",
      hi: "कम इंटरनेट और क्षेत्रीय भाषाओं में चलने वाले जन-उपयोगी वेब/मोबाइल समाधान बनाने के लिए राष्ट्रीय हैकाथॉन।"
    },
    prepNotes: {
      expect: {
        en: "Round 1: Submit PPT + repo link; Round 2: Live 5-minute product demo before industry & alumni judges.",
        hi: "राउंड 1: PPT + कोड लिंक जमा करें; राउंड 2: जजों के सामने 5-मिनट का लाइव डेमो।"
      },
      mistakes: {
        en: "Spending 90% of pitch time on slides instead of showing a live working prototype and real user impact.",
        hi: "सिर्फ़ स्लाइड्स दिखाने के बजाय एक चलता हुआ लाइव डेमो ज़रूर दिखाएँ।"
      }
    },
    documents: [
      {
        id: "pitch_ppt",
        en: "6-Slide Solution PPT (PDF/PPTX)",
        hi: "6-स्लाइड समाधान PPT (PDF/PPTX)",
        note: {
          en: "Cover problem, solution, tech stack, and low-bandwidth accessibility.",
          hi: "समस्या, समाधान, टेक स्टैक और कम-डेटा उपयोगिता को शामिल करें।"
        }
      },
      {
        id: "github_repo",
        en: "Public GitHub Repository + Live Demo URL",
        hi: "पब्लिक GitHub रिपॉज़िटरी + लाइव डेमो लिंक",
        note: {
          en: "Include a clear README with setup commands and screenshots.",
          hi: "स्पष्ट README और चलाने के निर्देश शामिल करें।"
        }
      },
      {
        id: "aadhaar",
        en: "Student College ID Card",
        hi: "छात्र कॉलेज पहचान पत्र",
        note: {
          en: "Valid for team verification at finale.",
          hi: "फाइनल चरण में टीम सत्यापन के लिए मान्य।"
        }
      }
    ]
  }
];

const DEFAULT_APP_PROGRESS = {
  "nsp-pragati-saksham": { status: "Saved", checkedDocs: ["aadhaar"], note: "" },
  "foundation-merit-tech-grant": { status: "Saved", checkedDocs: ["marksheet"], note: "" }
};

function buildVideoGuide(opp) {
  const query = encodeURIComponent(`${opp.title.en} how to apply step by step`);
  return {
    duration: "2:15",
    youtubeSearchUrl: `https://www.youtube.com/results?search_query=${query}`,
    title: {
      en: `Step-by-Step Guide: ${opp.title.en}`,
      hi: `आवेदन वीडियो गाइड: ${opp.title.hi}`
    },
    steps: [
      {
        time: "0:00",
        en: `Check eligibility & ${opp.documents[0]?.en || "primary document"} format before starting.`,
        hi: `आवेदन शुरू करने से पहले पात्रता और ${opp.documents[0]?.hi || "मुख्य दस्तावेज़"} जांचें।`
      },
      {
        time: "0:45",
        en: `Fill profile details on ${opp.organization.en} portal & upload scanned PDFs (< 200 KB).`,
        hi: `${opp.organization.hi} पोर्टल पर प्रोफ़ाइल भरें और स्पष्ट PDF अपलोड करें।`
      },
      {
        time: "1:35",
        en: opp.prepNotes?.expect?.en || "Verify submission receipt and track review status.",
        hi: opp.prepNotes?.expect?.hi || "आवेदन रसीद सेव करें और स्थिति ट्रैक करें।"
      }
    ]
  };
}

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
      prep_notes_json TEXT NOT NULL DEFAULT '{}',
      video_guide_json TEXT NOT NULL DEFAULT '{}',
      documents_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS applications (
      student_id TEXT NOT NULL,
      opportunity_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Saved',
      checked_docs_json TEXT NOT NULL DEFAULT '[]',
      note TEXT NOT NULL DEFAULT '',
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
  ensureColumn(
    db,
    "opportunities",
    "prep_notes_json",
    "ALTER TABLE opportunities ADD COLUMN prep_notes_json TEXT NOT NULL DEFAULT '{}';"
  );
  ensureColumn(
    db,
    "opportunities",
    "video_guide_json",
    "ALTER TABLE opportunities ADD COLUMN video_guide_json TEXT NOT NULL DEFAULT '{}';"
  );
  ensureColumn(
    db,
    "applications",
    "note",
    "ALTER TABLE applications ADD COLUMN note TEXT NOT NULL DEFAULT '';"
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
      summary_json, prep_notes_json, video_guide_json, documents_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
      prep_notes_json = excluded.prep_notes_json,
      video_guide_json = excluded.video_guide_json,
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
      JSON.stringify(opp.prepNotes || {}),
      JSON.stringify(opp.videoGuide || buildVideoGuide(opp)),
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
    INSERT OR IGNORE INTO applications (student_id, opportunity_id, status, checked_docs_json, note, applied_at, updated_at)
    VALUES (?, ?, ?, ?, ?, NULL, ?)
  `);

  const now = new Date().toISOString();
  for (const opp of SEED_OPPORTUNITIES) {
    const preset = DEFAULT_APP_PROGRESS[opp.id] || { status: "Saved", checkedDocs: [], note: "" };
    insertApp.run(
      DEFAULT_STUDENT_ID,
      opp.id,
      preset.status,
      JSON.stringify(preset.checkedDocs),
      preset.note || "",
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
      prepNotes: row.prep_notes_json ? JSON.parse(row.prep_notes_json) : {},
      videoGuide: row.video_guide_json ? JSON.parse(row.video_guide_json) : {},
      documents: JSON.parse(row.documents_json),
      application: {
        status: app ? app.status : "Saved",
        checkedDocs: app ? JSON.parse(app.checked_docs_json) : [],
        note: app && app.note ? app.note : "",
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

function updateApplicationStatus(db, opportunityId, nextStatus, noteUpdate = undefined, studentId = DEFAULT_STUDENT_ID) {
  const now = new Date().toISOString();
  const current = db
    .prepare("SELECT status, note, applied_at FROM applications WHERE student_id = ? AND opportunity_id = ?")
    .get(studentId, opportunityId);

  if (!current) return null;

  const finalStatus = nextStatus || current.status;
  const finalNote = typeof noteUpdate === "string" ? noteUpdate : current.note || "";
  const isAppliedStage =
    finalStatus === "Applied" || finalStatus === "Under Review" || finalStatus === "Selected";
  const appliedAt = isAppliedStage ? current.applied_at || now : current.applied_at;

  db.prepare(`
    UPDATE applications
    SET status = ?, note = ?, applied_at = ?, updated_at = ?
    WHERE student_id = ? AND opportunity_id = ?
  `).run(finalStatus, finalNote, appliedAt, now, studentId, opportunityId);

  return { status: finalStatus, note: finalNote, appliedAt };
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
