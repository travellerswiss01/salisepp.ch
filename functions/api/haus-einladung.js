import { forwardHouseRequest } from '../_lib/house-invitations.js';

export function onRequest({ request }) {
  const query = new URL(request.url).search;
  return forwardHouseRequest(request, query === '' ? 'redeem' : query === '?action=check' ? 'check' : null);
}
