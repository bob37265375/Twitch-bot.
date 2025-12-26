# Twitch-bot.

Minimal Twitch chat bot using Node.js and tmi.js.

## Features

- Commands: `!hello` (anyone), `!say <text>` (mods/broadcaster)
- Uses `dotenv` for configuration

## Setup

1. Install Node.js 18+ and clone this repo.
2. Install dependencies:

```bash
npm install
```

3. Copy `.env.example` to `.env` and set your credentials:

```
TWITCH_USERNAME=your_bot_username
TWITCH_OAUTH_TOKEN=oauth:your_oauth_token_here
TWITCH_CHANNEL=channel_to_join
```

> For `TWITCH_OAUTH_TOKEN` you can get a token with `chat:read` and `chat:edit` scopes. A quick option is https://twitchapps.com/tmi/ (do not share the token).

4. Run the bot:

```bash
npm start
```

## Development

You can use `nodemon` for live reload (`npm run dev`) if you install it globally or as a dev dependency.

## New Features (added)

- Command framework with modular commands in `/commands`
- Built-in commands: `!help`, `!hello`, `!say` (mods), `!uptime`, `!social`, `!quote` (add/random)
- Per-command cooldowns and permission checks (mods/broadcaster/owner)
- Blacklist words and message action (configured in `config.json`). The bot will attempt to delete offending messages or timeout users if it has moderator privileges; otherwise it will issue a warning message.
- Timers: messages in `config.json` under `timers` are posted when the bot connects and then repeated every `intervalMinutes`.
- Persistent quotes in `data/quotes.json` and chat logging in `logs/chat.log`

## Configuration

Edit `config.json` to add socials, blacklist words, and timed messages. Example:

```json
{
  "socials": { "twitter": "@yourhandle" },
  "blacklist": ["badword1"],
  "timers": [{ "message": "Follow the channel!", "intervalMinutes": 15 }]
}
```

### Runtime timer commands

- `!timer list` — show configured timers for the channel
- `!timer add <minutes> <message>` — add a timer (mods/broadcaster only)
- `!timer remove <index>` — remove a timer by index (mods/broadcaster only)

Timers added at runtime are persisted to `data/timers.json`.

## CI / Tests / Linting

This repository includes an ESLint configuration and a basic test suite (Jest). GitHub Actions runs lint and tests on push/PR to `main`.

Run locally:

```bash
npm ci
npm run lint
npm test
```

## Docker / pm2

- Docker: `docker build -t twitch-bot .` then run with environment variables set.
- docker-compose: `docker-compose up -d` (uses `docker-compose.yml` in repo)
- pm2: `pm2 start ecosystem.config.js`

## Security

Do not commit `.env` or your OAuth token to source control.

---

If you want, I can also add timers, more commands, Docker/pm2 configs, or a Python port.