import "dotenv/config";
import express from "express";
import cors from "cors";
import { randomUUID } from "node:crypto";
import { getCase, getSession, newSession, saveReport, saveSession } from "./lib/db.js";
import { deriveEnding, evidence, links, type GameState } from "./data/game.js";

const app = express();
const port = Number(process.env.PORT || 4000);
const origins = (process.env.FRONTEND_ORIGIN || "http://localhost:3001")
  .split(",")
  .map((x) => x.trim());
app.use(cors({ origin: origins }));
app.use(express.json({ limit: "64kb" }));

function sendError(res: express.Response, error: unknown) {
  const code = error instanceof Error ? error.message : "internal_error";
  if (code === "case_not_found") return res.status(404).json({ error: code });
  if (code === "supabase_not_configured")
    return res.status(503).json({ error: "api_storage_not_configured" });
  console.error("API request failed", error);
  return res.status(500).json({ error: "internal_error" });
}

async function sessionForRequest(req: express.Request, res: express.Response) {
  const id = String(req.params.id);
  const token = req.get("x-game-session-token") || "";
  if (!token) {
    res.status(401).json({ error: "session_token_required" });
    return null;
  }
  try {
    const session = await getSession(id, token);
    if (!session) res.status(404).json({ error: "session_not_found" });
    return session;
  } catch (error) {
    sendError(res, error);
    return null;
  }
}

app.get("/api/health", (_req, res) =>
  res.json({ status: "ok", service: "dark-web-detective-api" }),
);

app.get("/api/cases/:caseSlug", async (req, res) => {
  try {
    const gameCase = await getCase(String(req.params.caseSlug));
    if (!gameCase) return res.status(404).json({ error: "case_not_found" });
    return res.json(gameCase);
  } catch (error) {
    return sendError(res, error);
  }
});

app.post("/api/cases/:caseSlug/sessions", async (req, res) => {
  try {
    const session = await newSession(req.params.caseSlug);
    return res.status(201).json(session);
  } catch (error) {
    return sendError(res, error);
  }
});

app.get("/api/sessions/:id", async (req, res) => {
  const session = await sessionForRequest(req, res);
  if (!session) return;
  return res.json(session);
});

app.patch("/api/sessions/:id", async (req, res) => {
  const session = await sessionForRequest(req, res);
  if (!session) return;
  if (!req.body?.state || typeof req.body.state !== "object")
    return res.status(400).json({ error: "invalid_state" });
  try {
    const saved = await saveSession(
      session.id,
      req.get("x-game-session-token") || "",
      req.body.state as GameState,
    );
    if (!saved) return res.status(404).json({ error: "session_not_found" });
    return res.json({ ok: true });
  } catch (error) {
    return sendError(res, error);
  }
});

app.post("/api/sessions/:id/answer", async (req, res) => {
  const session = await sessionForRequest(req, res);
  if (!session) return;
  const item = evidence.find((candidate) => candidate.id === req.body?.evidenceId);
  const answerIndex = req.body?.answerIndex;
  if (
    !item ||
    !Number.isInteger(answerIndex) ||
    answerIndex < 0 ||
    answerIndex >= item.options.length
  )
    return res.status(400).json({ error: "invalid_answer" });
  const correct = answerIndex === item.answer;
  const next = {
    ...session.state,
    collected: session.state.collected.includes(item.id)
      ? session.state.collected
      : [...session.state.collected, item.id],
    analyzed:
      correct && !session.state.analyzed.includes(item.id)
        ? [...session.state.analyzed, item.id]
        : session.state.analyzed,
    score:
      session.state.score +
      (correct && !session.state.analyzed.includes(item.id) ? item.points : 0),
  };
  try {
    await saveSession(session.id, req.get("x-game-session-token") || "", next);
    return res.json({
      correct,
      explanation: item.explanation,
      points: correct ? item.points : 0,
      state: next,
    });
  } catch (error) {
    return sendError(res, error);
  }
});

app.post("/api/sessions/:id/connection", async (req, res) => {
  const session = await sessionForRequest(req, res);
  if (!session) return;
  const link = links.find((candidate) => candidate.id === req.body?.connectionId);
  if (!link) return res.status(400).json({ error: "invalid_connection" });
  if (!session.state.collected.includes(link.a) || !session.state.collected.includes(link.b))
    return res.status(409).json({ error: "evidence_required" });
  const already = session.state.connections.includes(link.id);
  const next = {
    ...session.state,
    connections: already ? session.state.connections : [...session.state.connections, link.id],
    score: session.state.score + (already ? 0 : 5),
  };
  try {
    await saveSession(session.id, req.get("x-game-session-token") || "", next);
    return res.json({ ok: true, state: next });
  } catch (error) {
    return sendError(res, error);
  }
});

app.post("/api/sessions/:id/report", async (req, res) => {
  const session = await sessionForRequest(req, res);
  if (!session) return;
  if (!session.state.suspect || !session.state.method || !session.state.account)
    return res.status(400).json({ error: "incomplete_verdict" });
  const next: GameState = {
    ...session.state,
    reportSubmitted: true,
    ending: deriveEnding({ ...session.state, reportSubmitted: true }),
  };
  try {
    const reportId = await saveReport(
      session.id,
      req.get("x-game-session-token") || "",
      { ending: next.ending, score: next.score, report: next },
    );
    if (!reportId) return res.status(404).json({ error: "session_not_found" });
    return res.status(201).json({ reportId, state: next });
  } catch (error) {
    return sendError(res, error);
  }
});

app.listen(port, () =>
  console.log(`DWD API listening on http://localhost:${port}`),
);
