// npm run db:reset -> deletes the local database so it is rebuilt with
// fresh sample data the next time you run npm start.
const fs = require('fs');
const path = require('path');

const DB_FILE = process.env.DB_FILE || path.join(__dirname, '..', 'data', 'app.db');
for (const suffix of ['', '-wal', '-shm']) {
  fs.rmSync(DB_FILE + suffix, { force: true });
}
console.log('Database deleted. Run "npm start" to recreate it with sample data.');
