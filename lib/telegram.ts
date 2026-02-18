import { URLS } from "./config";

type SendMessageOpts = {
  parse_mode?: "HTML" | "MarkdownV2";
  disable_web_page_preview?: boolean;
  reply_markup?: any;
};

export async function tgSendMessage(chatId: number | string, text: string, opts: SendMessageOpts = {}) {
  const url = `${URLS.telegramApi()}/sendMessage`;
  const body = {
    chat_id: chatId,
    text,
    parse_mode: opts.parse_mode ?? "HTML",
    disable_web_page_preview: opts.disable_web_page_preview ?? true,
    reply_markup: opts.reply_markup,
  };
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    console.error("tgSendMessage failed", res.status, t);
  }
}

export async function tgAnswerCallbackQuery(callbackQueryId: string, text?: string) {
  const url = `${URLS.telegramApi()}/answerCallbackQuery`;
  const body: any = { callback_query_id: callbackQueryId };
  if (text) body.text = text;
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) console.error("answerCallbackQuery failed", await res.text().catch(() => ""));
}
