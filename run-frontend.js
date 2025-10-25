#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

console.log('🎨 Starting VerifyChain Frontend...\n');

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

// Install frontend dependencies first
console.log('📦 Installing frontend dependencies...');
const install = spawn(npmCmd, ['install'], {
  cwd: path.join(process.cwd(), 'frontend'),
  stdio: 'inherit',
  shell: isWindows
});

install.on('close', (code) => {
  if (code !== 0) {
    console.error('Failed to install frontend dependencies');
    process.exit(1);
  }

  console.log('✅ Dependencies installed, starting frontend...\n');

  const frontend = spawn(npmCmd, ['run', 'dev'], {
    cwd: path.join(process.cwd(), 'frontend'),
    stdio: 'inherit',
    shell: isWindows,
    env: { ...process.env, NODE_ENV: 'development' }
  });

  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down frontend server...');
    if (!frontend.killed) frontend.kill();
    process.exit(0);
  });

  frontend.on('close', (code) => {
    console.log(`Frontend server exited with code ${code}`);
    process.exit(code);
  });

  frontend.on('error', (error) => {
    console.error('Frontend server error:', error.message);
    process.exit(1);
  });

  console.log('🌐 Frontend: http://localhost:3000');
  console.log('💡 Press Ctrl+C to stop the server');
});