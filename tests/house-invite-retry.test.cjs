const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = readFileSync(path.join(__dirname, '../dist/360/biottos/hauszugang.js'), 'utf8');
const requestFunction = source.slice(source.indexOf('async function inviteRequest('), source.indexOf('  async function loadSealedRoom('));
const streamFunction = source.slice(source.indexOf('async function readRoomResponse('), source.indexOf('  async function loadInvitedRoom('));

test('authorized first face can display while the same request is still downloading', async () => {
  const context={Blob};
  vm.runInNewContext(streamFunction,context);
  const bytes=Buffer.alloc(28+7*128);
  for(let i=0;i<7;i++){
    bytes.writeUInt32BE(128,4*i);
    bytes.writeUInt16BE(0xffd8,28+i*128);
  }
  let producer,showFirst;
  const first=new Promise(resolve=>{showFirst=resolve;});
  const body=new ReadableStream({start(controller){producer=controller;}});
  const reading=context.readRoomResponse(new Response(body),showFirst);
  producer.enqueue(bytes.subarray(0,9));
  producer.enqueue(bytes.subarray(9,156));
  assert.deepEqual(Buffer.from(await (await first).arrayBuffer()),bytes.subarray(28,156));
  producer.enqueue(bytes.subarray(156));producer.close();
  assert.deepEqual(Buffer.from(await reading),bytes);
  await assert.rejects(context.readRoomResponse(new Response(bytes.subarray(0,200)),()=>{}),/Incomplete/);
  const oversized=Buffer.from(bytes);oversized.writeUInt32BE(0xffffffff,0);
  await assert.rejects(context.readRoomResponse(new Response(oversized),()=>{}),/Invalid room size/);
});

function client(responses) {
  const state = {
    dlg: {open: true}, inviteToken: 'example', inviteExpires: 0,
    endInvitation() { state.inviteToken = ''; }, checkInviteExpiry() {},
    fetch: async () => { assert.ok(responses.length, 'unexpected request'); return responses.shift(); }
  };
  vm.runInNewContext(requestFunction, state);
  return state;
}

test('temporary failure permits retry and a later redemption cannot extend the original deadline', async () => {
  const expiry = Date.now() + 10000;
  const state = client([
    new Response(null, {status:503}),
    new Response(null, {headers:{'X-Invite-Expires':String(expiry)}}),
    new Response(null, {headers:{'X-Invite-Expires':String(expiry+60000)}})
  ]);
  const signal = new AbortController().signal;
  await assert.rejects(state.inviteRequest({}, signal));
  assert.equal(state.inviteToken, 'example');
  await state.inviteRequest({}, signal);
  await state.inviteRequest({scene:'roomalpha'}, signal);
  assert.equal(state.inviteExpires, expiry);
});

test('a missing, expired or revoked grant discards the invitation before further requests', async () => {
  for (const response of [
    new Response(null, {status:403}), new Response(null, {status:410}),
    new Response(null), new Response(null, {headers:{'X-Invite-Expires':String(Date.now()-1)}})
  ]) {
    const state = client([response]), signal = new AbortController().signal;
    await assert.rejects(state.inviteRequest({}, signal));
    assert.equal(state.inviteToken, '');
    await assert.rejects(state.inviteRequest({scene:'roomalpha'}, signal));
  }
});
