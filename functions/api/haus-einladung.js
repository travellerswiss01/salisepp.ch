import { forwardHouseRequest } from '../_lib/house-invitations.js';

export function onRequest({ request }) {
  return forwardHouseRequest(request, new URL(request.url).search ? null : 'redeem');
}
