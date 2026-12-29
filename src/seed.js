const bcrypt = require('bcrypt'), db = require('./db');
const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env');
db.prepare("INSERT OR IGNORE INTO users(full_name,email,password_hash,role) VALUES('Administrator',?,?,'admin')")
  .run(ADMIN_EMAIL.toLowerCase(), bcrypt.hashSync(ADMIN_PASSWORD, 10));
for (const c of ['Technology', 'Career', 'Culture', 'Design', 'Business', 'Wellness'])
  db.prepare('INSERT OR IGNORE INTO categories(name) VALUES(?)').run(c);
const addEvent = db.prepare(`INSERT INTO events(title,description,category_id,location,event_date,start_time,end_time,capacity,status)
  SELECT ?, ?, (SELECT id FROM categories WHERE name=?), ?, date('now','+' || ? || ' days'), ?, ?, ?, 'open'
  WHERE NOT EXISTS (SELECT 1 FROM events WHERE title=?)`);
const updateLegacyEvent = db.prepare(`UPDATE events SET description=?, location=?
  WHERE title=? AND description=? AND location=?`);
updateLegacyEvent.run(
  'Build your first single-page app in this friendly, hands-on introduction to Vue. Bring a laptop and leave with something that works.',
  'Innovation Lab · Room 204', 'Vue 3 Workshop', 'Build a first single page app.', 'Lab 2');
updateLegacyEvent.run(
  'Get thoughtful one-to-one feedback on your CV from people who have been on both sides of the hiring table. Bring a draft and your questions.',
  'Careers Studio · Room 105', 'CV Clinic', 'One-to-one CV feedback.', 'Room 105');
updateLegacyEvent.run(
  'A campus-wide celebration of food, music, stories, and all the little things that make us who we are. Come curious; bring a friend.',
  'Student Union · Main Hall', 'Culture Night', 'Food and music from campus clubs.', 'Main Hall');
const events = [
  ['Vue 3 Workshop', 'Build your first single-page app in this friendly, hands-on introduction to Vue. Bring a laptop and leave with something that works.', 'Technology', 'Innovation Lab · Room 204', 14, '10:00', '12:00', 30],
  ['CV Clinic', 'Get thoughtful one-to-one feedback on your CV from people who have been on both sides of the hiring table. Bring a draft and your questions.', 'Career', 'Careers Studio · Room 105', 21, '14:00', '16:00', 12],
  ['Culture Night', 'A campus-wide celebration of food, music, stories, and all the little things that make us who we are. Come curious; bring a friend.', 'Culture', 'Student Union · Main Hall', 30, '18:00', '21:00', 150],
  ['Design a Better Tomorrow', 'A low-pressure design sprint for big ideas. Work in a team, sketch freely, and turn a small everyday frustration into something better.', 'Design', 'The Commons · Studio B', 4, '13:00', '16:00', 36],
  ['Coffee with Founders', 'An honest conversation about starting small, learning fast, and finding your first customers. Coffee and questions are both encouraged.', 'Business', 'North Quad · The Greenhouse', 8, '09:30', '11:00', 24],
  ['Sunset Social Run', 'A relaxed loop around campus with a friendly crew. Choose your own pace, meet someone new, and stay for a cool-down stretch.', 'Wellness', 'Campus Green · Meet by the fountain', 11, '17:30', '18:30', 40],
  ['Build for Good: Mini Hackathon', 'Spend a day making useful things for the community. Find a team, pick a challenge, and share a working idea by the end of the afternoon.', 'Technology', 'Innovation Lab · Floor 3', 16, '09:00', '17:00', 64],
  ['Make Your Portfolio Pop', 'A practical creative session on showing your work with confidence. Bring a project, get kind feedback, and leave with a clearer next step.', 'Career', 'Media Lab · Room 18', 19, '15:00', '17:00', 20],
  ['Open Mic Under the Stars', 'Poetry, acoustic songs, tiny stories, and enthusiastic applause. Take the mic or just settle in with a blanket and enjoy the show.', 'Culture', 'Amphitheatre · East Lawn', 25, '19:00', '21:00', 80]
];
for (const [title, description, category, location, days, start, end, capacity] of events)
  addEvent.run(title, description, category, location, days, start, end, capacity, title);
console.log('Database ready');
