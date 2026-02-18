import { requireAdmin } from "@/lib/adminAuth";
import { sql } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  if (!(await requireAdmin())) return new Response("Unauthorized", { status: 401 });
  const rows = await sql`select code, title, body, media_url, updated_at from materials order by code asc`;
  return Response.json({ ok: true, rows });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) return new Response("Unauthorized", { status: 401 });
  const b = await req.json().catch(() => ({}));
  const code = String(b.code || "").toUpperCase().trim();
  const title = String(b.title || "").trim();
  const body = String(b.body || "").trim();
  const media_url = String(b.media_url || "").trim() || null;
  if (!code || !title) return new Response("Bad Request", { status: 400 });

  await sql`
    insert into materials (code, title, body, media_url, updated_at)
    values (${code}, ${title}, ${body}, ${media_url}, now())
    on conflict (code)
    do update set title=excluded.title, body=excluded.body, media_url=excluded.media_url, updated_at=now()
  `;
  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!(await requireAdmin())) return new Response("Unauthorized", { status: 401 });
  const url = new URL(req.url);
  const code = (url.searchParams.get("code") || "").toUpperCase().trim();
  if (!code) return new Response("Bad Request", { status: 400 });
  await sql`delete from materials where code=${code}`;
  return Response.json({ ok: true });
}
