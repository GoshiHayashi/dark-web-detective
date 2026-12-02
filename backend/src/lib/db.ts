import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { initialState, type GameState } from "../data/game.js";

type StoredSession = { id: string; state: GameState };
type ReportInput = { ending: string; score: number; report: GameState };

let client: SupabaseClient | undefined;
function getDb() {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("supabase_not_configured");
  client = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  return client;
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function validToken(storedHash: string, token: string) {
  const actual = Buffer.from(hashToken(token), "hex");
  const expected = Buffer.from(storedHash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function newSession(caseSlug: string): Promise<StoredSession & { token: string }> {
  const supabase = getDb();
  const token = randomBytes(32).toString("base64url");
  const id = randomUUID();
  const state: GameState = { ...initialState, screen: "case" };
  const { data: gameCase, error: caseError } = await supabase
    .from("cases")
    .select("id")
    .eq("slug", caseSlug)
    .eq("status", "playable")
    .maybeSingle();
  if (caseError) throw caseError;
  if (!gameCase) throw new Error("case_not_found");
  const { error } = await supabase.from("case_sessions").insert({
    id,
    case_id: gameCase.id,
    state,
    session_token_hash: hashToken(token),
    status: "active",
  });
  if (error) throw error;
  return { id, state, token };
}

export async function getCase(caseSlug: string) {
  const { data, error } = await getDb()
    .from("cases")
    .select("id,slug,case_number,title,subtitle,content_version,status,metadata,content")
    .eq("slug", caseSlug)
    .eq("status", "playable")
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getSession(id: string, token: string): Promise<StoredSession | null> {
  const { data, error } = await getDb()
    .from("case_sessions")
    .select("id,state,session_token_hash")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!data || !validToken(data.session_token_hash, token)) return null;
  return { id: data.id, state: data.state as GameState };
}

export async function saveSession(id: string, token: string, state: GameState) {
  const current = await getSession(id, token);
  if (!current) return false;
  const { data: currentRow, error: currentError } = await getDb()
    .from("case_sessions")
    .select("case_id")
    .eq("id", id)
    .single();
  if (currentError) throw currentError;
  const { error } = await getDb()
    .from("case_sessions")
    .update({
      state,
      status: state.reportSubmitted ? "completed" : "active",
      updated_at: new Date().toISOString(),
      last_seen_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("case_id", currentRow.case_id);
  if (error) throw error;
  return true;
}

export async function saveReport(id: string, token: string, report: ReportInput) {
  const current = await getSession(id, token);
  if (!current) return null;
  const { data, error } = await getDb()
    .from("case_reports")
    .insert({
      session_id: id,
      ending: report.ending,
      score: report.score,
      payload: report.report,
    })
    .select("id")
    .single();
  if (error) throw error;
  if (!(await saveSession(id, token, report.report))) return null;
  return data.id as string;
}
