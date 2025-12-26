const fs = require('fs');
const path = require('path');

const LOG_DIR = path.join(__dirname, 'logs');
if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });
const logStream = fs.createWriteStream(path.join(LOG_DIR, 'chat.log'), { flags: 'a' });

function log(line) {
  const l = `[${new Date().toISOString()}] ${line}`;
  console.log(l);
  try { logStream.write(l + '\n'); } catch (e) { console.error('Log write failed:', e && e.message); }
}

function close() {
  try { logStream.end(); } catch (e) { console.error('Log close failed:', e && e.message); }
}

module.exports = { log, close };
