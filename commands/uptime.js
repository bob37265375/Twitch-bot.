module.exports = {
  name: 'uptime',
  description: 'Show bot uptime',
  usage: '!uptime',
  cooldown: 10,
  perm: 'any',
  execute: async (client, channel, tags, args, context) => {
    const since = Date.now() - (context.startTime || Date.now());
    const seconds = Math.floor(since / 1000);
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    client.say(channel, `Bot uptime: ${h}h ${m}m ${s}s`);
  }
};