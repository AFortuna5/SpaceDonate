import { currentUser } from "@/lib/account";
import { ledgerReady, limited } from "@/lib/limits";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  if (!ledgerReady()) return Response.json({ error: "Ative o banco de alertas primeiro." }, { status: 503 });
  const origin = req.headers.get("origin");
  const expected = process.env.PUBLIC_BASE_URL ? new URL(process.env.PUBLIC_BASE_URL).origin : null;
  if (req.headers.get("sec-fetch-site") === "cross-site" || (origin && (expected ? origin !== expected : new URL(origin).host !== req.headers.get("host")))) return new Response(null, { status: 403 });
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
