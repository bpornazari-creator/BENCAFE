import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout } from 'node:timers/promises';
import { test } from 'node:test';

test('two players can join, take turns, and start a fresh round', async t => {
  const port = 18787;
  const server = spawn(process.execPath, [new URL('./server.mjs', import.meta.url).pathname], {
    env: { ...process.env, PORT: String(port), BENCAFE_BIND: '127.0.0.1' },
    stdio: 'inherit',
  });
  t.after(() => server.kill());
  const hostUrl = 'http://127.0.0.1:' + port;
  let home;
  for (let attempt = 0; attempt < 30 && !home; attempt += 1) {
    home = await fetch(hostUrl).catch(() => undefined);
    if (!home) await setTimeout(50);
  }
  assert.ok(home);
  assert.match(await home.text(), /تالار آنلاین بن‌کافه/);
  assert.equal((await fetch(hostUrl + '/palace.jpg')).headers.get('content-type'), 'image/jpeg');

  async function call(path, body, token, expected = 200) {
    const response = await fetch(hostUrl + '/api/rooms' + path, {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
      body: body && JSON.stringify(body),
    });
    assert.equal(response.status, expected);
    return response.json();
  }

  const host = await call('', { name: 'میزبان' });
  const path = '/' + host.code;
  await call(path + '/draw', { revision: host.revision }, host.token, 409);
  const guest = await call(path + '/join', { name: 'مهمان' });
  await call(path + '/join', { name: 'سوم' }, null, 409);
  await call(path, null, null, 403);
  await call(path + '/draw', { revision: guest.revision }, guest.token, 409);
  let room = await call(path, null, host.token);
  assert.deepEqual(room.players, ['میزبان', 'مهمان']);
  assert.equal('losingCard' in room, false);
  while (room.winner === null) {
    assert.ok(room.remaining > 0);
    const token = room.turn === 0 ? host.token : guest.token;
    const revision = room.revision;
    room = await call(path + '/draw', { revision }, token);
    await call(path + '/draw', { revision }, token, 409);
  }
  await call(path + '/restart', { revision: room.revision }, guest.token, 409);
  room = await call(path + '/restart', { revision: room.revision }, host.token);
  assert.equal(room.remaining, 6);
  assert.equal(room.winner, null);
});
