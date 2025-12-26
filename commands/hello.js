module.exports = {
  name: 'hello',
  description: 'Simple hello',
  usage: '!hello',
  cooldown: 3,
  perm: 'any',
  execute: async (client, channel, tags) => {
    client.say(channel, `@${tags.username} Hello! 👋`);
  }
};