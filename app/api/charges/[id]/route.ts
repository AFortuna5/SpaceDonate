import { chargeStatus } from '@/lib/charge-status';
import { ledgerReady } from '@/lib/limits';
import { prisma } from '@/lib/prisma';

export async function GET(_: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!ledgerReady() || !/^[a-f0-9-]{36}$/.test(id)) return new Response(null, { status: 404 });
  // The unguessable checkout receipt only exposes payment status; no identity or message.
  const charge = await prisma.charge.findUnique({ where: { id }, select: { status: true, expiresAt: true } });
  if (!charge) return new Response(null, { status: 404 });
  return Response.json({ status: chargeStatus(charge.status, charge.expiresAt) }, { headers: { 'Cache-Control': 'private, no-store' } });
}
