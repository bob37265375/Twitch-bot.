const fs = require('fs');
const path = require('path');

const commands = new Map();
const cooldowns = new Map(); // map of command -> Map(user -> lastTs)

// Load command modules in ./commands
function loadCommands() {
  const dir = path.join(__dirname, '..', 'commands');
  if (!fs.existsSync(dir)) return;
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith('.js')) continue;
    const mod = require(path.join(dir, file));
    if (mod.name) commands.set(mod.name, mod);
  }
}

function hasPermission(tags, perm) {
  if (!perm || perm === 'any') return true;
  if (perm === 'mod') return !!(tags.mod || tags.badges?.broadcaster);
  if (perm === 'broadcaster') return !!tags.badges?.broadcaster;
  if (perm === 'owner') return (process.env.TWITCH_OWNER && tags.username === process.env.TWITCH_OWNER) || !!tags.badges?.broadcaster;
  return false;
}

async function handle(client, channel, tags, message, context = {}) {
  if (commands.size === 0) loadCommands();

  const raw = message.slice(1).trim();
  const parts = raw.split(/\s+/);
  const name = parts[0].toLowerCase();
  const args = parts.slice(1);

  const cmd = commands.get(name);
  if (!cmd) return;

  // Permission check
  if (!hasPermission(tags, cmd.perm || 'any')) {
    client.say(channel, `@${tags.username} You don't have permission to use that command.`);
    return;
  }

  // Cooldown check (per-user)
  if (cmd.cooldown && cmd.cooldown > 0) {
    if (!cooldowns.has(cmd.name)) cooldowns.set(cmd.name, new Map());
    const userMap = cooldowns.get(cmd.name);
    const last = userMap.get(tags.username) || 0;
    const now = Date.now();
    if (now - last < cmd.cooldown * 1000) {
      // ignore or warn
      return;
    }
    userMap.set(tags.username, now);
  }

  // Execute
  await cmd.execute(client, channel, tags, args, context);
}

module.exports = { handle, loadCommands, commands };
