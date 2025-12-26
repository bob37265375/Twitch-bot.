module.exports = {
  apps: [
    {
      name: 'twitch-bot',
      script: 'npm',
      args: 'start',
      watch: false,
      env: {
        NODE_ENV: 'production'
      }
    }
  ]
};
