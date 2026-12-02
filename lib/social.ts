import { randomBytes, timingSafeEqual } from "node:crypto";
import jwt from "jsonwebtoken";
import { NextRequest, NextResponse } from "next/server";
import { currentUser } from "./account";
import { sessionSecret, signAuthToken } from "./auth";
import { ledgerReady } from "./limits";
import { prisma } from "./prisma";
import { getOAuthConfig, missingOAuthConfig } from "./oauth";

export function enabledProvider(name: string) {
  if (!ledgerReady() || (name !== 'youtube' && name !== 'twitch')) return null;
  const config = getOAuthConfig(name);
  return config && !missingOAuthConfig(config) ? config : null;
}

export async function social(req: NextRequest, name: string, callback: boolean) {
  const cfg = enabledProvider(name);
  if (!cfg) return Response.json({ error: 'Conexão social indisponível.' }, { status: 503 });
  const origin = process.env.PUBLIC_BASE_URL || req.nextUrl.origin;
  const redirectUri = new URL(`/api/auth/${name}/callback`, origin).href;
  const cookie = `oauth_${name}`;
  const options = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const, path: `/api/auth/${name}/callback` };
  const user = await currentUser();
  if (!callback) {
    const state = randomBytes(32).toString('hex');
    const url = new URL(cfg.authUrl);
    url.search = new URLSearchParams({ client_id: cfg.clientId, redirect_uri: redirectUri, response_type: 'code', scope: name === 'youtube' ? 'openid' : 'user:read:email', state }).toString();
    const res = NextResponse.redirect(url);
    res.cookies.set(cookie, jwt.sign({ state, userId: user?.id ?? null }, sessionSecret(), { audience: cookie, expiresIn: '10m' }), { ...options, maxAge: 600 });
    return res;
  }
  const finish = (path: string) => {
    const res = NextResponse.redirect(new URL(path, origin));
    res.cookies.set(cookie, '', { ...options, maxAge: 0 });
    return res;
  };
  const failed = user ? '/dashboard?social=failed' : '/login?oauth_error=Conex%C3%A3o%20indispon%C3%ADvel.%20Vincule%20a%20conta%20pelo%20painel.';
  try {
    const ticket = jwt.verify(req.cookies.get(cookie)?.value ?? '', sessionSecret(), { algorithms: ['HS256'], audience: cookie });
    const state = req.nextUrl.searchParams.get('state') || '';
    const code = req.nextUrl.searchParams.get('code');
    if (typeof ticket === 'string' || !code || ticket.userId !== (user?.id ?? null) || Buffer.byteLength(state) !== 64 || !timingSafeEqual(Buffer.from(state), Buffer.from(ticket.state))) return finish(failed);
    const exchange = await fetch(cfg.tokenUrl, { method: 'POST', signal: AbortSignal.timeout(10000), body: new URLSearchParams({ client_id: cfg.clientId, client_secret: cfg.clientSecret, redirect_uri: redirectUri, grant_type: 'authorization_code', code }) });
    if (!exchange.ok) return finish(failed);
    const { access_token } = await exchange.json();
    if (typeof access_token !== 'string') return finish(failed);
    const google = name === 'youtube';
    const who = await fetch(google ? 'https://openidconnect.googleapis.com/v1/userinfo' : 'https://api.twitch.tv/helix/users', { headers: { Authorization: `Bearer ${access_token}`, 'Client-Id': cfg.clientId }, cache: 'no-store', signal: AbortSignal.timeout(10000) });
    if (!who.ok) return finish(failed);
    const profile = await who.json();
    const subject = google ? profile.sub : profile.data?.[0]?.id;
    if (typeof subject !== 'string' || !subject) return finish(failed);
    if (user) {
      await prisma.socialIdentity.upsert({ where: { provider_subject: { provider: name, subject } }, create: { userId: user.id, provider: name, subject }, update: {} });
    }
    const link = await prisma.socialIdentity.findUnique({ where: { provider_subject: { provider: name, subject } }, include: { user: { select: { id: true, email: true } } } });
    if (!link || (user && link.userId !== user.id)) return finish(failed);
    const res = finish('/dashboard?social=ok');
    res.cookies.set('token', signAuthToken(link.user), { ...options, path: '/', maxAge: 604800 });
    return res;
  } catch { return finish(failed); }
}
