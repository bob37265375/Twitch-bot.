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

let timerIntervals = [];
let botModCache = { ts: 0, isMod: false };

async function isBotMod(channel) {
  const CACHE_MS = 5 * 60 * 1000; // 5 min
  if (Date.now() - botModCache.ts < CACHE_MS) return botModCache.isMod;
  try {
    const mods = await client.mods(channel);
    const isMod = mods.includes(process.env.TWITCH_USERNAME);
    botModCache = { ts: Date.now(), isMod };
    return isMod;
  } catch (err) {
    log('Failed to fetch mods list: ' + err.message);
    return false;
  }
}

function startTimers(channel) {
  try {
    const configPath = path.join(__dirname, 'config.json');
    const config = fs.existsSync(configPath) ? JSON.parse(fs.readFileSync(configPath)) : {};
    const timers = config.timers || [];
    timers.forEach(t => {
      const ms = (t.intervalMinutes || 15) * 60 * 1000;
      // Send an initial message shortly after connecting
      setTimeout(() => {
        try { client.say(channel, t.message); } catch (e) { /* ignore */ }
      }, 5 * 1000);
      const id = setInterval(() => {
        try { client.say(channel, t.message); } catch (e) { /* ignore */ }
      }, ms);
      timerIntervals.push(id);
      log(`Started timer for '${t.message}' every ${t.intervalMinutes || 15} minutes`);
    });
  } catch (err) {
    log('Failed to start timers: ' + err.message);
  }
}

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
      const botIsMod = await isBotMod(channel);
      if (botIsMod && tags.id) {
        try {
          await client.deletemessage(channel, tags.id);
          log(`Deleted message from ${tags.username}`);
        } catch (e) {
          try {
            await client.timeout(channel, tags.username, 30, 'Blacklisted word');
            log(`Timed out ${tags.username} for blacklisted word`);
          } catch (e2) {
            client.say(channel, `@${tags.username} Please avoid that word.`);
          }
        }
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
  // Start timers for each configured channel
  for (const c of opts.channels) startTimers(c);
});

process.on('SIGINT', () => {
  log('Shutting down, clearing timers');
  for (const id of timerIntervals) clearInterval(id);
  try { logStream.end(); } catch (e) {}
  process.exit(0);
});

client.connect().catch(err => log('Connection error: ' + err));
