if (!process.env.JWT_SECRET) throw new Error('Set JWT_SECRET in .env');
const port = process.env.PORT || 3000;
require('./app').listen(port, () => console.log(`API on http://localhost:${port}`));
