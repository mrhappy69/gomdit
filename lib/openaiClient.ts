import OpenAI from "openai";
import { CFG } from "./config";

let client: OpenAI | null = null;

export function getOpenAI() {
  if (!CFG.OPENAI_API_KEY) return null;
  if (!client) client = new OpenAI({ apiKey: CFG.OPENAI_API_KEY });
  return client;
}

export async function generateBestieMotivation(topic?: string) {
  const oai = getOpenAI();
  if (!oai) {
    // fallback statis kalau belum set OPENAI_API_KEY
    return "Bestie, sukses itu bukan kebetulan—itu hasil dari konsistensi kecil yang kamu ulang tiap hari 💪✨";
  }

  const prompt = `Kamu adalah bot Telegram ala bestie: ramah, santai, semangat, pakai emoji secukupnya.
Buat 1 motivasi super singkat (1-2 kalimat) untuk agen/bisnis asuransi Allianz & Vision.
${topic ? `Topik: ${topic}` : ""}

Aturan:
- Jangan berjanji hasil (mis. pasti kaya).
- Hindari klaim medis/keuangan spesifik.
- Nada: hangat, ngangkat semangat, 'bestie vibes'.`;

  const resp = await oai.responses.create({
    model: CFG.OPENAI_MODEL,
    input: prompt,
    max_output_tokens: 120,
  });

  // SDK punya output_text helper (lihat docs).
  // Tapi untuk safety, fallback parse.
  // @ts-ignore
  const text = (resp as any).output_text || "";
  return (text || "").trim() || "Bestie, kamu lebih kuat dari yang kamu kira. Satu langkah kecil hari ini = satu kemenangan besar nanti ✨";
}
