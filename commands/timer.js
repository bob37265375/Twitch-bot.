const timers = require('../lib/timers');

module.exports = {
  name: 'timer',
  description: 'Manage timers: !timer add <minutes> <message> | !timer remove <index> | !timer list',
  usage: '!timer add <minutes> <message> | !timer remove <index> | !timer list',
  cooldown: 2,
  perm: 'mod',
  execute: async (client, channel, tags, args) => {
    const action = args[0];
    if (!action) return client.say(channel, `Usage: ${module.exports.usage}`);

    if (action === 'list') {
      const list = timers.listTimers(channel);
      if (!list.length) return client.say(channel, 'No timers configured.');
      const lines = list.map((t, i) => `#${i}: ${t.intervalMinutes || 15}m - ${t.message}`);
      // If too long, send only first 3
      client.say(channel, `Timers: ${lines.slice(0,3).join(' | ')}${lines.length>3?` (+${lines.length-3} more)`:''}`);
      return;
    }

    if (action === 'add') {
      const minutes = parseInt(args[1], 10);
      if (!minutes || minutes <= 0) return client.say(channel, 'Usage: !timer add <minutes> <message>');
      const message = args.slice(2).join(' ').trim();
      if (!message) return client.say(channel, 'Usage: !timer add <minutes> <message>');
      const index = timers.addTimer({ channel, intervalMinutes: minutes, message });
      // restart timers for this channel
      timers.stopAll(channel);
      timers.startAll(client, channel);
      client.say(channel, `Timer added as #${index}`);
      return;
    }

    if (action === 'remove') {
      const idx = parseInt(args[1], 10);
      if (isNaN(idx)) return client.say(channel, 'Usage: !timer remove <index>');
      const ok = timers.removeTimer(idx, channel);
      if (!ok) return client.say(channel, `No timer at index ${idx}`);
      timers.stopAll(channel);
      timers.startAll(client, channel);
      client.say(channel, `Removed timer #${idx}`);
      return;
    }

    client.say(channel, `Usage: ${module.exports.usage}`);
  }
};