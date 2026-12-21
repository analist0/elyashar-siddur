// Sync between devices for סידור כוונות אלישר.
// The client encrypts the whole profile (AES-GCM, key derived from the sync
// code on the device) before upload: this function only stores ciphertext
// under an unguessable id. It needs a Vercel Blob store connected to the
// project (BLOB_READ_WRITE_TOKEN or OIDC); without one it answers 501 and
// the app keeps working offline.
import { put, get } from '@vercel/blob';

const ID = /^[a-f0-9]{40}$/;
const MAX = 2_000_000;
const configured = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

function reply(status, body, extra = {}) {
  return new Response(typeof body === 'string' ? body : JSON.stringify(body), {
    status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...extra },
  });
}

export async function GET(request) {
  if (!configured()) return reply(501, { error: 'sync-not-configured' });
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!ID.test(id)) return reply(400, { error: 'bad-id' });
  const res = await get(`sync/${id}.json`, { access: 'private', useCache: false });
  if (!res) return reply(404, { error: 'not-found' });
  return new Response(res.stream, { headers: { 'content-type': 'application/json', 'cache-control': 'no-store', etag: res.blob?.etag || '' } });
}

export async function PUT(request) {
  if (!configured()) return reply(501, { error: 'sync-not-configured' });
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!ID.test(id)) return reply(400, { error: 'bad-id' });
  const text = await request.text();
  if (text.length > MAX) return reply(413, { error: 'too-large' });
  let body;
  try { body = JSON.parse(text); } catch { return reply(400, { error: 'bad-json' }); }
  if (body?.format !== 'elyashar-sync' || typeof body.iv !== 'string' || typeof body.data !== 'string') return reply(400, { error: 'bad-format' });
  const blob = await put(`sync/${id}.json`, text, { access: 'private', allowOverwrite: true, contentType: 'application/json', addRandomSuffix: false });
  return reply(200, { ok: true, at: body.at, etag: blob.etag || null });
}
