import { verifyQStashRequestOrThrow } from "@/lib/qstash";
import { handleTelegramUpdate } from "@/lib/bot";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const rawBody = await req.text();
  try {
    await verifyQStashRequestOrThrow(req, rawBody);
  } catch (e) {
    console.error("QStash signature verify failed", e);
    return new Response("Unauthorized", { status: 401 });
  }

  const payload = JSON.parse(rawBody || "{}");
  const update = payload.update;
  if (!update) return new Response("Bad Request", { status: 400 });

  await handleTelegramUpdate(update);
  return new Response("OK", { status: 200 });
}
