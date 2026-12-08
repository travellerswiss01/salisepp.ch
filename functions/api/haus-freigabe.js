import { forwardHouseRequest } from '../_lib/house-invitations.js';

export function onRequest({ request }) {
  const query = new URL(request.url).search;
  const action = new Map([['?action=activate','activate'], ['?action=status','status'], ['?action=revoke','revoke']]).get(query);
  return forwardHouseRequest(request, action);
}
