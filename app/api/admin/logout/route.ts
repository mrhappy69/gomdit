import { clearAdminSession } from "@/lib/adminAuth";

export const runtime = "nodejs";

export async function POST() {
  await clearAdminSession();
  return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json" } });
}
