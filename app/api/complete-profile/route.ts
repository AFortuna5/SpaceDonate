import { currentUser } from "@/lib/account";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return new Response(null, { status: 401 });
  const data = await req.json().catch(() => null);
  const name = data?.creatorName;
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 40) return Response.json({ error: 'Use de 1 a 40 caracteres.' }, { status: 400 });
  try { await prisma.user.update({ where: { id: user.id }, data: { creatorName: name.trim() }, select: { id: true } }); }
  catch (e) { if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') return Response.json({ error: 'Esse nome já está em uso.' }, { status: 409 }); throw e; }
  return Response.json({ ok: true });
}
