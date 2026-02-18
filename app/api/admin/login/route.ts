import { checkAdminCredentials, createAdminSession } from "@/lib/adminAuth";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const u = String(body.username || "");
  const p = String(body.password || "");

  if (!checkAdminCredentials(u, p)) {
    return new Response(JSON.stringify({ ok: false, message: "Invalid credentials" }), {
      status: 401,
      headers: { "content-type": "application/json" },
    });
  }

  await createAdminSession();
  return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json" } });
}
