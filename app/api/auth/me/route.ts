import { currentUser } from "@/lib/account";

export async function GET() {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Não autenticado." }, { status: 401 });
  const { id, creatorName, email, createdAt, verifiedAt } = user;
  return Response.json({ authenticated: true, user: { id, creatorName, email, createdAt, verified: !!verifiedAt } }, { headers: { "Cache-Control": "no-store" } });
}
