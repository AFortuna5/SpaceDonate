import { ledgerReady } from "./limits";
import { prisma } from "./prisma";

export function paymentMode(channel: string | null) {
  const mode = process.env.PIX_MODE;
  // One merchant API key settles to one account. Never charge for an arbitrary creator.
  if (!ledgerReady() || !channel || channel !== process.env.PIX_CREATOR_ID || !process.env.ABACATEPAY_API_KEY ||
      !process.env.ABACATEPAY_WEBHOOK_HMAC_KEY || !process.env.ABACATEPAY_WEBHOOK_SECRET) return "demo";
  return mode === "live" || mode === "sandbox" ? mode : "demo";
}

export async function openPix(channel: string, mode: "live" | "sandbox", amountCents: number, donorName: string, message: string) {
  const charge = await prisma.charge.create({ data: {
    creatorId: channel, mode, amountCents, donorName, message, expiresAt: new Date(Date.now() + 3600000),
  } });
  const res = await fetch("https://api.abacatepay.com/v2/transparents/create", {
    method: "POST", signal: AbortSignal.timeout(12000), cache: "no-store",
    headers: { Authorization: `Bearer ${process.env.ABACATEPAY_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ method: "PIX", data: { amount: amountCents, externalId: charge.id, expiresIn: 3600 } }),
  });
  const body = await res.json();
  const pix = body?.data;
  if (!res.ok || !body.success || typeof pix?.id !== "string" || pix.amount !== amountCents ||
      pix.devMode !== (mode === "sandbox") || typeof pix.brCode !== "string" ||
      !/^data:image\/png;base64,/.test(pix.brCodeBase64) || !Number.isFinite(Date.parse(pix.expiresAt))) {
    throw new Error("Resposta Pix inválida");
  }
  await prisma.charge.update({ where: { id: charge.id }, data: { providerId: pix.id, expiresAt: new Date(pix.expiresAt) } });
  return { id: charge.id, mode, provider: "abacatepay", brCode: pix.brCode, brCodeBase64: pix.brCodeBase64, expiresAt: pix.expiresAt };
}
