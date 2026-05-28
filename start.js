const { spawn } = require('child_process');
const path = require('path');

/**
 * Smart Sri Lanka Bus App - Unified Launcher
 * This script runs both the Backend (Port 5000) and Frontend (Port 3000).
 */

const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  backend: "\x1b[36m", // Cyan
  frontend: "\x1b[33m", // Yellow
  success: "\x1b[32m"  // Green
};

console.log(`${colors.bright}${colors.success}🚌 Initializing SLBus Full-Stack Environment...${colors.reset}\n`);

function log(service, color, data) {
  const lines = data.toString().trim().split('\n');
  lines.forEach(line => {
    if (line) console.log(`${color}[${service}]${colors.reset} ${line}`);
  });
}

// 1. Start Backend (API)
const backend = spawn('npm', ['run', 'dev'], { 
  cwd: path.join(__dirname, 'backend'), 
  shell: true 
});

backend.stdout.on('data', (data) => log('BACKEND ', colors.backend, data));
backend.stderr.on('data', (data) => log('BACKEND ', colors.backend, data));

// 2. Start Frontend (Static Server)
const frontend = spawn('node', ['frontend-server.js'], { 
  cwd: __dirname, 
  shell: true 
});

frontend.stdout.on('data', (data) => log('FRONTEND', colors.frontend, data));
frontend.stderr.on('data', (data) => log('FRONTEND', colors.frontend, data));

console.log(`${colors.bright}Access Points:${colors.reset}`);
console.log(`- Web App: ${colors.bright}http://localhost:3000${colors.reset}`);
console.log(`- API Doc: ${colors.bright}http://localhost:5000/api/health${colors.reset}\n`);

// Graceful shutdown
process.on('SIGINT', () => {
  console.log(`\n${colors.bright}Gracefully shutting down...${colors.reset}`);
  backend.kill();
  frontend.kill();
  process.exit();
});