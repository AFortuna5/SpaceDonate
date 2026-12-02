import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { ledgerReady } from "@/lib/limits";

function same(a: string, b: string) {
  const digest = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(digest(a), digest(b));
}

export async function POST(req: Request) {
  const secret = process.env.ABACATEPAY_WEBHOOK_SECRET;
  const key = process.env.ABACATEPAY_WEBHOOK_HMAC_KEY;
  if (!ledgerReady() || !secret || !key) return new Response(null, { status: 503 });
  const provided = req.headers.get("x-webhook-secret") ?? new URL(req.url).searchParams.get("webhookSecret") ?? "";
  if (!same(secret, provided)) return new Response(null, { status: 401 });
  const raw = Buffer.from(await req.arrayBuffer());
  if (raw.length > 262144) return new Response(null, { status: 413 });
  if (!same(createHmac("sha256", key).update(raw).digest("base64"), req.headers.get("x-webhook-signature") ?? "")) return new Response(null, { status: 401 });
  let event;
  try { event = JSON.parse(raw.toString()); } catch { return new Response(null, { status: 400 }); }
  const statuses: Record<string,string> = { "transparent.completed": "PAID", "transparent.refunded": "REFUNDED", "transparent.lost": "LOST" };
  const status = statuses[event?.event];
  if (!Object.hasOwn(statuses, event?.event)) return new Response(null, { status: 204 });
  const pix = event?.data?.transparent;
  if (typeof pix?.id !== "string" || typeof event.devMode !== "boolean" || (status === "PAID" && pix.status !== "PAID")) return new Response(null, { status: 400 });
  let charge = await prisma.charge.findUnique({ where: { providerId: pix.id } });
  // Recover a charge if the provider accepted it but its HTTP response never reached us.
  if (!charge && typeof pix.externalId === 'string') {
    await prisma.charge.updateMany({ where: { id: pix.externalId, providerId: null, amountCents: pix.amount, mode: event.devMode ? 'sandbox' : 'live' }, data: { providerId: pix.id } });
    charge = await prisma.charge.findUnique({ where: { providerId: pix.id } });
  }
  if (!charge) return new Response(null, { status: pix.externalId ? 503 : 204 });
  if (charge.amountCents !== pix.amount || (charge.mode === "sandbox") !== event.devMode) return new Response(null, { status: 409 });
  const settled = charge;
  await prisma.$transaction(async tx => {
    // Serialize per channel before allocating the SSE cursor, including concurrent confirmations.
    await tx.$queryRaw`SELECT id FROM "User" WHERE id=${settled.creatorId} FOR UPDATE`;
    const changed = await tx.charge.updateMany({ where: { id: settled.id, status: { in: status === "PAID" ? ["PENDING", "EXPIRED"] : ["PAID", "PENDING", "EXPIRED"] } }, data: { status } });
    if (status === "PAID" && changed.count) await tx.liveAlert.create({ data: { creatorId: settled.creatorId, chargeId: settled.id } });
  });
  return new Response(null, { status: 204 });
}
