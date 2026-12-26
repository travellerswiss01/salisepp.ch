import {handle} from '../_lib/almas.js';
export const onRequest=({request,env})=>handle(request,env,true);
