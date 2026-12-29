const r = require('express').Router();
const db = require('../db');
const { auth, admin, fail, found, send } = require('../http');
const SELECT = `SELECT b.*, e.title, e.event_date, e.current_status AS event_status, u.full_name, u.email
  FROM bookings b JOIN event_view e ON e.id=b.event_id JOIN users u ON u.id=b.user_id`;
const list = (where = '', ...args) => db.prepare(`${SELECT} ${where} ORDER BY b.id DESC`).all(...args);
function owned(req) {
  const b = found(list('WHERE b.id=?', req.params.id)[0]);
  if (req.user.role !== 'admin' && b.user_id !== req.user.id) fail(403, 'Not your booking');
  return b;
}
function assertBookable(eventId) {
  const e = found(db.prepare('SELECT * FROM event_view WHERE id=?').get(eventId));
  if (!['open', 'full'].includes(e.current_status)) fail(409, `Event is ${e.current_status}`);
  if (e.available_seats < 1) fail(409, 'Event is full');
}
// IMMEDIATE takes the write lock before the seat check, so two requests cannot both get the last seat.
const book = db.transaction((userId, eventId) => {
  assertBookable(eventId);
  if (db.prepare("SELECT 1 FROM bookings WHERE user_id=? AND event_id=? AND status!='cancelled'").get(userId, eventId))
    fail(409, 'You already booked this event');
  return db.prepare('INSERT INTO bookings(user_id,event_id) VALUES(?,?)').run(userId, eventId).lastInsertRowid;
});
const setStatus = db.transaction((b, status) => {
  if (b.status === 'cancelled' && status !== 'cancelled') fail(409, 'Cancelled bookings cannot be reopened');
  db.prepare('UPDATE bookings SET status=? WHERE id=?').run(status, b.id);
});
r.get('/bookings', admin, (req, res) => send(res, req.query.event_id ? list('WHERE b.event_id=?', req.query.event_id) : list()));
r.get('/bookings/my', auth, (req, res) => send(res, list('WHERE b.user_id=?', req.user.id)));
r.get('/bookings/:id', auth, (req, res) => send(res, owned(req)));
r.post('/bookings', auth, (req, res) => {
  if (req.user.role !== 'student') fail(403, 'Only students can book');
  if (!Number.isInteger(req.body.event_id)) fail(400, 'event_id must be an integer');
  const id = book.immediate(req.user.id, req.body.event_id);
  send(res, list('WHERE b.id=?', id)[0], 201);
});
r.put('/bookings/:id/status', admin, (req, res) => {
  if (!['pending', 'confirmed', 'cancelled'].includes(req.body.status)) fail(400, 'Invalid status');
  setStatus.immediate(owned(req), req.body.status);
  send(res, owned(req));
});
r.delete('/bookings/:id', auth, (req, res) => { setStatus.immediate(owned(req), 'cancelled'); send(res, owned(req)); });
r.get('/dashboard/student', auth, (req, res) => {
  const mine = list('WHERE b.user_id=?', req.user.id), active = mine.filter(b => b.status !== 'cancelled');
  send(res, { total: mine.length, upcoming: active.filter(b => !['completed','cancelled'].includes(b.event_status)).length,
    completed: active.filter(b => b.event_status === 'completed').length,
    cancelled: mine.length - active.length, recent: mine.slice(0, 5) });
});
r.get('/dashboard/admin', admin, (req, res) => {
  const stats = db.prepare(`SELECT COUNT(*) total_events,
    (SELECT COUNT(*) FROM users) total_users, (SELECT COUNT(*) FROM bookings) total_bookings,
    COALESCE(SUM(current_status IN ('open','upcoming','full')),0) upcoming_events,
    COALESCE(SUM(current_status='full'),0) full_events,
    COALESCE(SUM(CASE WHEN current_status IN ('open','upcoming') THEN available_seats ELSE 0 END),0) available_seats
    FROM event_view`).get();
  send(res, { ...stats, recent: list().slice(0, 5) });
});
module.exports = r;
