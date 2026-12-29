const Database = require('better-sqlite3');
const db = new Database(process.env.DB_FILE || 'data/eventhub.db');
db.pragma('foreign_keys = ON');
db.exec(`
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT, full_name TEXT NOT NULL,
 email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL,
 role TEXT NOT NULL DEFAULT 'student' CHECK(role IN ('student','admin')), created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS categories(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL UNIQUE, description TEXT);
CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, description TEXT,
 category_id INTEGER REFERENCES categories(id), location TEXT NOT NULL, event_date TEXT NOT NULL,
 start_time TEXT NOT NULL, end_time TEXT NOT NULL CHECK(end_time > start_time), capacity INTEGER NOT NULL CHECK(capacity > 0),
 status TEXT NOT NULL CHECK(status IN ('upcoming','open','full','cancelled','completed')),
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS bookings(id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id),
 event_id INTEGER NOT NULL REFERENCES events(id), booking_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','confirmed','cancelled')));
CREATE UNIQUE INDEX IF NOT EXISTS one_active_booking ON bookings(user_id,event_id) WHERE status != 'cancelled';
CREATE INDEX IF NOT EXISTS bookings_event ON bookings(event_id,status);
`);
// Availability and full/completed status are calculated, never edited by hand.
db.exec(`DROP VIEW IF EXISTS event_view;
CREATE VIEW event_view AS SELECT x.*, x.capacity - x.booked AS available_seats,
 CASE WHEN x.status='cancelled' THEN 'cancelled'
  WHEN x.status='completed' OR x.event_date||' '||x.end_time < strftime('%Y-%m-%d %H:%M','now','localtime') THEN 'completed'
  WHEN x.booked >= x.capacity THEN 'full'
  WHEN x.status='full' THEN 'open' ELSE x.status END AS current_status
FROM (SELECT e.*, c.name AS category, (SELECT COUNT(*) FROM bookings b WHERE b.event_id=e.id AND b.status!='cancelled') AS booked
 FROM events e LEFT JOIN categories c ON c.id=e.category_id) x;`);
module.exports = db;
