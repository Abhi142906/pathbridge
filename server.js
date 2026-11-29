/**
 * PathBridge REST API & Static Server (Zero external dependencies)
 * Serves the single-file frontend (index.html) and exposes REST endpoints
 * backed by SQLite (pathbridge.db via node:sqlite).
 */

const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const { URL } = require("node:url");

const {
  initDatabase,
  getProfile,
  saveProfile,
  listOpportunitiesWithState,
  updateCheckedDocs,
  updateApplicationStatus,
  createMentorBooking,
  resetDemoState
} = require("./db");
const { evaluateOpportunity } = require("./matcher");
const { generateAssistantReply } = require("./assistant");

const VALID_EDUCATION = new Set(["School 9-12", "Diploma", "Undergraduate", "Postgraduate"]);
const VALID_TIERS = new Set(["Tier-1 Metro", "Tier-2 City", "Tier-3/Rural Town"]);
const VALID_SPECIAL_CATEGORIES = new Set(["pwd", "army_family", "first_gen", "girl_student"]);
const VALID_STATUSES = new Set(["Saved", "Docs Ready", "Applied", "Under Review", "Selected"]);

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (chunks.length === 0) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf-8")));
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function validateProfilePayload(body) {
  const fullName = String(body.fullName ?? "").trim() || "Student";
  const educationLevel = String(body.educationLevel ?? "");
  const cityTier = String(body.cityTier ?? "");
  const annualIncome = Math.max(0, Math.round(Number(body.annualIncome) || 0));
  const skills = Array.isArray(body.skills)
    ? body.skills.filter((s) => typeof s === "string").slice(0, 20)
    : [];
  const specialCategories = Array.isArray(body.specialCategories)
    ? body.specialCategories.filter((c) => typeof c === "string" && VALID_SPECIAL_CATEGORIES.has(c))
    : [];

  if (!VALID_EDUCATION.has(educationLevel)) {
    return {
      error: "Invalid educationLevel. Expected School 9-12, Diploma, Undergraduate, or Postgraduate."
    };
  }
  if (!VALID_TIERS.has(cityTier)) {
    return { error: "Invalid cityTier. Expected Tier-1 Metro, Tier-2 City, or Tier-3/Rural Town." };
  }

  return {
    data: { fullName, educationLevel, annualIncome, cityTier, skills, specialCategories }
  };
}

function buildScoredSnapshot(db, lang = "en", category = "all") {
  const { profile, profileSaved } = getProfile(db);
  const allOpps = listOpportunitiesWithState(db);

  const scoredAll = allOpps.map((opp) => ({
    ...opp,
    evalResult: evaluateOpportunity(opp, profile, lang)
  }));

  const eligibleMatches = scoredAll.filter((o) => o.evalResult.score >= 55).length;
  const docsReadyCount = scoredAll.filter((o) => o.application.status === "Docs Ready").length;
  const applicationsCompleted = scoredAll.filter((o) =>
    ["Applied", "Under Review", "Selected"].includes(o.application.status)
  ).length;
  const underReviewCount = scoredAll.filter((o) => o.application.status === "Under Review").length;
  const selectedCount = scoredAll.filter((o) => o.application.status === "Selected").length;

  const filtered = scoredAll
    .filter((o) => category === "all" || o.category === category)
    .sort((a, b) => b.evalResult.score - a.evalResult.score);

  return {
    profile,
    profileSaved,
    opportunities: filtered,
    metrics: {
      totalOpportunities: scoredAll.length,
      eligibleMatches,
      docsReadyCount,
      applicationsCompleted,
      underReviewCount,
      selectedCount
    }
  };
}

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon"
};

function createAppServer(db) {
  const distDir = path.join(__dirname, "dist");
  const distIndexPath = path.join(distDir, "index.html");
  const rootIndexPath = path.join(__dirname, "index.html");

  return http.createServer(async (req, res) => {
    if (req.method === "OPTIONS") {
      res.writeHead(204, {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type"
      });
      return res.end();
    }

    const url = new URL(req.url, "http://localhost");
    const pathname = url.pathname;
    const lang = url.searchParams.get("lang") === "hi" ? "hi" : "en";

    try {
      // Serve Built Vite Frontend (or root index.html fallback)
      if (req.method === "GET" && !pathname.startsWith("/api/")) {
        const useDist = fs.existsSync(distIndexPath);
        if (useDist) {
          const safeRel = path.normalize(pathname === "/" ? "/index.html" : pathname).replace(/^(\.\.[/\\])+/, "");
          const candidatePath = path.join(distDir, safeRel);
          if (candidatePath.startsWith(distDir) && fs.existsSync(candidatePath) && fs.statSync(candidatePath).isFile()) {
            const ext = path.extname(candidatePath).toLowerCase();
            res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
            return res.end(fs.readFileSync(candidatePath));
          }
          if (pathname === "/" || pathname === "/index.html") {
            res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
            return res.end(fs.readFileSync(distIndexPath, "utf-8"));
          }
        } else if (pathname === "/" || pathname === "/index.html") {
          const html = fs.readFileSync(rootIndexPath, "utf-8");
          res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
          return res.end(html);
        }
      }

      // Health Check
      if (req.method === "GET" && pathname === "/api/health") {
        return sendJson(res, 200, { ok: true, service: "Opportune AI API", database: "sqlite" });
      }

      // Opportune AI Assistant endpoint (analyzes eligibility & performance)
      if (req.method === "POST" && pathname === "/api/assistant") {
        const body = await readJsonBody(req);
        const question = String(body.question ?? "");
        const opportunityId = body.opportunityId ? String(body.opportunityId) : null;
        const { profile } = getProfile(db);
        const effectiveProfile = body.profile
          ? validateProfilePayload(body.profile).data || profile
          : profile;
        const opportunities = listOpportunitiesWithState(db);
        const reply = generateAssistantReply({
          question,
          profile: effectiveProfile,
          opportunities,
          opportunityId,
          lang
        });
        return sendJson(res, 200, { ok: true, reply });
      }

      // Bootstrap full initial state
      if (req.method === "GET" && pathname === "/api/bootstrap") {
        const category = url.searchParams.get("category") || "all";
        return sendJson(res, 200, buildScoredSnapshot(db, lang, category));
      }

      // Save or update Student Profile
      if (req.method === "PUT" && pathname === "/api/profile") {
        const body = await readJsonBody(req);
        const { data, error } = validateProfilePayload(body);
        if (error) return sendJson(res, 400, { error });

        const isSaved = body.profileSaved !== false;
        saveProfile(db, data, isSaved);
        return sendJson(res, 200, buildScoredSnapshot(db, lang));
      }

      // List ranked opportunities
      if (req.method === "GET" && pathname === "/api/opportunities") {
        const category = url.searchParams.get("category") || "all";
        return sendJson(res, 200, buildScoredSnapshot(db, lang, category));
      }

      // Update Document Readiness Checklist
      const docMatch = pathname.match(/^\/api\/opportunities\/([^/]+)\/documents$/);
      if (req.method === "PATCH" && docMatch) {
        const oppId = decodeURIComponent(docMatch[1]);
        const body = await readJsonBody(req);
        if (!Array.isArray(body.checkedDocs)) {
          return sendJson(res, 400, { error: "checkedDocs must be an array of document IDs." });
        }
        const checkedDocs = body.checkedDocs.filter((d) => typeof d === "string");
        const updated = updateCheckedDocs(db, oppId, checkedDocs);
        if (!updated) return sendJson(res, 404, { error: "Opportunity not found." });
        return sendJson(res, 200, { ok: true, opportunityId: oppId, checkedDocs });
      }

      // One-Click Apply with Saved Profile
      const applyMatch = pathname.match(/^\/api\/opportunities\/([^/]+)\/apply$/);
      if (req.method === "POST" && applyMatch) {
        const oppId = decodeURIComponent(applyMatch[1]);
        const body = await readJsonBody(req);

        // Optionally persist latest profile fields on One-Click Apply
        if (body.profile) {
          const { data, error } = validateProfilePayload(body.profile);
          if (error) return sendJson(res, 400, { error });
          saveProfile(db, data, true);
        } else {
          const current = getProfile(db);
          if (!current.profileSaved) {
            saveProfile(db, current.profile, true);
          }
        }

        const result = updateApplicationStatus(db, oppId, "Applied");
        if (!result) return sendJson(res, 404, { error: "Opportunity not found." });
        return sendJson(res, 200, {
          ok: true,
          opportunityId: oppId,
          application: result,
          ...buildScoredSnapshot(db, lang)
        });
      }

      // Update Application Pipeline Status (Saved -> Docs Ready -> Applied -> Under Review -> Selected) & Note
      const statusMatch = pathname.match(/^\/api\/opportunities\/([^/]+)\/status$/);
      if (req.method === "PATCH" && statusMatch) {
        const oppId = decodeURIComponent(statusMatch[1]);
        const body = await readJsonBody(req);
        const nextStatus = body.status !== undefined ? String(body.status) : null;
        const noteUpdate = typeof body.note === "string" ? body.note.slice(0, 400) : undefined;

        if (nextStatus !== null && !VALID_STATUSES.has(nextStatus)) {
          return sendJson(res, 400, {
            error: "Invalid status. Expected Saved, Docs Ready, Applied, Under Review, or Selected."
          });
        }

        const opps = listOpportunitiesWithState(db);
        const target = opps.find((o) => o.id === oppId);
        if (!target) return sendJson(res, 404, { error: "Opportunity not found." });

        const result = updateApplicationStatus(db, oppId, nextStatus, noteUpdate);
        return sendJson(res, 200, {
          ok: true,
          opportunityId: oppId,
          application: result,
          ...buildScoredSnapshot(db, lang)
        });
      }

      // Book 15-Min Alumni / Mentor Review
      if (req.method === "POST" && pathname === "/api/mentor-bookings") {
        const body = await readJsonBody(req);
        const opportunityId = String(body.opportunityId ?? "").trim();
        const slot = String(body.slot ?? "").trim();
        const callMode = String(body.callMode ?? "").trim();
        const note = String(body.note ?? "").trim();

        if (!opportunityId || !slot || !callMode) {
          return sendJson(res, 400, { error: "opportunityId, slot, and callMode are required." });
        }

        const opps = listOpportunitiesWithState(db);
        if (!opps.some((o) => o.id === opportunityId)) {
          return sendJson(res, 404, { error: "Opportunity not found." });
        }

        const booking = createMentorBooking(db, { opportunityId, slot, callMode, note });
        return sendJson(res, 201, { ok: true, booking });
      }

      // Reset Demo State
      if (req.method === "POST" && pathname === "/api/reset") {
        resetDemoState(db);
        return sendJson(res, 200, buildScoredSnapshot(db, lang));
      }

      return sendJson(res, 404, { error: "Route not found." });
    } catch (err) {
      const status = err.message === "Invalid JSON body" ? 400 : 500;
      return sendJson(res, status, { error: err.message || "Internal server error" });
    }
  });
}

if (require.main === module) {
  const PORT = Number(process.env.PORT) || 3000;
  const db = initDatabase();
  const server = createAppServer(db);
  server.listen(PORT, () => {
    console.log(`Opportune AI server running at http://localhost:${PORT}`);
  });
}

module.exports = { createAppServer };
