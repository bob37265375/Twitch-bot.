module.exports = {
  name: 'say',
  description: 'Mod-only: repeat a message',
  usage: '!say <text>',
  cooldown: 2,
  perm: 'mod',
  execute: async (client, channel, tags, args) => {
    const say = args.join(' ').trim();
    if (!say) return;
    client.say(channel, say);
  }
};