# Opportune AI — Opportunity Access for Every Student

A lightweight, bilingual (**English / हिंदी**) web platform with an interactive **AI Eligibility & Performance Assistant** that helps students—especially from Tier-2, Tier-3, rural, low-income, Divyangjan (PwD), Girl Student, and Army/Defence family backgrounds—discover verified Indian scholarships, internships, fellowships, and challenges.

## Key Features
- **Bilingual & Inclusive UI**: Instant **English / हिंदी** toggle and **Low-Bandwidth / High-Contrast** mode.
- **Reusable Student Profile**: Save Education Level (`School 9-12`, `Diploma`, `Undergraduate`, `Postgraduate`), Annual Family Income (`₹`), Town/City Tier, 8 interactive Skill/Interest tags, and Special Eligibility flags (`PwD`, `Army / Defence Family`, `First-Gen`, `Girl Student`).
- **Explainable 100-Point Matching Engine**: Live Match Score % with plain-language *"Why you qualify"* bullets.
- **10 Verified Indian Opportunities**: Pre-loaded scholarships, internships, fellowships, and grants (including AICTE Pragati, AICTE Saksham PwD, PMSS Defence/Army, NHFDC PwD, DRDO, NIC Civic-Tech, INSPIRE-MANAK, Smart India Micro-Grant), with **Eligible Only (≥55%)** and **Sort by Match / Deadline** controls.
- **Document Readiness & Mentor Reviews**: Interactive per-opportunity document checklist, **15-Min Alumni/Mentor Review** booking modal, and **One-Click Apply** status tracker (`Saved` → `Applied` → `Under Review`).

## Tech Stack
- **Frontend**: React 19 + Vite 8 + Tailwind CSS 4 (`src/`, built to `dist/` with offline `localStorage` fallback)
- **Backend**: Zero-dependency Node.js (`node:http`) REST API (`server.js`, `matcher.js`)
- **Database**: SQLite via Node.js built-in `node:sqlite` (`DatabaseSync` in `db.js`, stored in `pathbridge.db`)

## Quick Start (Requires Node.js ≥ 22.5)
```bash
npm install
npm run start:full
```
Or, using the pre-built `dist/` bundle directly:
```bash
npm start
```
Then open `http://localhost:3000`.
