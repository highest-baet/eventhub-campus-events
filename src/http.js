const jwt = require('jsonwebtoken');
const db = require('./db');
const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
function auth(req, res, next) {
  let id;
  try { id = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), process.env.JWT_SECRET).id; }
  catch { fail(401, 'Authentication required'); }
  req.user = db.prepare('SELECT id,full_name,email,role,created_at FROM users WHERE id=?').get(id);
  if (!req.user) fail(401, 'Authentication required');
  next();
}
const admin = [auth, (req, res, next) => { if (req.user.role !== 'admin') fail(403, 'Administrators only'); next(); }];
const found = row => row || fail(404, 'Record not found');
const text = (v, name) => (typeof v === 'string' && v.trim()) ? v.trim() : fail(400, `${name} is required`);
const send = (res, data, status = 200) => res.status(status).json({ success: true, data });
module.exports = { auth, admin, fail, found, text, send };
