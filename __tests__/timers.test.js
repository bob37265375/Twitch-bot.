const fs = require('fs');
const path = require('path');
const timers = require('../lib/timers');

const TIMERS_PATH = path.join(__dirname, '..', 'data', 'timers.json');

describe('Timers', () => {
  let backup = null;
  beforeAll(() => {
    if (fs.existsSync(TIMERS_PATH)) {
      backup = fs.readFileSync(TIMERS_PATH, 'utf8');
    }
  });
  afterAll(() => {
    if (backup !== null) fs.writeFileSync(TIMERS_PATH, backup);
  });

  test('listTimers returns array', () => {
    const list = timers.listTimers('somechannel');
    expect(Array.isArray(list)).toBe(true);
  });

  test('add and remove timer', () => {
    const before = timers.listTimers('testchan').length;
    const idx = timers.addTimer({ channel: 'testchan', intervalMinutes: 1, message: 'test message' });
    const after = timers.listTimers('testchan').length;
    expect(after).toBe(before + 1);
    const ok = timers.removeTimer(idx, 'testchan');
    expect(ok).toBe(true);
  });
});
