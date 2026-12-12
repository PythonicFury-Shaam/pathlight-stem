import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const USERS_FILE = path.join(__dirname, "data", "users.json");
const USER_STATES_FILE = path.join(__dirname, "data", "user-states.json");
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");
const SESSION_COOKIE = "pathlight_session";

type UserRecord = { username: string; salt: string; passwordHash: string };
function readUsers(): UserRecord[] {
  try { return JSON.parse(fs.readFileSync(USERS_FILE, "utf8")) as UserRecord[]; }
  catch { return []; }
}
function writeUsers(users: UserRecord[]) {
  fs.mkdirSync(path.dirname(USERS_FILE), { recursive: true });
  const tmpFile = `${USERS_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(users, null, 2), { mode: 0o600 });
  fs.renameSync(tmpFile, USERS_FILE);
}
function readUserStates(): Record<string, unknown> {
  try { return JSON.parse(fs.readFileSync(USER_STATES_FILE, "utf8")) as Record<string, unknown>; }
  catch { return {}; }
}
function writeUserStates(states: Record<string, unknown>) {
  fs.mkdirSync(path.dirname(USER_STATES_FILE), { recursive: true });
  const tmpFile = `${USER_STATES_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(states, null, 2), { mode: 0o600 });
  fs.renameSync(tmpFile, USER_STATES_FILE);
}
function sanitizeSafeUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().slice(0, 500);
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}
function sanitizeServerUserState(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const safeString = (v: unknown, maxLen = 500) =>
    typeof v === "string" ? v.slice(0, maxLen) : "";
  const safeStringArray = (v: unknown, maxItems = 100, maxLen = 120) =>
    Array.isArray(v)
      ? [...new Set(v.filter((item): item is string => typeof item === "string" && item.length > 0 && item.length <= maxLen))].slice(0, maxItems)
      : [];

  const profileObj = obj.profile && typeof obj.profile === "object" && !Array.isArray(obj.profile)
    ? (obj.profile as Record<string, unknown>)
    : {};

  const savedScholarships = Array.isArray(obj.savedScholarships)
    ? obj.savedScholarships
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object" && !Array.isArray(item)))
        .map((item) => {
          const safeUrl = sanitizeSafeUrl(item.url);
          const id = safeString(item.id, 140).trim();
          const name = safeString(item.name, 220).trim();
          if (!id || !name || !safeUrl) return null;
          return {
            id,
            name,
            provider: safeString(item.provider, 180).trim(),
            country: safeString(item.country, 120).trim(),
            eligibility: safeString(item.eligibility, 400).trim(),
            deadline: safeString(item.deadline, 160).trim(),
            url: safeUrl,
            sourceCitation: safeString(item.sourceCitation, 220).trim(),
            savedAt: safeString(item.savedAt, 40).trim(),
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null)
        .slice(0, 60)
    : [];

  return {
    selectedInterests: safeStringArray(obj.selectedInterests, 12, 60),
    profile: {
      interests: safeString(profileObj.interests, 600),
      skills: safeString(profileObj.skills, 600),
      strengths: safeString(profileObj.strengths, 600),
      achievements: safeString(profileObj.achievements, 600),
    },
    selectedCountry: safeString(obj.selectedCountry, 100),
    ageGroup: safeString(obj.ageGroup, 20),
    academicLevel: safeString(obj.academicLevel, 40),
    preferredFormat: safeString(obj.preferredFormat, 30),
    savedCareerIds: safeStringArray(obj.savedCareerIds, 60, 100),
    savedOpportunityIds: safeStringArray(obj.savedOpportunityIds, 60, 100),
    savedScholarships,
    completedChecklistIds: safeStringArray(obj.completedChecklistIds, 120, 120),
    updatedAt: new Date().toISOString(),
  };
}
function passwordHash(password: string, salt: string) {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}
function makeSession(username: string) {
  const payload = Buffer.from(JSON.stringify({ username, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })).toString("base64url");
  const signature = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}
function sessionUser(req: express.Request): string | null {
  const raw = req.headers.cookie?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${SESSION_COOKIE}=`))?.slice(SESSION_COOKIE.length + 1);
  if (!raw) return null;
  let token = raw;
  try { token = decodeURIComponent(raw); } catch { token = raw; }
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest();
  let actual: Buffer;
  try { actual = Buffer.from(signature, "base64url"); } catch { return null; }
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { username: string; exp: number };
    return decoded.exp > Date.now() && readUsers().some((user) => user.username === decoded.username) ? decoded.username : null;
  } catch { return null; }
}
function isHttpsRequest(req: express.Request): boolean {
  const forwardedProto = req.get("x-forwarded-proto");
  if (typeof forwardedProto === "string") {
    return forwardedProto.split(",")[0]?.trim().toLowerCase() === "https";
  }
  return req.secure;
}
function setSessionCookie(req: express.Request, res: express.Response, username: string) {
  const token = makeSession(username);
  const maxAgeSec = 7 * 24 * 60 * 60;
  if (isHttpsRequest(req)) {
    res.setHeader(
      "Set-Cookie",
      `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAgeSec}; HttpOnly; Secure; SameSite=None; Partitioned`
    );
  } else {
    res.cookie(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      maxAge: maxAgeSec * 1000,
      path: "/",
    });
  }
}
function clearSessionCookie(req: express.Request, res: express.Response) {
  if (isHttpsRequest(req)) {
    res.setHeader(
      "Set-Cookie",
      `${SESSION_COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
    );
  } else {
    res.clearCookie(SESSION_COOKIE, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
    });
  }
}
function verifySameOriginMutation(req: express.Request, res: express.Response, next: express.NextFunction) {
  const origin = req.get("origin");
  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      const expectedHost = (req.get("x-forwarded-host") || req.get("host") || "").split(",")[0]?.trim().toLowerCase();
      if (expectedHost && originHost !== expectedHost) {
        return res.status(403).json({ error: "Cross-origin request rejected." });
      }
    } catch {
      return res.status(403).json({ error: "Invalid request origin." });
    }
  }
  next();
}

const ALLOWED_INTERESTS = new Set([
  "Making things",
  "Solving puzzles",
  "Helping people",
  "Exploring nature",
  "Stories & art",
  "How things work",
]);

const ALLOWED_CAREERS = new Set([
  "Biomedical engineer",
  "Environmental scientist",
  "UX designer",
  "Robotics engineer",
  "Data journalist",
  "Conservation technologist",
]);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

async function startServer() {
  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "64kb" }));

  app.get("/api/auth/me", (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const username = sessionUser(req);
    if (!username) {
      return res.json({ user: null, state: null });
    }
    const allStates = readUserStates();
    res.json({ user: { username }, state: allStates[username] ?? null });
  });

  app.get("/api/user-state", (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const username = sessionUser(req);
    if (!username) return res.status(401).json({ error: "Not signed in." });
    const allStates = readUserStates();
    res.json({ state: allStates[username] ?? null });
  });

  app.put("/api/user-state", verifySameOriginMutation, (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const username = sessionUser(req);
    if (!username) return res.status(401).json({ error: "Not signed in." });
    const sanitized = sanitizeServerUserState(req.body?.state);
    if (!sanitized) {
      return res.status(400).json({ error: "Invalid state payload." });
    }
    const allStates = readUserStates();
    allStates[username] = sanitized;
    writeUserStates(allStates);
    res.json({ ok: true, state: sanitized });
  });

  app.post("/api/auth/register", verifySameOriginMutation, (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const username = typeof req.body?.username === "string" ? req.body.username.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!/^[a-z0-9_]{3,24}$/.test(username)) return res.status(400).json({ error: "Choose a username with 3–24 letters, numbers, or underscores." });
    if (password.length < 10 || password.length > 128) return res.status(400).json({ error: "Use a password with at least 10 characters." });
    const users = readUsers();
    if (users.some((user) => user.username === username)) return res.status(409).json({ error: "That username is already taken." });
    const salt = crypto.randomBytes(16).toString("hex");
    users.push({ username, salt, passwordHash: passwordHash(password, salt) });
    writeUsers(users);

    let savedState: Record<string, unknown> | null = null;
    if (req.body?.initialState) {
      const sanitized = sanitizeServerUserState(req.body.initialState);
      if (sanitized) {
        const allStates = readUserStates();
        allStates[username] = sanitized;
        writeUserStates(allStates);
        savedState = sanitized;
      }
    }

    setSessionCookie(req, res, username);
    res.status(201).json({ user: { username }, state: savedState });
  });

  app.post("/api/auth/login", verifySameOriginMutation, (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const username = typeof req.body?.username === "string" ? req.body.username.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    const user = readUsers().find((entry) => entry.username === username);
    const candidate = user ? passwordHash(password, user.salt) : crypto.randomBytes(64).toString("hex");
    if (!user || !crypto.timingSafeEqual(Buffer.from(candidate, "hex"), Buffer.from(user.passwordHash, "hex"))) return res.status(401).json({ error: "Username or password is incorrect." });
    setSessionCookie(req, res, username);
    const allStates = readUserStates();
    res.json({ user: { username }, state: allStates[username] ?? null });
  });

  app.post("/api/auth/logout", verifySameOriginMutation, (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    clearSessionCookie(req, res);
    res.json({ user: null, state: null });
  });

  app.post("/api/pathlight-guide", async (req, res) => {
    try {
      const { question, selectedInterests, savedCareers } = req.body ?? {};

      if (typeof question !== "string" || question.trim().length < 4) {
        res.status(400).json({
          error: "Please write a short question about your interests or a career path.",
        });
        return;
      }

      if (question.trim().length > 600) {
        res.status(400).json({
          error: "Please keep your question under 600 characters.",
        });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error:
            "A Gemini API key is not configured in Settings > Secrets yet. Please select or attach one to use deep-thinking guidance.",
        });
        return;
      }

      const safeInterests = Array.isArray(selectedInterests)
        ? selectedInterests
            .filter((item): item is string => typeof item === "string" && ALLOWED_INTERESTS.has(item))
            .slice(0, 6)
        : [];

      const safeCareers = Array.isArray(savedCareers)
        ? savedCareers
            .filter((item): item is string => typeof item === "string" && ALLOWED_CAREERS.has(item))
            .slice(0, 6)
        : [];

      const contextLines = [
        safeInterests.length > 0
          ? `Selected interests: ${safeInterests.join(", ")}`
          : "Selected interests: None selected yet",
        safeCareers.length > 0
          ? `Saved careers: ${safeCareers.join(", ")}`
          : "Saved careers: None saved yet",
        `Student question: ${question.trim()}`,
      ].join("\n");

      const response = await ai.models.generateContent({
        model: "gemini-4-carbon",
        contents: contextLines,
        config: {
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.HIGH,
          },
          systemInstruction: [
            "You are the Pathlight Exploration Guide for an InnovateHER Education & Opportunity experience.",
            "Your guiding philosophy is: 'A map, not a test.' and 'A starting point, never a limit.'",
            "Help students thoughtfully connect their everyday curiosity to the six Pathlight STEM careers (Biomedical engineer, Environmental scientist, UX designer, Robotics engineer, Data journalist, Conservation technologist) and concrete, beginner-friendly first steps they can try this week.",
            "Rules:",
            "- Keep your response warm, clear, practical, and concise (roughly 140 to 220 words in clean paragraphs or a short 3-step plan, no markdown tables or emojis).",
            "- Never invent scholarship deadlines, dollar award amounts, admission guarantees, or external programs/universities/competitions beyond the official example links already shown on the Pathlight page (Technovation Girls, Girls Who Code, Society of Women Engineers scholarships).",
            "- Never frame careers as rigid tests or a single locked track; emphasize how interests overlap and evolve.",
          ].join("\n"),
        },
      });

      const guidance = response.text?.trim();
      if (!guidance) {
        res.status(502).json({
          error: "No guidance was returned. Please try rephrasing your question.",
        });
        return;
      }

      res.json({ guidance });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const status = typeof errorObj?.status === "number" ? errorObj.status : 500;
      const rawMessage = errorObj?.message ?? "Unable to generate guidance right now.";

      if (status === 403 || rawMessage.includes("PERMISSION_DENIED") || rawMessage.includes("API_KEY")) {
        res.status(403).json({
          error:
            "Please check or select a billing-enabled API key in Settings > Secrets to use Gemini 4 Carbon.",
        });
        return;
      }

      if (status === 429 || rawMessage.includes("RESOURCE_EXHAUSTED")) {
        res.status(429).json({
          error:
            "API quota reached for this model. Please check your paid API key quota in Settings > Secrets.",
        });
        return;
      }

      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: rawMessage,
      });
    }
  });

  type DegreeStepRow = {
    n: string;
    s: string;
    f?: string;
    c: string;
    d: string[];
    o?: number[];
    x?: number[];
    k?: boolean;
    q?: boolean;
  };
  let degreeStepCache: { fetchedAt: number; countries: string[]; rows: DegreeStepRow[] } | null = null;
  const COUNTRY_ALIASES_SERVER: Record<string, string> = {
    usa: "united states",
    "united states of america": "united states",
    uk: "united kingdom",
    britain: "united kingdom",
    "great britain": "united kingdom",
    uae: "united arab emirates",
    holland: "netherlands",
    "the netherlands": "netherlands",
    korea: "south korea",
    "republic of korea": "south korea",
    "viet nam": "vietnam",
    brasil: "brazil",
    rsa: "south africa",
  };

  async function getDegreeStepFeed() {
    const SIX_HOURS = 6 * 60 * 60 * 1000;
    if (degreeStepCache && Date.now() - degreeStepCache.fetchedAt < SIX_HOURS) {
      return degreeStepCache;
    }
    const response = await fetch("https://degreestep.com/embed/deadlines/?n=12", {
      signal: AbortSignal.timeout(6000),
      headers: { "User-Agent": "Pathlight/1.0" },
    });
    if (!response.ok) throw new Error(`DegreeStep returned ${response.status}`);
    const html = await response.text();
    const cMatch = html.match(/window\.DS_C=(\[.*?\]);/);
    const rMatch = html.match(/window\.DS_R=(\[.*?\]);/);
    if (!cMatch || !rMatch) throw new Error("Unable to parse DegreeStep schedule");
    const countries = JSON.parse(cMatch[1]) as string[];
    const rows = JSON.parse(rMatch[1]) as DegreeStepRow[];
    degreeStepCache = { fetchedAt: Date.now(), countries, rows };
    return degreeStepCache;
  }

  type LinkCheckOutcome = {
    checkedAt: number;
    status: "verified" | "temporarily_unavailable" | "broken";
    finalUrl: string;
    httpStatus?: number;
    reason?: string;
  };
  const urlCheckCache = new Map<string, LinkCheckOutcome>();
  const routeOfficialCache = new Map<
    string,
    { fetchedAt: number; officialUrl: string | null; providerUrl: string | null; providerName: string | null }
  >();

  async function verifyOfficialUrl(rawUrl: string): Promise<LinkCheckOutcome> {
    const cached = urlCheckCache.get(rawUrl);
    const SIX_HOURS = 6 * 60 * 60 * 1000;
    if (cached && Date.now() - cached.checkedAt < SIX_HOURS) {
      return cached;
    }
    try {
      const response = await fetch(rawUrl, {
        method: "GET",
        redirect: "follow",
        signal: AbortSignal.timeout(4500),
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        },
      });
      // Drain body cleanly to avoid socket leaks
      void response.body?.cancel();
      const resolvedUrl = response.url || rawUrl;
      if (response.status >= 200 && response.status < 400) {
        const out: LinkCheckOutcome = {
          checkedAt: Date.now(),
          status: "verified",
          finalUrl: resolvedUrl,
          httpStatus: response.status,
        };
        urlCheckCache.set(rawUrl, out);
        return out;
      }
      if (response.status === 401 || response.status === 403 || response.status === 406) {
        // Known active official sites behind Cloudflare/WAF respond 403 to automated fetches
        const out: LinkCheckOutcome = {
          checkedAt: Date.now(),
          status: "verified",
          finalUrl: resolvedUrl,
          httpStatus: response.status,
          reason: "Protected by automated-bot filtering; official host reachable.",
        };
        urlCheckCache.set(rawUrl, out);
        return out;
      }
      if (response.status === 404 || response.status === 410) {
        const out: LinkCheckOutcome = {
          checkedAt: Date.now(),
          status: "broken",
          finalUrl: rawUrl,
          httpStatus: response.status,
          reason: `Page returned HTTP ${response.status} (not found).`,
        };
        urlCheckCache.set(rawUrl, out);
        return out;
      }
      const out: LinkCheckOutcome = {
        checkedAt: Date.now(),
        status: "temporarily_unavailable",
        finalUrl: rawUrl,
        httpStatus: response.status,
        reason: `Site returned temporary HTTP ${response.status}.`,
      };
      urlCheckCache.set(rawUrl, out);
      return out;
    } catch (err: unknown) {
      const errorObj = err as { name?: string; message?: string; cause?: { code?: string } };
      const code = errorObj?.cause?.code ?? errorObj?.name ?? "";
      const isPermanent = code === "ENOTFOUND" || code === "EAI_NONAME";
      const out: LinkCheckOutcome = {
        checkedAt: Date.now(),
        status: isPermanent ? "broken" : "temporarily_unavailable",
        finalUrl: rawUrl,
        reason: isPermanent
          ? "Domain could not be resolved (website not found)."
          : "Website took too long to respond or timed out during verification.",
      };
      urlCheckCache.set(rawUrl, out);
      return out;
    }
  }

  async function resolveOfficialScholarshipRoute(slug: string) {
    const cached = routeOfficialCache.get(slug);
    const TWELVE_HOURS = 12 * 60 * 60 * 1000;
    if (cached && Date.now() - cached.fetchedAt < TWELVE_HOURS) {
      return cached;
    }
    try {
      const routeUrl = `https://degreestep.com/routes/${encodeURIComponent(slug)}/`;
      const response = await fetch(routeUrl, {
        signal: AbortSignal.timeout(5000),
        headers: { "User-Agent": "Pathlight/1.0" },
      });
      if (!response.ok) {
        const empty = { fetchedAt: Date.now(), officialUrl: null, providerUrl: null, providerName: null };
        routeOfficialCache.set(slug, empty);
        return empty;
      }
      const body = await response.text();
      const anchors = [...body.matchAll(/<a[^>]+href="(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)]
        .map((m) => ({
          url: m[1],
          text: m[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
        }))
        .filter(
          (l) =>
            !l.url.includes("degreestep.com") &&
            !l.url.includes("gatekeeperconsent.com") &&
            !l.url.includes("ezoic") &&
            !l.url.includes("google") &&
            !l.url.includes("wikimedia.org")
        );

      const primary =
        anchors.find((a) => /official page on/i.test(a.text)) ?? anchors[0] ?? null;
      let providerUrl: string | null = null;
      let providerName: string | null = null;
      if (primary) {
        try {
          const parsed = new URL(primary.url);
          providerUrl = `${parsed.protocol}//${parsed.host}/`;
          providerName = parsed.host.replace(/^www\./i, "");
        } catch {
          providerUrl = null;
        }
      }
      const result = {
        fetchedAt: Date.now(),
        officialUrl: primary?.url ?? null,
        providerUrl,
        providerName,
      };
      routeOfficialCache.set(slug, result);
      return result;
    } catch {
      const empty = { fetchedAt: Date.now(), officialUrl: null, providerUrl: null, providerName: null };
      routeOfficialCache.set(slug, empty);
      return empty;
    }
  }

  app.post("/api/check-links", async (req, res) => {
    const rawUrls: unknown[] = Array.isArray(req.body?.urls) ? req.body.urls : [];
    const safeUrls = rawUrls
      .filter((u: unknown): u is string => typeof u === "string" && /^https?:\/\//i.test(u))
      .slice(0, 6);

    const results: Record<
      string,
      { status: "verified" | "temporarily_unavailable" | "broken"; finalUrl: string; reason?: string }
    > = {};

    await Promise.all(
      safeUrls.map(async (u: string) => {
        const outcome = await verifyOfficialUrl(u);
        results[u] = {
          status: outcome.status,
          finalUrl: outcome.finalUrl,
          reason: outcome.reason,
        };
      })
    );

    res.json({ results });
  });

  app.get("/api/scholarships-feed", async (req, res) => {
    const rawCountry = typeof req.query.country === "string" ? req.query.country.trim().slice(0, 80) : "";
    try {
      const feed = await getDegreeStepFeed();
      const lookupKey = (COUNTRY_ALIASES_SERVER[rawCountry.toLowerCase()] ?? rawCountry.toLowerCase()).trim();
      const countryIndex = lookupKey
        ? feed.countries.findIndex((c) => c.toLowerCase() === lookupKey)
        : -1;
      const matchedCountryName = countryIndex >= 0 ? feed.countries[countryIndex] : null;

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const candidates: {
        slug: string;
        name: string;
        hostCountry: string;
        deadlineDate: string;
        daysUntil: number;
        approximate: boolean;
      }[] = [];

      for (const row of feed.rows) {
        if (countryIndex >= 0) {
          if (row.k) continue;
          if (row.o && !row.o.includes(countryIndex)) continue;
          if (row.x && row.x.includes(countryIndex)) continue;
        }
        const nextDateStr = row.d.find((dateStr) => {
          const parsed = new Date(`${dateStr}T00:00:00`);
          return !Number.isNaN(parsed.getTime()) && parsed >= today;
        });
        if (!nextDateStr) continue;
        const parsed = new Date(`${nextDateStr}T00:00:00`);
        const daysUntil = Math.round((parsed.getTime() - today.getTime()) / 86400000);
        candidates.push({
          slug: row.s,
          name: row.n,
          hostCountry: row.c,
          deadlineDate: nextDateStr,
          daysUntil,
          approximate: Boolean(row.q),
        });
      }

      candidates.sort((a, b) => a.deadlineDate.localeCompare(b.deadlineDate) || a.name.localeCompare(b.name));

      const resolvedItems = await Promise.all(
        candidates.slice(0, 16).map(async (item) => {
          const routeMeta = await resolveOfficialScholarshipRoute(item.slug);
          const sourceReferenceUrl = `https://degreestep.com/routes/${encodeURIComponent(item.slug)}/`;
          let finalUrl = routeMeta.officialUrl ?? sourceReferenceUrl;
          let linkStatus: "verified" | "provider_fallback" | "temporarily_unavailable" | "broken" =
            "verified";
          let linkNote: string | undefined;

          if (routeMeta.officialUrl) {
            const primaryCheck = await verifyOfficialUrl(routeMeta.officialUrl);
            if (primaryCheck.status === "verified") {
              finalUrl = primaryCheck.finalUrl;
              linkStatus = "verified";
            } else if (routeMeta.providerUrl && routeMeta.providerUrl !== routeMeta.officialUrl) {
              const fallbackCheck = await verifyOfficialUrl(routeMeta.providerUrl);
              if (fallbackCheck.status === "verified") {
                finalUrl = fallbackCheck.finalUrl;
                linkStatus = "provider_fallback";
                linkNote =
                  "Direct application page could not be verified; link directs to the official provider website.";
              } else {
                finalUrl = routeMeta.providerUrl;
                linkStatus =
                  primaryCheck.status === "broken" && fallbackCheck.status === "broken"
                    ? "broken"
                    : "temporarily_unavailable";
                linkNote =
                  linkStatus === "temporarily_unavailable"
                    ? "Provider website timed out or was temporarily unavailable during check."
                    : "Provider link could not be reached during check.";
              }
            } else {
              finalUrl = routeMeta.officialUrl;
              linkStatus =
                primaryCheck.status === "broken" ? "broken" : "temporarily_unavailable";
              linkNote = primaryCheck.reason;
            }
          } else {
            linkStatus = "provider_fallback";
            linkNote = "Direct provider URL unavailable in feed; opening DegreeStep source reference.";
          }

          return {
            id: item.slug,
            name: item.name,
            providerName: routeMeta.providerName ?? item.name,
            hostCountry: item.hostCountry,
            deadlineDate: item.deadlineDate,
            daysUntil: item.daysUntil,
            approximate: item.approximate,
            eligibilitySummary: matchedCountryName
              ? `Open to applicants from ${matchedCountryName}; confirm degree level and academic prerequisites on official portal.`
              : "International applicants; verify nationality, degree stage, and academic requirements on official portal.",
            url: finalUrl,
            providerUrl: routeMeta.providerUrl,
            sourceReferenceUrl,
            linkStatus,
            linkNote,
          };
        })
      );

      // Prioritize verified links cleanly, excluding permanently broken links when healthy alternatives exist
      const healthyOrTemp = resolvedItems.filter((i) => i.linkStatus !== "broken");
      const finalScholarships = (healthyOrTemp.length >= 6 ? healthyOrTemp : resolvedItems).slice(0, 12);

      res.json({
        country: matchedCountryName ?? (rawCountry || null),
        matchedNationality: Boolean(matchedCountryName),
        scholarships: finalScholarships,
        totalMatching: candidates.length,
        sourceName: "Official scholarship providers (schedule via DegreeStep)",
        sourceUrl: matchedCountryName
          ? `https://degreestep.com/scholarships/?nat=${encodeURIComponent(matchedCountryName)}`
          : "https://degreestep.com/embed/deadlines/?n=12",
      });
    } catch {
      res.json({
        country: rawCountry || null,
        matchedNationality: false,
        scholarships: [],
        totalMatching: 0,
        fallback: true,
        sourceName: "DegreeStep",
        sourceUrl: "https://degreestep.com/embed/deadlines/?n=12",
      });
    }
  });

  type WorldBankCountry = {
    id: string;
    iso2Code: string;
    name: string;
    region?: { value?: string };
    incomeLevel?: { value?: string };
    capitalCity?: string;
  };
  let worldBankCountriesCache: { fetchedAt: number; list: WorldBankCountry[] } | null = null;
  const indicatorCache = new Map<string, { fetchedAt: number; data: { tertiaryEnrollmentPct?: number; tertiaryYear?: string; rdPctGdp?: number; rdYear?: string } }>();

  async function getWorldBankCountries() {
    const DAY = 24 * 60 * 60 * 1000;
    if (worldBankCountriesCache && Date.now() - worldBankCountriesCache.fetchedAt < DAY) {
      return worldBankCountriesCache.list;
    }
    const response = await fetch("https://api.worldbank.org/v2/country?format=json&per_page=320", {
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) throw new Error("World Bank country fetch failed");
    const json = (await response.json()) as [unknown, WorldBankCountry[]];
    const list = Array.isArray(json?.[1])
      ? json[1].filter((c) => c.region?.value && c.region.value !== "Aggregates")
      : [];
    worldBankCountriesCache = { fetchedAt: Date.now(), list };
    return list;
  }

  async function fetchLatestWbIndicator(iso3: string, indicator: string): Promise<{ value: number; year: string } | null> {
    try {
      const response = await fetch(
        `https://api.worldbank.org/v2/country/${encodeURIComponent(iso3)}/indicator/${encodeURIComponent(indicator)}?format=json&mrv=6`,
        { signal: AbortSignal.timeout(4000) }
      );
      if (!response.ok) return null;
      const json = (await response.json()) as [unknown, { value: number | null; date: string }[]];
      const rows = Array.isArray(json?.[1]) ? json[1] : [];
      const first = rows.find((r) => typeof r.value === "number");
      return first && typeof first.value === "number"
        ? { value: Math.round(first.value * 10) / 10, year: first.date }
        : null;
    } catch {
      return null;
    }
  }

  app.get("/api/country-context", async (req, res) => {
    const rawCountry = typeof req.query.country === "string" ? req.query.country.trim().slice(0, 80) : "";
    if (!rawCountry) {
      res.json({ found: false });
      return;
    }
    try {
      const countries = await getWorldBankCountries();
      const lower = (COUNTRY_ALIASES_SERVER[rawCountry.toLowerCase()] ?? rawCountry.toLowerCase()).trim();
      const wbAliases: Record<string, string> = {
        "south korea": "korea, rep.",
        egypt: "egypt, arab rep.",
        iran: "iran, islamic rep.",
        venezuela: "venezuela, rb",
        russia: "russian federation",
        turkey: "turkiye",
        "viet nam": "viet nam",
        vietnam: "viet nam",
        laos: "lao pdr",
        syria: "syrian arab republic",
        yemen: "yemen, rep.",
        slovakia: "slovak republic",
        czechia: "czechia",
      };
      const target = wbAliases[lower] ?? lower;
      const matched = countries.find(
        (c) =>
          c.name.toLowerCase() === target ||
          c.name.toLowerCase() === lower ||
          c.iso2Code.toLowerCase() === lower ||
          c.id.toLowerCase() === lower ||
          c.name.toLowerCase().includes(target)
      );
      if (!matched) {
        res.json({ found: false, query: rawCountry });
        return;
      }

      const cachedInd = indicatorCache.get(matched.id);
      let indicators = cachedInd && Date.now() - cachedInd.fetchedAt < 24 * 60 * 60 * 1000 ? cachedInd.data : null;
      if (!indicators) {
        const [tertiary, rd] = await Promise.all([
          fetchLatestWbIndicator(matched.id, "SE.TER.ENRR"),
          fetchLatestWbIndicator(matched.id, "GB.XPD.RSDV.GD.ZS"),
        ]);
        indicators = {
          tertiaryEnrollmentPct: tertiary?.value,
          tertiaryYear: tertiary?.year,
          rdPctGdp: rd?.value,
          rdYear: rd?.year,
        };
        indicatorCache.set(matched.id, { fetchedAt: Date.now(), data: indicators });
      }

      res.json({
        found: true,
        name: matched.name,
        iso2: matched.iso2Code,
        iso3: matched.id,
        region: matched.region?.value?.trim(),
        incomeLevel: matched.incomeLevel?.value?.trim(),
        capitalCity: matched.capitalCity?.trim(),
        ...indicators,
        sourceName: "World Bank Open Data",
        sourceUrl: `https://data.worldbank.org/country/${encodeURIComponent(matched.id)}`,
      });
    } catch {
      res.json({ found: false, query: rawCountry });
    }
  });

  const journeyAssetsDir = path.resolve(__dirname, "public/assets/book-journey");
  if (fs.existsSync(journeyAssetsDir)) {
    app.use("/assets/book-journey", express.static(journeyAssetsDir, {
      maxAge: "7d",
      immutable: true,
    }));
  }

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api/")) {
        next();
        return;
      }
      const indexPath = path.join(distDir, "index.html");
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send("Application build not found. Run npm run build first.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Pathlight server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
