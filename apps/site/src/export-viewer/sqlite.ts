/**
 * sql.js (SQLite compiled to WebAssembly, MIT) for the Health Connect
 * database. The "inline" build carries the WebAssembly inside the script, so
 * nothing is fetched: this tool's page allows no connections at all.
 * Compiling it needs `'wasm-unsafe-eval'` (see the page and
 * `scripts/postbuild.ts`).
 */
import initSqlJs from "sql.js/dist/sql-wasm-inline.js";

import type { OpenDatabase } from "./open-export";

export const openDatabase: OpenDatabase = async (bytes) => {
  const SQL = await initSqlJs();
  return new SQL.Database(bytes);
};
