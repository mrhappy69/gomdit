import crypto from "crypto";
import { jwtVerify } from "jose";
import { CFG, URLS } from "./config";

function sha256Base64Url(input: string) {
  // base64url per RFC 4648
  const hash = crypto.createHash("sha256").update(input).digest("base64");
  return hash.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function verifyWithKey(signatureJwt: string, rawBody: string, expectedUrl: string, signingKey: string) {
  const enc = new TextEncoder();
  const { payload, protectedHeader } = await jwtVerify(signatureJwt, enc.encode(signingKey), {
    issuer: "Upstash",
    subject: expectedUrl,
    algorithms: ["HS256"],
    clockTolerance: 10, // seconds
  });

  const bodyClaim = (payload as any).body;
  if (!bodyClaim || typeof bodyClaim !== "string") {
    throw new Error("Missing body claim");
  }
  const computed = sha256Base64Url(rawBody);
  if (computed !== bodyClaim) {
    throw new Error("Body hash mismatch");
  }
  return { payload, protectedHeader };
}

export async function verifyQStashRequestOrThrow(req: Request, rawBody: string) {
  const signature = req.headers.get("upstash-signature") || req.headers.get("Upstash-Signature");
  if (!signature) throw new Error("Missing Upstash-Signature");
  const expectedUrl = URLS.worker();

  try {
    return await verifyWithKey(signature, rawBody, expectedUrl, CFG.QSTASH_CURRENT_SIGNING_KEY);
  } catch (e1) {
    if (CFG.QSTASH_NEXT_SIGNING_KEY) {
      return await verifyWithKey(signature, rawBody, expectedUrl, CFG.QSTASH_NEXT_SIGNING_KEY);
    }
    throw e1;
  }
}

export async function enqueueToQStash(payload: any) {
  const dest = URLS.worker();
  const url = `https://qstash.upstash.io/v2/publish/${encodeURIComponent(dest)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "authorization": `Bearer ${CFG.QSTASH_TOKEN}`,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(`QStash publish failed: ${res.status} ${t}`);
  }
  return await res.json().catch(() => ({}));
}
