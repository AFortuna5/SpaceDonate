import { currentUser, overlayKey } from "@/lib/account";
import { ledgerReady } from "@/lib/limits";
import { paymentMode } from "@/lib/payments";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await currentUser();
  if (!user) return new Response(null, { status: 401 });
  const enabled = ledgerReady();
  const where = { creatorId: user.id, mode: "live", status: "PAID" };
  const paid = enabled ? await prisma.charge.aggregate({ where, _count: true, _sum: { amountCents: true } }) : null;
  return Response.json({ mode: paymentMode(user.id), paid: paid?._count ?? 0, cents: paid?._sum.amountCents ?? 0,
    overlay: enabled ? `/overlay#key=${overlayKey(user.id)}` : null }, { headers: { "Cache-Control": "private, no-store" } });
}
