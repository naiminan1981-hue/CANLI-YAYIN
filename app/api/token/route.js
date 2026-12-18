import { createHmac, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { AccessToken, TrackSource } from 'livekit-server-sdk';
import { NextResponse } from 'next/server';

const derive = promisify(scrypt);
// Only the verifier for the randomly generated host password is stored here.
const salt = '240bdffe1fe30c8d3aa7b7bac3ba2f33';
const hash = Buffer.from('7e39f506e6c5a3d5f65e1ad45ab266eb7cf4796c3b9e9688b39fd94992fcc38b', 'hex');

function reply(data, status = 200) {
  return NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request) {
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
    return reply({ error: 'Geçersiz istek.' }, 415);
  }
  const body = await request.json().catch(() => null);
  const name = typeof body?.username === 'string' ? body.username.trim() : '';
  if (!name || name.length > 64 || !['host', 'viewer'].includes(body.role)) {
    return reply({ error: 'Adınızı ve katılım türünü kontrol edin.' }, 400);
  }
  const host = body.role === 'host';
  if (host) {
    const pw = body.password;
    if (typeof pw !== 'string' || pw.length !== 24 ||
        !timingSafeEqual(await derive(pw, salt, hash.length), hash)) {
      return reply({ error: 'Yayıncı şifresi hatalı.' }, 403);
    }
  }
  const key = process.env.LIVEKIT_API_KEY?.trim();
  const secret = process.env.LIVEKIT_API_SECRET?.trim();
  if (!key || !secret) return reply({ error: 'Yayın sunucusu hazır değil.' }, 503);

  // The server selects the room. Old tickets for ana-oda cannot join this room.
  const room = createHmac('sha256', secret).update('canli-yayin-v2').digest('hex');
  const token = new AccessToken(key, secret, {
    identity: (host ? 'host-' : 'viewer-') + randomUUID(),
    name: host ? name + ' (Yayıncı)' : name,
    ttl: '10m',
  });
  token.addGrant({
    roomJoin: true, room, canSubscribe: true, canPublishData: true, canPublish: true,
    ...(!host && { canPublishSources: [TrackSource.MICROPHONE, TrackSource.CAMERA] }),
  });
  return reply({ token: await token.toJwt() });
}
