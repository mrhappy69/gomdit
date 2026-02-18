import { neon } from "@neondatabase/serverless";
import { CFG } from "./config";

export const sql = neon(CFG.DATABASE_URL);

// Helpers
export async function dbHealthcheck() {
  const r = await sql`select 1 as ok`;
  return r?.[0]?.ok === 1;
}
