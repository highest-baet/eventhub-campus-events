const r = require('express').Router();
const bcrypt = require('bcrypt'), jwt = require('jsonwebtoken');
const db = require('../db');
const { auth, admin, fail, found, text, send } = require('../http');
const PUBLIC = 'id,full_name,email,role,created_at';
const session = id => ({ token: jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '8h' }),
  user: db.prepare(`SELECT ${PUBLIC} FROM users WHERE id=?`).get(id) });
r.post('/auth/register', (req, res) => {
  const b = req.body, name = text(b.full_name, 'full_name'), email = text(b.email, 'email').toLowerCase();
  const pw = text(b.password, 'password');
  if (!/^\S+@\S+\.\S+$/.test(email)) fail(400, 'Invalid email');
  if (pw.length < 8 || Buffer.byteLength(pw) > 72) fail(400, 'Password must be 8 to 72 bytes');
  if (db.prepare('SELECT 1 FROM users WHERE email=?').get(email)) fail(409, 'Email already registered');
  const info = db.prepare('INSERT INTO users(full_name,email,password_hash) VALUES(?,?,?)').run(name, email, bcrypt.hashSync(pw, 10));
  send(res, session(info.lastInsertRowid), 201);
});
r.post('/auth/login', (req, res) => {
  const u = db.prepare('SELECT * FROM users WHERE email=?').get(text(req.body.email, 'email').toLowerCase());
  if (!u || !bcrypt.compareSync(text(req.body.password, 'password'), u.password_hash)) fail(401, 'Wrong email or password');
  send(res, session(u.id));
});
r.get(['/auth/me', '/users/profile'], auth, (req, res) => send(res, req.user));
r.get('/users', admin, (req, res) => send(res, db.prepare(`SELECT ${PUBLIC} FROM users`).all()));
r.get('/users/:id', admin, (req, res) => send(res, found(db.prepare(`SELECT ${PUBLIC} FROM users WHERE id=?`).get(req.params.id))));
module.exports = r;
