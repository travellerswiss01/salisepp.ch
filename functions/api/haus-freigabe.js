import { forwardHouseRequest } from '../_lib/house-invitations.js';

export function onRequest({ request }) {
  const query = new URL(request.url).search;
  const action = query === '?action=activate' ? 'activate' : query === '?action=status' ? 'status' : null;
  return forwardHouseRequest(request, action);
}
