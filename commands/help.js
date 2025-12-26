module.exports = {
  name: 'help',
  description: 'List available commands',
  usage: '!help',
  cooldown: 5,
  perm: 'any',
  execute: async (client, channel, tags) => {
    const cmdNames = Array.from(require('../lib/commandHandler').commands.values()).map(c => c.name);
    client.say(channel, `Available commands: ${cmdNames.join(', ')}`);
  }
};