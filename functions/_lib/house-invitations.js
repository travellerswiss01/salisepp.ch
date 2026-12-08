const siteOrigin = 'https://www.salisepp.ch';
const grantService = 'https://salisepp-hausfreigabe.biottoslaedeli.chatgpt.site';
const safeHeaders = {
  'Cache-Control': 'private, no-store, max-age=0',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Vary': 'X-Salisepp-Haus, Origin'
};

export async function forwardHouseRequest(request, action) {
  const fail = status => new Response(null, { status, headers: safeHeaders });
  if (request.method !== 'POST') return fail(405);
  const url = new URL(request.url);
  const origin = request.headers.get('Origin');
  const fetchSite = request.headers.get('Sec-Fetch-Site');
  if (url.origin !== siteOrigin || (origin !== siteOrigin && !(origin === 'null' && fetchSite === 'same-origin')) ||
      (fetchSite && fetchSite !== 'same-origin')) return fail(403);
  if (!['activate', 'status', 'redeem', 'revoke', 'check'].includes(action)) return fail(400);
  const credential = request.headers.get('X-Salisepp-Haus') || '';
  if (!/^Bearer [A-Za-z0-9_-]{43}$/.test(credential)) return fail(403);
  if (request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/json') return fail(415);
  let remote;
  try {
    remote = await fetch(grantService + '/' + action, {
      method: 'POST', redirect: 'manual', body: request.body,
      headers: { 'X-House-Ticket': credential, 'Content-Type': 'application/json', 'Origin': siteOrigin },
    });
  } catch {
    return fail(503);
  }
  if (remote.status !== 200) return fail([400, 403, 404, 405, 410, 415].includes(remote.status) ? remote.status : 503);
  const type = remote.headers.get('Content-Type') || '';
  if (!(type.startsWith('application/json') || (action === 'redeem' && type === 'application/octet-stream'))) return fail(503);
  const outgoing = new Headers(safeHeaders);
  outgoing.set('Content-Type', type);
  if (action === 'redeem' || action === 'check') {
    const expires = remote.headers.get('X-Invite-Expires') || '';
    if (!/^\d{13}$/.test(expires) || Number(expires) <= Date.now()) return fail(403);
    outgoing.set('X-Invite-Expires', expires);
    if (action === 'redeem' && remote.headers.get('X-Invite-Recheck') === '1') outgoing.set('X-Invite-Recheck','1');
  }
  return new Response(remote.body, { status: 200, headers: outgoing });
}
