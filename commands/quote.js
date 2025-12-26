const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '..', 'data', 'quotes.json');
if (!fs.existsSync(DATA_PATH)) fs.writeFileSync(DATA_PATH, JSON.stringify([]));

module.exports = {
  name: 'quote',
  description: 'Quote commands: !quote add <text> | !quote random',
  usage: '!quote add <text> | !quote random',
  cooldown: 5,
  perm: 'any',
  execute: async (client, channel, tags, args) => {
    const sub = args[0];
    if (!sub || sub.toLowerCase() === 'random') {
      const arr = JSON.parse(fs.readFileSync(DATA_PATH));
      if (!arr.length) return client.say(channel, `No quotes saved.`);
      const q = arr[Math.floor(Math.random() * arr.length)];
      return client.say(channel, q);
    }

    if (sub.toLowerCase() === 'add') {
      if (!(tags.mod || tags.badges?.broadcaster)) return client.say(channel, `Only mods can add quotes.`);
      const quote = args.slice(1).join(' ').trim();
      if (!quote) return client.say(channel, `Usage: !quote add <text>`);
      const arr = JSON.parse(fs.readFileSync(DATA_PATH));
      arr.push(quote);
      fs.writeFileSync(DATA_PATH, JSON.stringify(arr, null, 2));
      return client.say(channel, `Quote saved (#${arr.length})`);
    }

    client.say(channel, `Usage: !quote add <text> | !quote random`);
  }
};