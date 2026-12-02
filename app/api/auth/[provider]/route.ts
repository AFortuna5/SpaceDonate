import { NextRequest } from "next/server";
import { social } from "@/lib/social";

export async function GET(req: NextRequest, ctx: { params: Promise<{ provider: string }> }) {
  return social(req, (await ctx.params).provider, false);
}
