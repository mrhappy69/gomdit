import { CFG } from "@/lib/config";
import { enqueueToQStash } from "@/lib/qstash";
import { handleTelegramUpdate } from "@/lib/bot";

export const runtime = "nodejs";

export async function POST(req: Request) {
  // Verify Telegram secret token header
  const secret = req.headers.get("x-telegram-bot-api-secret-token");
  if (!secret || secret !== CFG.TELEGRAM_WEBHOOK_SECRET) {
    return new Response("Unauthorized", { status: 401 });
  }

  // Parse update
  const update = await req.json().catch(() => null);
  if (!update) return new Response("Bad Request", { status: 400 });

  // Enqueue background job (fast path)
  try {
    await enqueueToQStash({ update, receivedAt: new Date().toISOString() });
    // Return quickly
    return new Response("OK", { status: 200 });
  } catch (e) {
    // Fallback: process inline (still return 200)
    console.error("QStash enqueue failed, fallback to inline", e);
    try {
      await handleTelegramUpdate(update);
    } catch (e2) {
      console.error("Inline processing failed", e2);
    }
    return new Response("OK", { status: 200 });
  }
}
