/**
 * Set Telegram webhook with secret_token.
 * Env required:
 * - TELEGRAM_BOT_TOKEN
 * - BASE_URL  (https://your-app.vercel.app)
 * - TELEGRAM_WEBHOOK_SECRET
 */
if (!process.env.TELEGRAM_BOT_TOKEN) throw new Error("Missing TELEGRAM_BOT_TOKEN");
if (!process.env.BASE_URL) throw new Error("Missing BASE_URL");
if (!process.env.TELEGRAM_WEBHOOK_SECRET) throw new Error("Missing TELEGRAM_WEBHOOK_SECRET");

const token = process.env.TELEGRAM_BOT_TOKEN;
const baseUrl = process.env.BASE_URL.replace(/\/$/, "");
const secret = process.env.TELEGRAM_WEBHOOK_SECRET;

const webhookUrl = `${baseUrl}/api/telegram/webhook`;

const res = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({
    url: webhookUrl,
    secret_token: secret,
    drop_pending_updates: true,
  }),
});

const out = await res.json().catch(() => ({}));
console.log(out);
