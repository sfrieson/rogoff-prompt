import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildRequest, grade } from '../lib/jev.js';
import { createApp } from '../server.js';

const answersAt = (p, overrides = {}) =>
  Object.fromEntries(Object.keys(buildRequest('x').questions)
    .map((id) => [id, { type: 'noul', noul: overrides[id] ?? p }]));

test('grades a part by its weakest check', () => {
  assert.equal(grade(answersAt(0.9)).ticked, 7);
  const want = (o) => grade(answersAt(0.9, o)).parts[0].status;
  assert.equal(want({ why: 0.5 }), 'unclear');
  assert.equal(want({ why: 0.5, number: 0.1 }), 'missing');
  assert.equal(want({ why: 0.7 }), 'ticked');
  assert.equal(want({ why: 0.3 }), 'missing');
});

test('a missing answer is an error, not an unticked box', () => {
  assert.throws(() => grade({}), /No answer/);
});

async function post(options, body, headers = { 'content-type': 'application/json' }) {
  const server = createApp(options).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/check`, {
    method: 'POST', headers, body,
  });
  server.close();
  return { status: response.status, body: await response.json() };
}

test('server validates input and surfaces API failures', async () => {
  const good = JSON.stringify({ prompt: 'hello' });
  const ok = async () => Response.json({ answers: answersAt(0.9) });
  const down = async () => new Response('', { status: 500 });
  assert.equal((await post({ apiKey: 'k', fetchImpl: ok }, good)).body.ticked, 7);
  assert.equal((await post({ apiKey: 'k', fetchImpl: down }, good)).status, 502);
  assert.equal((await post({ apiKey: 'k' }, JSON.stringify({ prompt: ' ' }))).status, 400);
  assert.equal((await post({ apiKey: 'k' }, JSON.stringify({ prompt: 'a'.repeat(20_001) }))).status, 413);
  assert.equal((await post({ apiKey: 'k' }, good, { 'content-type': 'text/plain' })).status, 415);
});
