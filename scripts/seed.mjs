import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  console.error("Missing DATABASE_URL");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);

async function main() {
  console.log("Seeding...");

  // materials
  const materials = [
    ["VC1","Dasar Asuransi Allianz","Ringkas: konsep risiko, premi, polis, manfaat, dan cara kerja proteksi.",""],
    ["VC2","Produk Allianz Life","Ringkas: proteksi jiwa + perencanaan finansial (sesuaikan materi internal).",""],
    ["VC3","Allianz Health","Ringkas: proteksi kesehatan, rawat inap, dan pentingnya limit yang tepat.","https://www.allianz.co.id/produk/health"],
    ["VC4","Allianz General","Ringkas: proteksi aset & bisnis (property, kendaraan, dll).",""],
    ["VC5","Vision Allianz","Ringkas: model bisnis, jenjang, budaya coaching, dan referral loop.",""],
    ["VC6","Strategi Marketing","Ringkas: target market, script, follow-up, dan konsistensi activity.",""],
    ["VC7","Studi Kasus Sukses","Ringkas: contoh arsitektur proteksi & cara closing yang elegan.",""],
    ["BSP","Motivasi Sukses Asuransi","Bestie vibes: disiplin kecil hari ini, hasil besar besok.",""],
  ];

  for (const [code,title,body,media] of materials) {
    await sql`
      insert into materials (code,title,body,media_url,updated_at)
      values (${code},${title},${body},${media||null},now())
      on conflict (code) do update set title=excluded.title, body=excluded.body, media_url=excluded.media_url, updated_at=now()
    `;
  }

  // products
  const products = [
    ["allianz_health","Allianz Health","https://www.allianz.co.id/produk/health","Health"],
    ["allianz_life","Allianz Life","https://www.allianz.co.id/produk/life","Life"],
    ["allianz_general","Allianz General","https://www.allianz.co.id/produk/general","General"],
  ];
  for (const [key,name,url,category] of products) {
    await sql`
      insert into products (key,name,url,category,updated_at)
      values (${key},${name},${url},${category||null},now())
      on conflict (key) do update set name=excluded.name, url=excluded.url, category=excluded.category, updated_at=now()
    `;
  }

  // sample rates (dummy)
  const rateRows = [
    ["allianz_health", 0, 17, 350000],
    ["allianz_health", 18, 35, 1200000],
    ["allianz_health", 36, 45, 1600000],
    ["allianz_health", 46, 55, 2200000],
    ["allianz_health", 56, 99, 3200000],
  ];
  for (const [pk, a1, a2, r] of rateRows) {
    await sql`
      insert into premium_rates (product_key, age_min, age_max, rate_monthly, currency, updated_at)
      values (${pk},${a1},${a2},${r},"IDR",now())
    `;
  }

  // stories sample
  const stories = [
    ["Budi Santoso","MDRT",2024,"Konsisten itu mahal, tapi hasilnya bikin bangga.","Mulai dari 1 closing per minggu. Fokus di follow-up dan edukasi klien."],
    ["Siti Rahma","MDiT",2025,"Aku cuma menang di disiplin harian.","Setiap hari: 10 reach-out, 3 appointment, 1 follow-up yang tuntas."],
    ["Andi Wijaya","TOT",2023,"Bangun sistem, bukan cuma semangat.","Rekrut, coaching, dan jaga persistency. Tim kuat = income stabil."],
  ];
  for (const s of stories) {
    await sql`
      insert into success_stories (name, level, year, quote, detail, updated_at)
      values (${s[0]},${s[1]},${s[2]},${s[3]},${s[4]},now())
    `;
  }

  console.log("Done ✅");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
