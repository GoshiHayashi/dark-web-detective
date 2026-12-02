import express from "express";
import cors from "cors";
import { randomUUID } from "node:crypto";
import { db, newSession, getSession, saveSession } from "./lib/db.js";
import { deriveEnding, evidence, links, type GameState } from "./data/game.js";
const app = express();
const port = Number(process.env.PORT || 4000);
const origins = (process.env.FRONTEND_ORIGIN || "http://localhost:3001")
  .split(",")
  .map((x) => x.trim());
app.use(cors({ origin: origins }));
app.use(express.json({ limit: "64kb" }));
app.get("/api/health", (_req, res) =>
  res.json({ status: "ok", service: "dark-web-detective-api" }),
);
app.post("/api/session", (_req, res) => res.status(201).json(newSession()));
app.get("/api/session/:id", (req, res) => {
  const state = getSession(req.params.id);
  if (!state) return res.status(404).json({ error: "session_not_found" });
  return res.json({ id: req.params.id, state });
});
app.patch("/api/session/:id", (req, res) => {
  if (!req.body?.state || !saveSession(req.params.id, req.body.state))
    return res.status(404).json({ error: "session_not_found" });
  return res.json({ ok: true });
});
app.post("/api/session/:id/answer", (req, res) => {
  const state = getSession(req.params.id);
  if (!state) return res.status(404).json({ error: "session_not_found" });
  const item = evidence.find((e) => e.id === req.body?.evidenceId);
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
    ...state,
    collected: state.collected.includes(item.id)
      ? state.collected
      : [...state.collected, item.id],
    analyzed:
      correct && !state.analyzed.includes(item.id)
        ? [...state.analyzed, item.id]
        : state.analyzed,
    score:
      state.score +
      (correct && !state.analyzed.includes(item.id) ? item.points : 0),
  };
  saveSession(req.params.id, next);
  return res.json({
    correct,
    explanation: item.explanation,
    points: correct ? item.points : 0,
    state: next,
  });
});
app.post("/api/session/:id/connection", (req, res) => {
  const state = getSession(req.params.id);
  if (!state) return res.status(404).json({ error: "session_not_found" });
  const link = links.find((x) => x.id === req.body?.connectionId);
  if (!link) return res.status(400).json({ error: "invalid_connection" });
  if (!state.collected.includes(link.a) || !state.collected.includes(link.b))
    return res.status(409).json({ error: "evidence_required" });
  const already = state.connections.includes(link.id);
  const next = {
    ...state,
    connections: already ? state.connections : [...state.connections, link.id],
    score: state.score + (already ? 0 : 5),
  };
  saveSession(req.params.id, next);
  return res.json({ ok: true, state: next });
});
app.post("/api/session/:id/report", (req, res) => {
  const state = getSession(req.params.id);
  if (!state) return res.status(404).json({ error: "session_not_found" });
  if (!state.suspect || !state.method || !state.account)
    return res.status(400).json({ error: "incomplete_verdict" });
  const next: GameState = {
    ...state,
    reportSubmitted: true,
    ending: deriveEnding({ ...state, reportSubmitted: true }),
  };
  const reportId = randomUUID();
  db.transaction(() => {
    saveSession(req.params.id, next);
    db.prepare(
      "INSERT INTO reports(id,session_id,ending,score,report) VALUES (?,?,?,?,?)",
    ).run(
      reportId,
      req.params.id,
      next.ending,
      next.score,
      JSON.stringify(next),
    );
  })();
  return res.status(201).json({ reportId, state: next });
});
app.listen(port, () =>
  console.log(`DWD API listening on http://localhost:${port}`),
);
