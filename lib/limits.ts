import { createHmac } from "node:crypto";
import { sessionSecret } from "./auth";
import { prisma } from "./prisma";

export const ledgerReady = () => process.env.LEDGER_ENABLED === "true";
const recent = new Map<string, { hits: number; until: number }>();

export async function limited(req: Request, action: string, max: number, identity?: string) {
  // Vercel overwrites this header at its edge. Never trust a client-supplied IP off Vercel.
  const ip = process.env.VERCEL ? req.headers.get("x-vercel-forwarded-for")?.split(",")[0] : null;
  const key = createHmac("sha256", sessionSecret()).update(`${action}:${identity ?? ip ?? "local"}`).digest("hex");
  const now = Date.now();
  const until = new Date(now + 60000);
  let hits: number;
  if (ledgerReady()) {
    const [result] = await prisma.$queryRaw<{ hits: number }[]>`
      INSERT INTO "RequestLimit" ("key","hits","expiresAt") VALUES (${key},1,${until})
      ON CONFLICT ("key") DO UPDATE SET
        "hits" = CASE WHEN "RequestLimit"."expiresAt" <= NOW() THEN 1 ELSE "RequestLimit"."hits"+1 END,
        "expiresAt" = CASE WHEN "RequestLimit"."expiresAt" <= NOW() THEN EXCLUDED."expiresAt" ELSE "RequestLimit"."expiresAt" END
      RETURNING "hits"`;
    hits = result.hits;
    if (Math.random() < 0.01) await prisma.requestLimit.deleteMany({ where: { expiresAt: { lt: new Date(now) } } });
  } else {
    if (recent.size >= 10000) for (const [k,v] of recent) if (v.until <= now) recent.delete(k);
    const old = recent.get(key);
    const counter = old && old.until > now ? old : { hits: 0, until: +until };
    hits = ++counter.hits;
    if (recent.size < 10000 || old) recent.set(key, counter);
    else hits = max + 1;
  }
  return hits > max ? Response.json({ error: "Aguarde um minuto antes de tentar novamente." }, { status: 429, headers: { "Retry-After": "60" } }) : null;
}
