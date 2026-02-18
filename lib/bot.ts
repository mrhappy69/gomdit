import { sql } from "./db";
import { tgAnswerCallbackQuery, tgSendMessage } from "./telegram";
import { generateBestieMotivation } from "./openaiClient";

type TgUpdate = any;

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function nowIso() {
  return new Date().toISOString();
}

function parseDob(input: string): Date | null {
  const s = input.trim();
  // Accept YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const d = new Date(s + "T00:00:00Z");
    return isNaN(d.getTime()) ? null : d;
  }
  // Accept DD/MM/YYYY
  const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (m) {
    const [_, dd, mm, yyyy] = m;
    const iso = `${yyyy}-${mm}-${dd}`;
    const d = new Date(iso + "T00:00:00Z");
    return isNaN(d.getTime()) ? null : d;
  }
  return null;
}

function calcAge(dob: Date): number {
  const now = new Date();
  let age = now.getUTCFullYear() - dob.getUTCFullYear();
  const m = now.getUTCMonth() - dob.getUTCMonth();
  if (m < 0 || (m === 0 && now.getUTCDate() < dob.getUTCDate())) age--;
  return age;
}

async function getSession(userId: string) {
  const rows = await sql`select telegram_user_id, state, data from user_sessions where telegram_user_id = ${userId}::bigint`;
  return rows[0] || null;
}

async function setSession(userId: string, state: string, data: any) {
  await sql`
    insert into user_sessions (telegram_user_id, state, data, updated_at)
    values (${userId}::bigint, ${state}, ${JSON.stringify(data)}::jsonb, now())
    on conflict (telegram_user_id)
    do update set state = excluded.state, data = excluded.data, updated_at = now()
  `;
}

async function clearSession(userId: string) {
  await sql`delete from user_sessions where telegram_user_id = ${userId}::bigint`;
}

function mainMenuText() {
  return [
    "Hai bestie! 🌸 Selamat datang di <b>Hi Vision Bot</b>.",
    "Aku bisa bantu kamu belajar asuransi Allianz, bisnis Vision Allianz, dan kasih motivasi biar semangat terus ✨",
    "",
    "Pilih menu ya:",
    "👉 /kelas",
    "👉 /kisah",
    "👉 /motivasi",
    "👉 /ngobrol",
    "👉 /faq",
  ].join("\n");
}

function kelasKeyboard() {
  const rows = [
    [{ text: "VC1 — Dasar Allianz", callback_data: "kelas:VC1" }],
    [{ text: "VC2 — Allianz Life", callback_data: "kelas:VC2" }],
    [{ text: "VC3 — Allianz Health", callback_data: "kelas:VC3" }],
    [{ text: "VC4 — Allianz General", callback_data: "kelas:VC4" }],
    [{ text: "VC5 — Vision Allianz", callback_data: "kelas:VC5" }],
    [{ text: "VC6 — Strategi Marketing", callback_data: "kelas:VC6" }],
    [{ text: "VC7 — Studi Kasus", callback_data: "kelas:VC7" }],
    [{ text: "BSP — Motivasi Sukses", callback_data: "kelas:BSP" }],
  ];
  return { inline_keyboard: rows };
}

function kisahKeyboard(stories: any[]) {
  const rows = stories.slice(0, 8).map((s) => [{ text: `${s.name} — ${s.level} ${s.year}`, callback_data: `kisah:${s.id}` }]);
  rows.push([{ text: "🔙 Menu", callback_data: "menu:home" }]);
  return { inline_keyboard: rows };
}

function produkKeyboard(products: any[]) {
  const rows = products.slice(0, 8).map((p) => [{ text: p.name, callback_data: `produk:${p.key}` }]);
  rows.push([{ text: "🔙 Menu", callback_data: "menu:home" }]);
  return { inline_keyboard: rows };
}

function ngobrolProductKeyboard(products: any[]) {
  const rows = products.slice(0, 8).map((p) => [{ text: p.name, callback_data: `ngobrol:prod:${p.key}` }]);
  rows.push([{ text: "❌ Batal", callback_data: "ngobrol:cancel" }]);
  return { inline_keyboard: rows };
}

async function handleCommand(chatId: number, userId: string, text: string) {
  const t = text.trim();

  if (t === "/start" || t.startsWith("/start ")) {
    await tgSendMessage(chatId, mainMenuText(), { parse_mode: "HTML", reply_markup: { keyboard: [[{ text: "/kelas" }, { text: "/motivasi" }], [{ text: "/kisah" }, { text: "/ngobrol" }]], resize_keyboard: true } });
    return;
  }

  if (t === "/kelas") {
    await tgSendMessage(chatId, "Pilih kelasnya ya bestie 👇", { reply_markup: kelasKeyboard() });
    return;
  }

  if (t === "/kisah") {
    const stories = await sql`select id, name, level, year from success_stories order by year desc, id desc limit 20`;
    if (!stories.length) {
      await tgSendMessage(chatId, "Belum ada kisah sukses di database. Admin bisa tambah dari /dashboard ya bestie 🙌");
      return;
    }
    const lines = ["🌟 <b>Kisah Sukses Allianz</b> 🌟", ...stories.slice(0, 3).map((s, i) => `${i+1}️⃣ ${escapeHtml(s.name)} — ${escapeHtml(s.level)} ${s.year}`), "", "Mau baca detail kisah siapa, bestie?"];
    await tgSendMessage(chatId, lines.join("\n"), { reply_markup: kisahKeyboard(stories) });
    return;
  }

  if (t === "/motivasi") {
    const msg = await generateBestieMotivation();
    await tgSendMessage(chatId, msg);
    return;
  }

  if (t === "/faq") {
    const msg = [
      "❓ <b>FAQ Singkat</b>",
      "• /kelas — materi VC1–VC7 + BSP",
      "• /kisah — kisah sukses MDRT/MDiT/TOT",
      "• /motivasi — motivasi ala bestie",
      "• /ngobrol — simulasi premi (berdasarkan tabel rate)",
      "",
      "<i>Catatan:</i> Bot ini bersifat edukasi/simulasi. Detail resmi tetap mengacu ke situs Allianz.",
    ].join("\n");
    await tgSendMessage(chatId, msg);
    return;
  }

  if (t === "/ngobrol") {
    const products = await sql`select key, name, url from products order by name asc limit 50`;
    if (!products.length) {
      await tgSendMessage(chatId, "Bestie, daftar produk belum di-set. Admin bisa isi di /dashboard dulu ya 🙏");
      return;
    }
    await setSession(userId, "ngobrol", { step: "pick_product" });
    await tgSendMessage(chatId, "Oke bestie, mau simulasi premi untuk produk yang mana? 👇", { reply_markup: ngobrolProductKeyboard(products) });
    return;
  }

  if (t === "/cancel") {
    await clearSession(userId);
    await tgSendMessage(chatId, "Sip bestie, aku batalin prosesnya. Mau lanjut apa? /start");
    return;
  }

  // If user types /produk <key>
  if (t.startsWith("/produk")) {
    const parts = t.split(/\s+/);
    const key = (parts[1] || "").trim();
    if (!key) {
      const products = await sql`select key, name from products order by name asc limit 20`;
      await tgSendMessage(chatId, "Pakai format: <code>/produk KEY</code>\nContoh: <code>/produk allianz_health</code>\n\nDaftar singkat:\n" +
        products.map(p => `• <code>${escapeHtml(p.key)}</code> — ${escapeHtml(p.name)}`).join("\n"), { parse_mode: "HTML" });
      return;
    }
    const rows = await sql`select name, url from products where key = ${key}`;
    if (!rows[0]) {
      await tgSendMessage(chatId, "Key produk belum ketemu bestie. Coba /produk dulu untuk lihat daftar.");
      return;
    }
    await tgSendMessage(chatId, `✨ <b>${escapeHtml(rows[0].name)}</b>\nLink resmi: ${escapeHtml(rows[0].url)}`, { disable_web_page_preview: false });
    return;
  }

  // If in session (wizard)
  const session = await getSession(userId);
  if (session?.state === "ngobrol") {
    await handleNgobrolText(chatId, userId, t, session.data);
    return;
  }

  // default gentle
  await tgSendMessage(chatId, "Bestie, aku siap bantu 🙌\nKetik /start untuk menu, atau /kelas untuk belajar.");
}

async function handleNgobrolText(chatId: number, userId: string, text: string, data: any) {
  const step = data?.step;

  if (step === "ask_name") {
    data.name = text.slice(0, 80);
    data.step = "ask_dob";
    await setSession(userId, "ngobrol", data);
    await tgSendMessage(chatId, "Oke bestie! Sekarang tanggal lahirnya format <b>YYYY-MM-DD</b> (contoh: 1990-08-17) atau <b>DD/MM/YYYY</b> ya 😊");
    return;
  }

  if (step === "ask_dob") {
    const dob = parseDob(text);
    if (!dob) {
      await tgSendMessage(chatId, "Format tanggal lahirnya belum kebaca bestie 🙏 Coba lagi: <b>YYYY-MM-DD</b> atau <b>DD/MM/YYYY</b>.");
      return;
    }
    data.dob = dob.toISOString().slice(0, 10);
    data.age = calcAge(dob);
    data.step = "ask_phone";
    await setSession(userId, "ngobrol", data);
    await tgSendMessage(chatId, "Sip! Terakhir nomor HP (contoh: 08xxxxxxxxxx). Tenang, kalau kamu gak mau disimpan, bot ini bisa jalan tanpa menyimpan lead 🙌");
    return;
  }

  if (step === "ask_phone") {
    const phone = text.replace(/\s+/g, "");
    if (!/^\+?\d{9,15}$/.test(phone) && !/^0\d{8,14}$/.test(phone)) {
      await tgSendMessage(chatId, "Nomor HP-nya kayaknya belum valid bestie. Coba format angka aja ya (mis: 08123456789).");
      return;
    }
    data.phone = phone;
    data.step = "done";
    await setSession(userId, "ngobrol", data);

    const name = data.name || "Bestie";
    const age = Number(data.age ?? 0);
    const productKey = data.product_key;
    const product = (await sql`select name, url from products where key=${productKey}`)[0];

    const rate = (await sql`
      select rate_monthly, currency
      from premium_rates
      where product_key = ${productKey}
        and ${age} between age_min and age_max
      order by age_min asc
      limit 1
    `)[0];

    if (!rate) {
      await tgSendMessage(chatId, `Bestie, aku belum nemu rate untuk usia ${age} tahun di produk ini 🙏\nMinta admin update tabel premi di /dashboard ya.`);
      await clearSession(userId);
      return;
    }

    const rp = new Intl.NumberFormat("id-ID").format(Number(rate.rate_monthly));
    const link = product?.url ? `\n\nLink resmi: ${escapeHtml(product.url)}` : "";
    const out = [
      `Bestie, simulasi premi untuk <b>${escapeHtml(name)}</b> usia <b>${age}</b> tahun adalah <b>Rp ${rp}/bulan</b>.`,
      "<span class='small'></span>",
      "",
      "<i>Catatan:</i> Ini simulasi berdasarkan tabel rate internal. Untuk detail manfaat & syarat resmi, cek link resmi ya bestie.",
      link,
    ].join("\n");

    await tgSendMessage(chatId, out, { disable_web_page_preview: false });
    await clearSession(userId);
    return;
  }

  // fallback
  await tgSendMessage(chatId, "Bestie, aku lagi di mode simulasi. Kamu bisa /cancel untuk batal, atau mulai lagi /ngobrol.");
}

async function handleCallback(chatId: number, userId: string, cb: any) {
  const data = String(cb.data || "");

  if (data === "menu:home") {
    await tgSendMessage(chatId, mainMenuText(), { parse_mode: "HTML" });
    return;
  }

  if (data.startsWith("kelas:")) {
    const code = data.split(":")[1];
    const mat = (await sql`select code, title, body, media_url from materials where code=${code}`)[0];
    if (!mat) {
      await tgSendMessage(chatId, `Materi <b>${escapeHtml(code)}</b> belum ada. Admin bisa isi dari /dashboard ya 🙌`);
      return;
    }
    const msg = [
      `📚 <b>${escapeHtml(mat.code)} — ${escapeHtml(mat.title)}</b>`,
      "",
      escapeHtml(mat.body || ""),
      mat.media_url ? `\n\nMedia: ${escapeHtml(mat.media_url)}` : "",
    ].join("\n");
    await tgSendMessage(chatId, msg, { disable_web_page_preview: false });
    return;
  }

  if (data.startsWith("kisah:")) {
    const id = Number(data.split(":")[1]);
    const s = (await sql`select name, level, year, quote, detail from success_stories where id=${id}`)[0];
    if (!s) {
      await tgSendMessage(chatId, "Kisahnya belum ketemu bestie 🙏");
      return;
    }
    const msg = [
      `🌟 <b>${escapeHtml(s.name)}</b> — ${escapeHtml(s.level)} ${s.year}`,
      s.quote ? `“${escapeHtml(s.quote)}”` : "",
      "",
      escapeHtml(s.detail || ""),
      "",
      "Mau baca kisah lain? /kisah",
    ].join("\n");
    await tgSendMessage(chatId, msg);
    return;
  }

  if (data.startsWith("produk:")) {
    const key = data.split(":")[1];
    const p = (await sql`select name, url from products where key=${key}`)[0];
    if (!p) {
      await tgSendMessage(chatId, "Produk belum ketemu bestie 🙏");
      return;
    }
    await tgSendMessage(chatId, `✨ <b>${escapeHtml(p.name)}</b>\nLink resmi: ${escapeHtml(p.url)}`, { disable_web_page_preview: false });
    return;
  }

  if (data.startsWith("ngobrol:prod:")) {
    const key = data.split(":").slice(2).join(":");
    const p = (await sql`select key, name, url from products where key=${key}`)[0];
    if (!p) {
      await tgSendMessage(chatId, "Produk belum ketemu bestie 🙏");
      return;
    }
    await setSession(userId, "ngobrol", { step: "ask_name", product_key: key, picked_at: nowIso() });
    await tgSendMessage(chatId, `Sip! Produk: <b>${escapeHtml(p.name)}</b> ✅\nSekarang nama kamu (atau nama tertanggung) siapa, bestie?`);
    return;
  }

  if (data === "ngobrol:cancel") {
    await clearSession(userId);
    await tgSendMessage(chatId, "Oke bestie, dibatalin ya. Balik ke /start 🙌");
    return;
  }

  // Unknown callback
  await tgSendMessage(chatId, "Klikannya belum aku kenal bestie 😅 Coba /start ya.");
}

export async function handleTelegramUpdate(update: TgUpdate) {
  if (update?.message) {
    const chatId = update.message.chat.id;
    const userId = String(update.message.from?.id || "");
    const text = update.message.text || "";
    if (!chatId || !userId) return;
    await handleCommand(chatId, userId, text);
    return;
  }

  if (update?.callback_query) {
    const cb = update.callback_query;
    const chatId = cb.message?.chat?.id;
    const userId = String(cb.from?.id || "");
    if (!chatId || !userId) return;

    // Acknowledge fast to remove loading spinner
    await tgAnswerCallbackQuery(cb.id).catch(() => {});
    await handleCallback(chatId, userId, cb);
    return;
  }
}
