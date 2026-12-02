import { currentUser } from "@/lib/account";
import { enabledProvider } from "@/lib/social";
import { ledgerReady } from "@/lib/limits";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await currentUser();
  const linked = ledgerReady() && user ? await prisma.socialIdentity.findMany({ where: { userId: user.id }, select: { provider: true } }) : [];
  return Response.json({ providers: ['youtube','twitch'].map(name => ({ name, enabled: !!enabledProvider(name), linked: linked.some(p => p.provider === name) })) }, { headers: { 'Cache-Control': 'no-store' } });
}
