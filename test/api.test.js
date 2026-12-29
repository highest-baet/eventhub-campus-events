const test = require('node:test'), assert = require('node:assert');
Object.assign(process.env, { DB_FILE: ':memory:', JWT_SECRET: 'test-only' });
const db = require('../src/db'), app = require('../src/app'), bcrypt = require('bcrypt');
let base, server;
const call = async (method, path, token, body) => {
  const res = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: body && JSON.stringify(body) });
  return { status: res.status, ...(await res.json()) };
};
test.before(() => { server = app.listen(0); base = `http://localhost:${server.address().port}/api`; });
test.after(() => server.close());
test('auth, roles, booking rules and concurrency', async () => {
  db.prepare("INSERT INTO users(full_name,email,password_hash,role) VALUES('A','a@x.io',?,'admin')").run(bcrypt.hashSync('password1', 4));
  const admin = (await call('POST', '/auth/login', '', { email: 'a@x.io', password: 'password1' })).data.token;
  const reg = n => call('POST', '/auth/register', '', { full_name: n, email: `${n}@x.io`, password: 'password1' });
  const s = (await reg('s1')).data.token, t = (await reg('s2')).data.token;
  assert.equal((await reg('s1')).status, 409);
  assert.equal((await call('POST', '/auth/login', '', { email: 's1@x.io', password: 'wrongpass' })).status, 401);
  assert.equal((await call('GET', '/dashboard/admin', s)).status, 403);
  const ev = { title: 'T', location: 'L', event_date: '2099-01-01', start_time: '10:00', end_time: '11:00', capacity: 1 };
  assert.equal((await call('POST', '/events', admin, { ...ev, end_time: '09:00' })).status, 400);
  const id = (await call('POST', '/events', admin, ev)).data.id;
  const both = await Promise.all([s, t].map(k => call('POST', '/bookings', k, { event_id: id })));
  assert.deepEqual(both.map(r => r.status).sort(), [201, 409]);
  const win = both[0].status === 201 ? [s, t, both[0]] : [t, s, both[1]];
  const [owner, other, { data: booking }] = win;
  assert.equal((await call('POST', '/bookings', owner, { event_id: id })).status, 409);
  assert.equal((await call('DELETE', `/bookings/${booking.id}`, other)).status, 403);
  assert.equal((await call('PUT', `/bookings/${booking.id}/status`, admin, { status: 'confirmed' })).data.status, 'confirmed');
  assert.equal((await call('DELETE', `/bookings/${booking.id}`, owner)).status, 200);
  assert.equal((await call('GET', `/events/${id}`)).data.available_seats, 1);
  assert.equal((await call('DELETE', `/events/${id}`, admin)).status, 409);
  assert.equal((await call('GET', '/events/999')).status, 404);
});
