module.exports = {
  apps: [
    {
      name: 'travel-app',
      cwd: '/root/travel-app',
      script: 'npm',
      args: 'start',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
    },
  ],
};
