import { overlayOwner } from "@/lib/account";
import { ledgerReady } from "@/lib/limits";
import { prisma } from "@/lib/prisma";

export const maxDuration = 30;
export async function GET(req: Request) {
  if (!ledgerReady()) return new Response(null, { status: 503 });
  const creatorId = overlayOwner(new URL(req.url).searchParams.get("key") ?? "");
  if (!creatorId) return new Response(null, { status: 401 });
  const last = req.headers.get("last-event-id");
  if (last && !/^\d{1,18}$/.test(last)) return new Response(null, { status: 400 });
  let cursor = last ? BigInt(last) : (await prisma.liveAlert.findFirst({ where: { creatorId }, orderBy: { id: "desc" }, select: { id: true } }))?.id ?? 0n;
  let stopped = false;
  const stream = new ReadableStream({
    async start(controller) {
      const send = (s: string) => controller.enqueue(new TextEncoder().encode(s));
      const deadline = Date.now() + 22000;
      try {
        send(`retry: 1000\nid: ${cursor}\ndata: {"type":"connected"}\n\n`);
        while (!req.signal.aborted && !stopped && Date.now() < deadline) {
          const events = await prisma.liveAlert.findMany({ where: { creatorId, id: { gt: cursor } }, orderBy: { id: "asc" }, take: 40, include: { charge: true } });
          if (req.signal.aborted || stopped) break;
          for (const { id, charge } of events) {
            cursor = id;
            const payload = charge ? { type: charge.mode === "sandbox" ? "test" : "donation", name: charge.donorName, message: charge.message, amount: charge.amountCents } : { type: "test", name: "Teste do canal", message: "Seu overlay está conectado.", amount: 100 };
            send(`id: ${id}\ndata: ${JSON.stringify(payload)}\n\n`);
          }
          if (!events.length) send(": keep-alive\n\n");
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      } finally { if (!stopped) controller.close(); }
    }, cancel() { stopped = true; },
  });
  return new Response(stream, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "private, no-store, no-transform", "X-Accel-Buffering": "no" } });
}
