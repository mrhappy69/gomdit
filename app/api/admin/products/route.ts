import { requireAdmin } from "@/lib/adminAuth";
import { sql } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  if (!(await requireAdmin())) return new Response("Unauthorized", { status: 401 });
  const rows = await sql`select key, name, url, category, updated_at from products order by name asc`;
  return Response.json({ ok: true, rows });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) return new Response("Unauthorized", { status: 401 });
  const b = await req.json().catch(() => ({}));
  const key = String(b.key || "").trim();
  const name = String(b.name || "").trim();
  const url = String(b.url || "").trim();
  const category = String(b.category || "").trim() || null;
  if (!key || !name || !url) return new Response("Bad Request", { status: 400 });

  await sql`
    insert into products (key, name, url, category, updated_at)
    values (${key}, ${name}, ${url}, ${category}, now())
    on conflict (key)
    do update set name=excluded.name, url=excluded.url, category=excluded.category, updated_at=now()
  `;
  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!(await requireAdmin())) return new Response("Unauthorized", { status: 401 });
  const url = new URL(req.url);
  const key = (url.searchParams.get("key") || "").trim();
  if (!key) return new Response("Bad Request", { status: 400 });
  await sql`delete from products where key=${key}`;
  return Response.json({ ok: true });
}
