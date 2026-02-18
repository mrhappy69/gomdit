import { requireAdmin } from "@/lib/adminAuth";
import { sql } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  if (!(await requireAdmin())) return new Response("Unauthorized", { status: 401 });
  const rows = await sql`
    select id, product_key, age_min, age_max, rate_monthly, currency, updated_at
    from premium_rates
    order by product_key asc, age_min asc
  `;
  return Response.json({ ok: true, rows });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) return new Response("Unauthorized", { status: 401 });
  const b = await req.json().catch(() => ({}));
  const id = b.id ? Number(b.id) : null;
  const product_key = String(b.product_key || "").trim();
  const age_min = Number(b.age_min);
  const age_max = Number(b.age_max);
  const rate_monthly = Number(b.rate_monthly);
  const currency = String(b.currency || "IDR").trim();

  if (!product_key || !Number.isFinite(age_min) || !Number.isFinite(age_max) || !Number.isFinite(rate_monthly)) {
    return new Response("Bad Request", { status: 400 });
  }

  if (!id) {
    await sql`
      insert into premium_rates (product_key, age_min, age_max, rate_monthly, currency, updated_at)
      values (${product_key}, ${age_min}, ${age_max}, ${rate_monthly}, ${currency}, now())
    `;
  } else {
    await sql`
      update premium_rates
      set product_key=${product_key}, age_min=${age_min}, age_max=${age_max}, rate_monthly=${rate_monthly}, currency=${currency}, updated_at=now()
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
  await sql`delete from premium_rates where id=${id}`;
  return Response.json({ ok: true });
}
