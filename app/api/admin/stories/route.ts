import { requireAdmin } from "@/lib/adminAuth";
import { sql } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  if (!(await requireAdmin())) return new Response("Unauthorized", { status: 401 });
  const rows = await sql`
    select id, name, level, year, quote, detail, updated_at
    from success_stories
    order by year desc, id desc
  `;
  return Response.json({ ok: true, rows });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) return new Response("Unauthorized", { status: 401 });
  const b = await req.json().catch(() => ({}));
  const id = b.id ? Number(b.id) : null;
  const name = String(b.name || "").trim();
  const level = String(b.level || "").trim();
  const year = Number(b.year);
  const quote = String(b.quote || "").trim();
  const detail = String(b.detail || "").trim();

  if (!name || !level || !Number.isFinite(year)) return new Response("Bad Request", { status: 400 });

  if (!id) {
    await sql`
      insert into success_stories (name, level, year, quote, detail, updated_at)
      values (${name}, ${level}, ${year}, ${quote || null}, ${detail || null}, now())
    `;
  } else {
    await sql`
      update success_stories
      set name=${name}, level=${level}, year=${year}, quote=${quote || null}, detail=${detail || null}, updated_at=now()
      where id=${id}
    `;
  }

  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!(await requireAdmin())) return new Response("Unauthorized", { status: 401 });
  const url = new URL(req.url);
  const id = Number(url.searchParams.get("id") || "");
  if (!id) return new Response("Bad Request", { status: 400 });
  await sql`delete from success_stories where id=${id}`;
  return Response.json({ ok: true });
}
