const r = require('express').Router();
const db = require('../db');
const { admin, fail, found, text, send } = require('../http');
const one = id => found(db.prepare('SELECT * FROM event_view WHERE id=?').get(id));
function validate(b) {
  const e = { title: text(b.title, 'title'), description: String(b.description || ''), location: text(b.location, 'location'),
    category_id: b.category_id ?? null, event_date: text(b.event_date, 'event_date'), start_time: text(b.start_time, 'start_time'),
    end_time: text(b.end_time, 'end_time'), capacity: b.capacity, status: b.status || 'open' };
  const d = new Date(e.event_date + 'T00:00:00Z');
  if (!/^\d{4}-\d\d-\d\d$/.test(e.event_date) || isNaN(d) || !d.toISOString().startsWith(e.event_date)) fail(400, 'Invalid date');
  if (![e.start_time, e.end_time].every(t => /^([01]\d|2[0-3]):[0-5]\d$/.test(t))) fail(400, 'Times must be HH:MM');
  if (e.end_time <= e.start_time) fail(400, 'End time must be after start time');
  if (!Number.isInteger(e.capacity) || e.capacity < 1) fail(400, 'Capacity must be a positive integer');
  if (!['upcoming','open','full','cancelled','completed'].includes(e.status)) fail(400, 'Invalid status');
  if (e.category_id !== null && !db.prepare('SELECT 1 FROM categories WHERE id=?').get(e.category_id)) fail(400, 'Unknown category');
  return e;
}
r.get('/events', (req, res) => {
  const { search = '', category, status, sort } = req.query;
  send(res, db.prepare(`SELECT * FROM event_view WHERE instr(lower(title), lower(?)) > 0
    AND (? IS NULL OR category_id=?) AND (? IS NULL OR current_status=?)
    ORDER BY event_date ${sort === 'desc' ? 'DESC' : 'ASC'}, start_time`)
    .all(String(search), category || null, category || null, status || null, status || null));
});
r.get('/events/:id', (req, res) => send(res, one(req.params.id)));
r.post('/events', admin, (req, res) => {
  const info = db.prepare(`INSERT INTO events(title,description,location,category_id,event_date,start_time,end_time,capacity,status)
    VALUES(@title,@description,@location,@category_id,@event_date,@start_time,@end_time,@capacity,@status)`).run(validate(req.body));
  send(res, one(info.lastInsertRowid), 201);
});
r.put('/events/:id', admin, (req, res) => {
  const old = one(req.params.id), e = validate({ ...old, ...req.body });
  if (e.capacity < old.booked) fail(409, 'Capacity is below the number of active bookings');
  db.prepare(`UPDATE events SET title=@title,description=@description,location=@location,category_id=@category_id,
    event_date=@event_date,start_time=@start_time,end_time=@end_time,capacity=@capacity,status=@status,
    updated_at=CURRENT_TIMESTAMP WHERE id=@id`).run({ ...e, id: old.id });
  send(res, one(old.id));
});
r.delete('/events/:id', admin, (req, res) => {
  const e = one(req.params.id);
  if (db.prepare('SELECT 1 FROM bookings WHERE event_id=?').get(e.id)) fail(409, 'Event has bookings: cancel it instead');
  db.prepare('DELETE FROM events WHERE id=?').run(e.id);
  send(res, null);
});
r.get('/categories', (req, res) => send(res, db.prepare('SELECT * FROM categories ORDER BY name').all()));
const saveCategory = (req, res) => {
  const name = text(req.body.name, 'name'), desc = String(req.body.description || ''), id = req.params.id;
  if (id) found(db.prepare('SELECT 1 FROM categories WHERE id=?').get(id));
  const info = id ? db.prepare('UPDATE categories SET name=?,description=? WHERE id=?').run(name, desc, id)
    : db.prepare('INSERT INTO categories(name,description) VALUES(?,?)').run(name, desc);
  send(res, { id: Number(id || info.lastInsertRowid), name, description: desc }, id ? 200 : 201);
};
r.post('/categories', admin, saveCategory);
r.put('/categories/:id', admin, saveCategory);
r.delete('/categories/:id', admin, (req, res) => {
  if (!db.prepare('DELETE FROM categories WHERE id=?').run(req.params.id).changes) fail(404, 'Record not found');
  send(res, null);
});
module.exports = r;
