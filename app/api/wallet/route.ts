import { currentUser } from "@/lib/account";
import { ledgerReady } from "@/lib/limits";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const owner = await currentUser();
  if (!owner) return new Response(null, { status: 401 });
  if (!ledgerReady()) return Response.json({ error: 'Histórico ainda não ativado.' }, { status: 503 });
  const charges = await prisma.charge.findMany({ where: { creatorId: owner.id }, orderBy: { createdAt: 'desc' }, take: 50,
    select: { id: true, amountCents: true, donorName: true, mode: true, status: true, expiresAt: true, createdAt: true } });
  return Response.json({ charges: charges.map(c => ({ ...c, status: c.status === 'PENDING' && +c.expiresAt <= Date.now() ? 'EXPIRED' : c.status })) }, { headers: { 'Cache-Control': 'private, no-store' } });
}
