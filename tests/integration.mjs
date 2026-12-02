import assert from 'node:assert/strict';
import test from 'node:test';
import { spawn, spawnSync } from 'node:child_process';
import { createHmac, randomUUID, randomBytes, createHash } from 'node:crypto';
import { PrismaClient } from '@prisma/client';

const database = new URL(process.env.TEST_DATABASE_URL || 'http://invalid');
assert.ok(['localhost','127.0.0.1'].includes(database.hostname) && database.pathname === '/spacedonate_test', 'Use only a local disposable spacedonate_test database');
const prisma = new PrismaClient({ datasourceUrl: database.href });
const port = 35192;
const origin = `http://127.0.0.1:${port}`;
const headers = { 'Content-Type': 'application/json' };
const env = { ...process.env, DATABASE_URL: database.href, LEDGER_ENABLED: 'true', PIX_MODE: 'sandbox', JWT_SECRET: randomBytes(48).toString('hex'), ABACATEPAY_API_KEY: 'test-only', ABACATEPAY_WEBHOOK_SECRET: 'local-only', ABACATEPAY_WEBHOOK_HMAC_KEY: 'fixture-key' };
const post = (route, body, more) => fetch(origin + route, { method: 'POST', headers: {...headers,...more}, body: JSON.stringify(body) });

test('creator checkout, verified payment, isolated overlay, replay and account recovery', { timeout: 75000 }, async () => {
  const migrate = spawnSync(process.execPath, ['node_modules/prisma/build/index.js','migrate','deploy'], { env, stdio: 'inherit' });
  assert.equal(migrate.status, 0);
  const id = randomUUID();
  const merchant = await prisma.user.create({ data: { creatorName: 'merchant-'+id, email: id+'@example.test', passwordHash: 'fixture' } });
  const server = spawn(process.execPath,['--require','./tests/provider-fixture.cjs','node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p',String(port)], { env: { ...env, PIX_CREATOR_ID: merchant.id }, stdio: ['ignore','inherit','inherit'] });
  try {
    let ready = false;
    for (let i=0;i<80;i++) { try { if ((await fetch(origin)).ok) {ready=true;break;} } catch {} await new Promise(r=>setTimeout(r,250)); }
    assert.ok(ready);
    const legacy = await fetch(origin + '/overlay.html?test=true',{redirect:'manual'});
    assert.match(legacy.headers.get('location'), /\/overlay\?test=true$/);
    assert.doesNotMatch(await (await fetch(origin)).text(), /<iframe/);
    const account = { creatorName: 'user-'+id.slice(0,8), email: 'u'+id+'@example.test',password:'test-password-only' };
    assert.equal((await post('/api/auth/signup',{...account,password:'bad'})).status,400);
    const signup = await post('/api/auth/signup',account); assert.equal(signup.status,200);
    const cookie = signup.headers.get('set-cookie').split(';')[0];
    const buyer = (await signup.json()).user;
    const login = await post('/api/auth/login',account);assert.equal(login.status,200);
    const jwt = (await import('jsonwebtoken')).default;
    const merchantCookie = 'token='+jwt.sign({id:merchant.id,email:merchant.email},env.JWT_SECRET,{expiresIn:'5m'});
    const channel = async cookie => (await (await fetch(origin+'/api/channel',{headers:{cookie}})).json());
    const ownerKey = new URLSearchParams((await channel(merchantCookie)).overlay.split('#')[1]).get('key');
    assert.equal((await post('/api/create-donation',{ name:'A', amount:2.55, mode:'live', channel:merchant.id })).status,409);
    const response = await post('/api/create-donation',{name:'Visitante',amount:2.55,channel:merchant.id, mode:'sandbox'});
    assert.equal(response.status,201); const charge = await response.json();
    const signal = AbortSignal.timeout(12000);
    const connection = await fetch(origin+'/api/alerts/stream?key='+ownerKey,{signal});
    assert.equal(connection.status,200);
    const reader = connection.body.getReader(); await reader.read();
    const event = {id:'log_'+id,event:'transparent.completed',devMode:true,data:{transparent:{id:'pix_'+charge.id,status:'PAID',amount:255}}};
    const notify = (event, good=true) => post('/api/abacatepay/webhook',event,{'x-webhook-secret':env.ABACATEPAY_WEBHOOK_SECRET,'x-webhook-signature':good ? createHmac('sha256',env.ABACATEPAY_WEBHOOK_HMAC_KEY).update(JSON.stringify(event)).digest('base64') : 'invalid'});
    assert.equal((await notify(event,false)).status,401);
    assert.equal((await notify({...event,data:{transparent:{...event.data.transparent,amount:256}}})).status,409);
    assert.deepEqual(await Promise.all([notify(event),notify(event)]).then(rs=>rs.map(r=>r.status)),[204,204]);
    let stream=''; while (!stream.includes('Visitante')) { const part=await reader.read(); assert.ok(!part.done); stream+=new TextDecoder().decode(part.value); } await reader.cancel();
    assert.equal(await prisma.liveAlert.count({where:{chargeId:charge.id}}),1);
    assert.equal((await prisma.charge.findUnique({where:{id:charge.id}})).status,'PAID');
    const wallet = await fetch(origin+'/api/wallet',{headers:{cookie}}); assert.deepEqual((await wallet.json()).charges,[]);
    assert.equal((await channel(merchantCookie)).paid,0,'sandbox is not revenue');
    assert.equal((await post('/api/test-alert',{}, {cookie})).status,200);
    const token=randomBytes(32).toString('hex');await prisma.accountTicket.create({data:{hash:createHash('sha256').update(token).digest('hex'),purpose:'reset',userId:buyer.id,expiresAt:new Date(Date.now()+60000)}});
    const reset=()=>post('/api/conta',{purpose:'reset',token,password:'changed-test-password'});
    assert.equal((await reset()).status,200);assert.equal((await reset()).status,400);
    assert.equal((await fetch(origin+'/api/auth/me',{headers:{cookie}})).status,401);
  } finally { server.kill(); await prisma.$disconnect(); }
});
