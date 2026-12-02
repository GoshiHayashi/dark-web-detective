import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";
import {randomUUID} from "node:crypto";
import {initialState,type GameState} from "../data/game.js";
const globalForDb=globalThis as typeof globalThis & {dwdDb?:Database.Database};
function createDb(){const root=path.basename(process.cwd())==="backend"?process.cwd():path.join(process.cwd(),"backend");const dir=path.join(root,"data");fs.mkdirSync(dir,{recursive:true});const db=new Database(path.join(dir,"dark-web-detective.sqlite"));db.pragma("journal_mode = WAL");db.pragma("busy_timeout = 5000");db.exec(`CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, state TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP); CREATE TABLE IF NOT EXISTS reports (id TEXT PRIMARY KEY, session_id TEXT NOT NULL, ending TEXT NOT NULL, score INTEGER NOT NULL, report TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`);return db}
export const db=globalForDb.dwdDb??createDb();if(process.env.NODE_ENV!=="production")globalForDb.dwdDb=db;
export function newSession(){const id=randomUUID();const state:GameState={...initialState,screen:"case"};db.prepare("INSERT INTO sessions (id,state) VALUES (?,?)").run(id,JSON.stringify(state));return{id,state}}
export function getSession(id:string){const row=db.prepare("SELECT state FROM sessions WHERE id=?").get(id) as {state:string}|undefined;if(!row)return null;return JSON.parse(row.state) as GameState}
export function saveSession(id:string,state:GameState){const result=db.prepare("UPDATE sessions SET state=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").run(JSON.stringify(state),id);return result.changes>0}
