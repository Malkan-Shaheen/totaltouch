// Run: node contact.test.js (sends no real email)
const assert = require('assert');
const contact = require('./api/contact.js');

const good = { name: 'A', email: 'a@example.com', phone: '1', message: 'Hi' };
let calls = [];
let resendOk = true;
global.fetch = async (url, options) => {
  calls.push(JSON.parse(options.body));
  return { ok: resendOk, status: resendOk ? 200 : 403, text: async () => 'secret detail' };
};
console.error = () => {};
const send = async (body, method = 'POST') => {
  calls = [];
  const res = { setHeader() {}, status(c) { this.code = c; return this; }, json(d) { this.data = d; return this; } };
  await contact({ method, body }, res);
  return res;
};

(async () => {
  assert.equal((await send(good)).code, 500); // not configured
  process.env.RESEND_API_KEY = 'test';
  process.env.CONTACT_TO = 'owner@example.com';
  assert.equal((await send(good)).code, 200);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].reply_to, good.email);
  for (const bad of [undefined, { ...good, phone: ' ' }, { ...good, email: 'nope' }, { ...good, name: ['x'] }, { ...good, message: 'x'.repeat(5001) }]) {
    assert.equal((await send(bad)).code, 400);
    assert.equal(calls.length, 0);
  }
  assert.equal((await send({ ...good, website: 'spam' })).code, 200);
  assert.equal(calls.length, 0);
  assert.equal((await send(good, 'GET')).code, 405);
  resendOk = false;
  const failed = await send(good);
  assert.equal(failed.code, 500);
  assert(!failed.data.message.includes('secret'));
  console.log('ok');
})();
