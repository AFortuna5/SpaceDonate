import { currentUser } from "@/lib/account";
import { ledgerReady, limited } from "@/lib/limits";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  if (!ledgerReady()) return Response.json({ error: "Ative o banco de alertas primeiro." }, { status: 503 });
  if (req.headers.get("origin") && req.headers.get("origin") !== new URL(req.url).origin) return new Response(null, { status: 403 });
  const user = await currentUser();
  if (!user) return new Response(null, { status: 401 });
  const denied = await limited(req, "test-alert", 5, user.id);
  if (denied) return denied;
  await prisma.$transaction(async tx => {
    await tx.$queryRaw`SELECT id FROM "User" WHERE id=${user.id} FOR UPDATE`;
    await tx.liveAlert.create({ data: { creatorId: user.id } });
  });
  return Response.json({ ok: true });
}
