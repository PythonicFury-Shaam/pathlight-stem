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
const SESSION_SECRET = process.env.SESSION_SECRET || "local-development-secret-change-before-deploy";
if (process.env.NODE_ENV === "production" && !process.env.SESSION_SECRET) {
  throw new Error("Set a unique SESSION_SECRET before running Pathlight in production.");
}
const SESSION_COOKIE = "pathlight_session";

type UserRecord = { username: string; salt: string; passwordHash: string };
function readUsers(): UserRecord[] {
  try { return JSON.parse(fs.readFileSync(USERS_FILE, "utf8")) as UserRecord[]; }
  catch { return []; }
}
function writeUsers(users: UserRecord[]) {
  fs.mkdirSync(path.dirname(USERS_FILE), { recursive: true });
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), { mode: 0o600 });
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
  const [payload, signature] = raw.split(".");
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
  app.use(express.json({ limit: "16kb" }));

  app.get("/api/auth/me", (req, res) => {
    const username = sessionUser(req);
    res.json({ user: username ? { username } : null });
  });

  app.post("/api/auth/register", (req, res) => {
    const username = typeof req.body?.username === "string" ? req.body.username.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!/^[a-z0-9_]{3,24}$/.test(username)) return res.status(400).json({ error: "Choose a username with 3–24 letters, numbers, or underscores." });
    if (password.length < 10 || password.length > 128) return res.status(400).json({ error: "Use a password with at least 10 characters." });
    const users = readUsers();
    if (users.some((user) => user.username === username)) return res.status(409).json({ error: "That username is already taken." });
    const salt = crypto.randomBytes(16).toString("hex");
    users.push({ username, salt, passwordHash: passwordHash(password, salt) });
    writeUsers(users);
    res.cookie(SESSION_COOKIE, makeSession(username), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 7 * 24 * 60 * 60 * 1000, path: "/" });
    res.status(201).json({ user: { username } });
  });

  app.post("/api/auth/login", (req, res) => {
    const username = typeof req.body?.username === "string" ? req.body.username.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    const user = readUsers().find((entry) => entry.username === username);
    const candidate = user ? passwordHash(password, user.salt) : crypto.randomBytes(64).toString("hex");
    if (!user || !crypto.timingSafeEqual(Buffer.from(candidate, "hex"), Buffer.from(user.passwordHash, "hex"))) return res.status(401).json({ error: "Username or password is incorrect." });
    res.cookie(SESSION_COOKIE, makeSession(username), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 7 * 24 * 60 * 60 * 1000, path: "/" });
    res.json({ user: { username } });
  });

  app.post("/api/auth/logout", (_req, res) => {
    res.clearCookie(SESSION_COOKIE, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" });
    res.json({ user: null });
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
    app.get("/{*path}", (_req, res) => {
      const indexPath = path.join(distDir, "index.html");
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send("Application build not found. Run npm run build first.");
      }
    });
  }

  app.listen(PORT, "127.0.0.1", () => {
    console.log(`Pathlight server running on http://127.0.0.1:${PORT}`);
  });
}

startServer();
