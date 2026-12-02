import jwt from "jsonwebtoken";

export interface AuthTokenPayload {
  id: string;
  email: string;
}

export function sessionSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) throw new Error("JWT_SECRET precisa ter ao menos 32 bytes");
  return secret;
}

export function signAuthToken(payload: AuthTokenPayload) {
  return jwt.sign({ ...payload, signedAt: Date.now() }, sessionSecret(), { algorithm: "HS256", expiresIn: "7d" });
}

export function verifyAuthToken(token: string) {
  const payload = jwt.verify(token, sessionSecret(), { algorithms: ["HS256"] });
  if (typeof payload === "string" || typeof payload.id !== "string" || typeof payload.email !== "string") throw new Error("Sessão inválida");
  return { id: payload.id, email: payload.email, issuedAt: Number(payload.signedAt ?? (payload.iat ?? 0) * 1000) };
}
