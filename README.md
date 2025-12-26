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

## Security

Do not commit `.env` or your OAuth token to source control.

---

If you want, I can also add more commands, timed messages, or instructions for hosting (pm2/Docker).