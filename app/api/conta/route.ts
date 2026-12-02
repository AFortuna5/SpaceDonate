import { randomBytes, createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { currentUser } from "@/lib/account";
import { ledgerReady, limited } from "@/lib/limits";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  if (!ledgerReady()) return Response.json({ error: 'Serviço ainda não ativado.' }, { status: 503 });
  const data = await req.json().catch(() => null);
  const purpose = data?.purpose;
  if (purpose !== 'reset' && purpose !== 'verify') return Response.json({ error: 'Ação inválida.' }, { status: 400 });
  const limit = await limited(req, 'account-ticket', 8);
  if (limit) return limit;
  const digest = (token: string) => createHash('sha256').update(token).digest('hex');
  if (data.token) {
    if (typeof data.token !== 'string' || !/^[a-f0-9]{64}$/.test(data.token)) return Response.json({ error: 'Link inválido.' }, { status: 400 });
    if (purpose === 'reset' && (typeof data.password !== 'string' || data.password.length < 8 || Buffer.byteLength(data.password) > 72)) return Response.json({ error: 'Use ao menos 8 caracteres e até 72 bytes.' }, { status: 400 });
    const hash = digest(data.token);
    const ticket = await prisma.accountTicket.findUnique({ where: { hash } });
    if (!ticket || ticket.purpose !== purpose || +ticket.expiresAt <= Date.now()) return Response.json({ error: 'Link expirado. Solicite outro.' }, { status: 400 });
    const passwordHash = purpose === 'reset' ? await bcrypt.hash(data.password, 10) : '';
    const ok = await prisma.$transaction(async tx => {
      await tx.$queryRaw`SELECT id FROM "User" WHERE id=${ticket.userId} FOR UPDATE`;
      const used = await tx.accountTicket.deleteMany({ where: { hash, expiresAt: { gt: new Date() } } });
      if (!used.count) return false;
      await tx.accountTicket.deleteMany({ where: { userId: ticket.userId, purpose } });
      await tx.user.update({ where: { id: ticket.userId }, data: passwordHash ? { passwordHash, passwordChangedAt: new Date() } : { verifiedAt: new Date() } });
      return true;
    });
    return Response.json(ok ? { message: purpose === 'reset' ? 'Senha alterada. Entre com a nova senha.' : 'E-mail confirmado.' } : { error: 'Link já utilizado.' }, { status: ok ? 200 : 400 });
  }
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM || !process.env.PUBLIC_BASE_URL) return Response.json({ error: 'Envio de e-mail ainda não configurado.' }, { status: 503 });
  const message = 'Se a conta estiver disponível, você receberá um link por e-mail.';
  if (purpose === 'reset' && (typeof data.email !== 'string' || data.email.length > 254)) return Response.json({ error: 'Informe seu e-mail.' }, { status: 400 });
  const user = purpose === 'verify' ? await currentUser() : await prisma.user.findFirst({ where: { email: { equals: data.email.trim(), mode: 'insensitive' } }, select: { id: true, email: true } });
  if (!user) return Response.json({ message });
  const frequent = await limited(req, 'email-target', 1, user.id);
  if (frequent) return Response.json({ message });
  const token = randomBytes(32).toString('hex');
  await prisma.accountTicket.create({ data: { hash: digest(token), purpose, userId: user.id, expiresAt: new Date(Date.now() + 900000) } });
  const url = new URL('/conta', process.env.PUBLIC_BASE_URL);
  url.hash = new URLSearchParams({ token, purpose }).toString();
  const subject = purpose === 'verify' ? 'Confirme seu e-mail no SpaceDonate' : 'Redefina sua senha no SpaceDonate';
  const mail = await fetch('https://api.resend.com/emails', { method: 'POST', signal: AbortSignal.timeout(10000), headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [user.email], subject, text: `${subject}: ${url.href}\nO link vale por 15 minutos. Se não foi você, ignore esta mensagem.` }) });
  if (!mail.ok) console.error('Falha no envio de e-mail:', mail.status);
  return Response.json({ message });
}
