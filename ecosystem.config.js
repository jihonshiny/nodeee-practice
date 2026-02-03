module.exports = {
  apps: [
    {
      name: "my_app",
      script: "./app.js",
      instances: "max", 
      exec_mode: "cluster", 
      merge_logs: true,
      autorestart: true,
      watch: true,
      env_production: {
        NODE_ENV: "production",
        PORT: 80,

        
      },
    },
  ],
};
