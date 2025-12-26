const fs = require('fs');
const path = require('path');
module.exports = {
  name: 'social',
  description: 'Show social links (from config)',
  usage: '!social',
  cooldown: 10,
  perm: 'any',
  execute: async (client, channel) => {
    const configPath = path.join(__dirname, '..', 'config.json');
    const config = fs.existsSync(configPath) ? JSON.parse(fs.readFileSync(configPath)) : {};
    const socials = config.socials || {};
    const parts = [];
    for (const k of Object.keys(socials)) parts.push(`${k}: ${socials[k]}`);
    if (parts.length === 0) return client.say(channel, `No socials configured.`);
    client.say(channel, `Socials: ${parts.join(' | ')}`);
  }
};