#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

console.log('🔧 Starting VerifyChain Backend Server...\n');

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

const backend = spawn(npmCmd, ['run', 'dev'], {
  cwd: path.join(process.cwd(), 'backend'),
  stdio: 'inherit',
  shell: isWindows,
  env: { ...process.env, NODE_ENV: 'development' }
});

process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down backend server...');
  if (!backend.killed) backend.kill();
  process.exit(0);
});

backend.on('close', (code) => {
  console.log(`Backend server exited with code ${code}`);
  process.exit(code);
});

backend.on('error', (error) => {
  console.error('Backend server error:', error.message);
  process.exit(1);
});

console.log('🌐 Backend API: http://localhost:3001');
console.log('📖 API Health: http://localhost:3001/health');
console.log('💡 Press Ctrl+C to stop the server');