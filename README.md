# GoMDiT Bot — @gomdit_bot (Vercel + Next.js + QStash + Neon)

Bot Telegram “bestie vibes” untuk edukasi Allianz/Vision + motivasi + simulasi premi.
Arsitektur **Opsi 2**: webhook cepat → enqueue ke QStash → worker proses update.

## 0) Yang kamu butuhkan (gratisan)
1) **Vercel** (hosting)
2) **Neon Postgres** (DB free) — atau Postgres lain
3) **Upstash QStash** (queue free)
4) (Opsional) **OpenAI API Key** untuk motivasi real-time. Kalau belum ada, bot pakai motivasi statis.

> Catatan: OpenAI SDK resmi `openai` direkomendasikan untuk Node.js. Lihat quickstart OpenAI.  
> Referensi: OpenAI Developer Quickstart & Responses API docs.  

## 1) Setup Database (Neon)
1. Buat project di Neon → ambil `DATABASE_URL`.
2. Jalankan file `schema.sql` di Neon (SQL Editor).
3. (Opsional) Jalankan seed data:
   ```bash
   npm i
   npm run seed
   ```

## 2) Setup QStash
1. Buat QStash di Upstash → ambil:
   - `QSTASH_TOKEN`
   - `QSTASH_CURRENT_SIGNING_KEY`
   - `QSTASH_NEXT_SIGNING_KEY` (opsional)
2. Bot akan publish job ke endpoint worker: `/api/worker/process`
3. Worker memverifikasi request QStash via `Upstash-Signature` (JWT HS256) + body hash (sha256 base64url) sesuai docs Upstash.

## 3) Environment Variables (Vercel / local)
Copy `.env.example` jadi `.env.local` lalu isi:

- `BASE_URL` = `https://<app>.vercel.app`
- `TELEGRAM_BOT_TOKEN` = token bot (rahasia)
- `TELEGRAM_WEBHOOK_SECRET` = string random (buat verifikasi header Telegram)
- `DATABASE_URL` = Neon connection string
- `QSTASH_TOKEN` = Upstash token
- `QSTASH_CURRENT_SIGNING_KEY` = signing key
- `QSTASH_NEXT_SIGNING_KEY` = (opsional)
- `OPENAI_API_KEY` = (opsional)
- `OPENAI_MODEL` = default `gpt-4o-mini`
- `ADMIN_USERNAME` / `ADMIN_PASSWORD` = login dashboard
- `JWT_SECRET` = string random panjang

## 4) Set Webhook Telegram
Setelah deploy di Vercel dan env sudah terisi:
```bash
npm run set:webhook
```

Script akan memanggil:
- `setWebhook` ke `https://<BASE_URL>/api/telegram/webhook`
- pakai `secret_token` untuk header verifikasi

## 5) Cara pakai bot
- `/start` — menu
- `/kelas` — VC1–VC7 + BSP (inline keyboard)
- `/kisah` — kisah sukses
- `/motivasi` — motivasi bestie (OpenAI kalau ada)
- `/ngobrol` — wizard simulasi premi (pilih produk → nama → tgl lahir → hp)

## 6) Admin Dashboard
Buka:
- `https://<BASE_URL>/dashboard`

Login pakai `ADMIN_USERNAME` & `ADMIN_PASSWORD`.

Di dashboard, kamu bisa:
- update materi kelas VC1–VC7 + BSP
- update link produk
- update tabel premi (usia → rate)
- update kisah sukses

---

## Catatan penting (biar aman)
- Simulasi premi ini contoh berdasarkan tabel rate internal. Detail resmi tetap rujuk link Allianz.
- Hindari menyimpan data personal jika tidak perlu. Saat ini wizard menyimpan sementara di `user_sessions` untuk step flow.
