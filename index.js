const tmi = require('tmi.js');
require('dotenv').config();

const opts = {
  identity: {
    username: process.env.TWITCH_USERNAME,
    password: process.env.TWITCH_OAUTH_TOKEN // oauth:...
  },
  channels: [ process.env.TWITCH_CHANNEL ]
};

const client = new tmi.Client(opts);

client.on('message', (channel, tags, message, self) => {
  if (self) return;
  const msg = message.trim();

  if (msg === '!hello') {
    client.say(channel, `@${tags.username} Hello! 👋`);
  }

  if (msg.startsWith('!say ') && (tags.mod || tags.badges?.broadcaster)) {
    const say = msg.slice(5).trim();
    if (say) client.say(channel, say);
  }
});

client.on('connected', (addr, port) => {
  console.log(`Connected to ${addr}:${port}`);
});

client.connect().catch(err => console.error('Connection error:', err));
