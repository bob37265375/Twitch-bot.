const fs = require('fs');
const path = require('path');
const log = require('../indexLogger'); // lightweight logger export

const TIMERS_PATH = path.join(__dirname, '..', 'data', 'timers.json');
const intervals = new Map(); // channel -> array of interval ids

function ensureFile() {
  const dir = path.join(__dirname, '..', 'data');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir);
  if (!fs.existsSync(TIMERS_PATH)) fs.writeFileSync(TIMERS_PATH, JSON.stringify([]));
}

function loadTimers() {
  ensureFile();
  return JSON.parse(fs.readFileSync(TIMERS_PATH));
}

function saveTimers(timers) {
  fs.writeFileSync(TIMERS_PATH, JSON.stringify(timers, null, 2));
}

function startAll(client, channel) {
  stopAll(channel);
  const timers = loadTimers().filter(t => t.channel === channel || !t.channel);
  intervals.set(channel, []);
  timers.forEach(t => {
    const ms = (t.intervalMinutes || 15) * 60 * 1000;
    // initial delayed post
    setTimeout(() => {
      try { client.say(channel, t.message); } catch (e) { /* ignore */ }
    }, 5000);
    const id = setInterval(() => {
      try { client.say(channel, t.message); } catch (e) { /* ignore */ }
    }, ms);
    intervals.get(channel).push({ id, message: t.message, ms });
    log(`Started timer for '${t.message}' on ${channel} every ${t.intervalMinutes || 15} minutes`);
  });
}

function stopAll(channel) {
  if (!intervals.has(channel)) return;
  for (const item of intervals.get(channel)) clearInterval(item.id);
  intervals.delete(channel);
}

function listTimers(channel) {
  const timers = loadTimers();
  return timers.filter(t => t.channel === channel || !t.channel);
}

function addTimer(timer) {
  ensureFile();
  const timers = loadTimers();
  timers.push(timer);
  saveTimers(timers);
  return timers.length - 1; // index
}

function removeTimer(index, channel) {
  ensureFile();
  const timers = loadTimers();
  const filtered = timers.filter((t, i) => !(i === index && (t.channel === channel || !t.channel)));
  if (filtered.length === timers.length) return false;
  saveTimers(filtered);
  return true;
}

module.exports = { startAll, stopAll, listTimers, addTimer, removeTimer };
