const tmi = require('tmi.js');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const START_TIME = Date.now();

const opts = {
  identity: {
    username: process.env.TWITCH_USERNAME,
    password: process.env.TWITCH_OAUTH_TOKEN // oauth:...
  },
  channels: [ process.env.TWITCH_CHANNEL ]
};

const client = new tmi.Client(opts);

// Ensure folders
const LOG_DIR = path.join(__dirname, 'logs');
const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR);
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);

// Simple logger
const logStream = fs.createWriteStream(path.join(LOG_DIR, 'chat.log'), { flags: 'a' });
function log(line) {
  const l = `[${new Date().toISOString()}] ${line}`;
  console.log(l);
  logStream.write(l + '\n');
}

// Load command handler
const commandHandler = require('./lib/commandHandler');

client.on('message', async (channel, tags, message, self) => {
  if (self) return;

  const msg = message.trim();
  log(`${tags['display-name'] || tags.username}: ${msg}`);

  // Check blacklist
  try {
    const configPath = path.join(__dirname, 'config.json');
    const config = fs.existsSync(configPath) ? JSON.parse(fs.readFileSync(configPath)) : {};
    const blacklist = config.blacklist || [];
    const found = blacklist.find(w => msg.toLowerCase().includes(w.toLowerCase()));
    if (found) {
      log(`Blacklisted word detected (${found}) from ${tags.username}`);
      // try to delete message if bot is mod
      if (tags.id && (tags.mod || tags.badges?.broadcaster || tags.username === process.env.TWITCH_USERNAME)) {
        try { await client.deletemessage(channel, tags.id); } catch (e) { /* ignore */ }
      } else {
        // warn
        client.say(channel, `@${tags.username} Please avoid that word.`);
      }
      return;
    }
  } catch (err) {
    log(`Blacklist check failed: ${err.message}`);
  }

  // Dispatch commands (prefix '!')
  if (msg.startsWith('!')) {
    try {
      await commandHandler.handle(client, channel, tags, msg, { startTime: START_TIME });
    } catch (err) {
      log(`Command error: ${err.stack || err}`);
      client.say(channel, `@${tags.username} There was an error executing that command.`);
    }
  }
});

client.on('connected', (addr, port) => {
  log(`Connected to ${addr}:${port}`);
});

client.connect().catch(err => log('Connection error: ' + err));
