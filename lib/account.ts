import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { sessionSecret, verifyAuthToken } from "./auth";
import { ledgerReady } from "./limits";
import { prisma } from "./prisma";

export async function currentUser() {
  const token = (await cookies()).get("token")?.value;
  if (!token) return null;
  let session;
  try { session = verifyAuthToken(token); } catch { return null; }
  const user = await prisma.user.findUnique({ where: { id: session.id }, select: {
    id: true, email: true, creatorName: true, createdAt: true,
    passwordChangedAt: ledgerReady(), verifiedAt: ledgerReady(),
  } });
  if (!user || (user.passwordChangedAt && session.issuedAt <= +user.passwordChangedAt)) return null;
  return user;
}

export function overlayKey(id: string) {
  return jwt.sign({ sub: id }, sessionSecret(), { algorithm: "HS256", audience: "obs", expiresIn: "90d" });
}
export function overlayOwner(key: string) {
  try {
    const data = jwt.verify(key, sessionSecret(), { algorithms: ["HS256"], audience: "obs" });
    return typeof data === "object" && typeof data.sub === "string" ? data.sub : null;
  } catch { return null; }
}
