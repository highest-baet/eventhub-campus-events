const express = require('express'), cors = require('cors');
const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());
app.use((req, res, next) => { req.body ??= {}; next(); });
app.get('/api/health', (req, res) => res.json({ success: true, data: { status: 'ok' } }));
for (const name of ['auth', 'events', 'bookings']) app.use('/api', require(`./routes/${name}`));
app.use((req, res) => res.status(404).json({ success: false, error: 'Not found' }));
app.use((err, req, res, next) => {
  const conflict = String(err.code).startsWith('SQLITE_CONSTRAINT');
  const status = err.status || (conflict ? 409 : 500);
  if (status === 500) console.error(err);
  res.status(status).json({ success: false, error: conflict ? 'Conflicts with existing data' : status === 500 ? 'Server error' : err.message });
});
module.exports = app;
