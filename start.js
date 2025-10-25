#!/usr/bin/env node

const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Starting VerifyChain Development Environment...\n');

// Check if Node.js version is compatible
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);

if (majorVersion < 18) {
  console.error('❌ Node.js 18 or higher is required. Current version:', nodeVersion);
  process.exit(1);
}

console.log('✅ Node.js version check passed:', nodeVersion);

// Function to run command and handle errors
function runCommand(command, cwd = process.cwd(), description = '') {
  try {
    console.log(`\n📦 ${description || command}`);
    execSync(command, { 
      cwd, 
      stdio: 'inherit',
      env: { ...process.env, NODE_ENV: 'development' }
    });
    return true;
  } catch (error) {
    console.error(`❌ Failed to execute: ${command}`);
    console.error(error.message);
    return false;
  }
}

// Check if .env file exists
if (!fs.existsSync('.env')) {
  console.log('📝 Creating .env file from template...');
  try {
    fs.copyFileSync('.env.example', '.env');
    console.log('✅ .env file created');
  } catch (error) {
    console.log('⚠️  Could not create .env file, continuing...');
  }
}

// Install root dependencies
if (!runCommand('npm install', process.cwd(), 'Installing root dependencies')) {
  console.error('❌ Failed to install root dependencies');
  process.exit(1);
}

// Install backend dependencies
console.log('\n🔧 Setting up backend...');
if (!runCommand('npm install', path.join(process.cwd(), 'backend'), 'Installing backend dependencies')) {
  console.error('❌ Failed to install backend dependencies');
  process.exit(1);
}

// Install frontend dependencies
console.log('\n🎨 Setting up frontend...');
if (!runCommand('npm install', path.join(process.cwd(), 'frontend'), 'Installing frontend dependencies')) {
  console.error('❌ Failed to install frontend dependencies');
  process.exit(1);
}

// Install SDK dependencies
console.log('\n📚 Setting up SDK...');
if (!runCommand('npm install', path.join(process.cwd(), 'sdk'), 'Installing SDK dependencies')) {
  console.error('❌ Failed to install SDK dependencies');
  process.exit(1);
}

console.log('\n✅ All dependencies installed successfully!');

// Check if Clarinet is available
try {
  execSync('clarinet --version', { stdio: 'pipe' });
  console.log('✅ Clarinet CLI found');
} catch (error) {
  console.log('⚠️  Clarinet CLI not found. Smart contract features will be limited.');
  console.log('   Install Clarinet from: https://docs.hiro.so/stacks/clarinet');
}

// Determine the correct npm command for the platform
const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

// Start development servers
console.log('\n🚀 Starting development servers...\n');

// Start backend server
const backend = spawn(npmCmd, ['run', 'dev'], {
  cwd: path.join(process.cwd(), 'backend'),
  stdio: 'inherit',
  shell: isWindows,
  env: { ...process.env, NODE_ENV: 'development' }
});

// Wait a bit for backend to start
setTimeout(() => {
  // Start frontend server
  const frontend = spawn(npmCmd, ['run', 'dev'], {
    cwd: path.join(process.cwd(), 'frontend'),
    stdio: 'inherit',
    shell: isWindows,
    env: { ...process.env, NODE_ENV: 'development' }
  });

  // Handle process termination
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down servers...');
    if (!backend.killed) backend.kill();
    if (!frontend.killed) frontend.kill();
    process.exit(0);
  });

  frontend.on('close', (code) => {
    console.log(`Frontend server exited with code ${code}`);
    if (!backend.killed) backend.kill();
    process.exit(code);
  });

  frontend.on('error', (error) => {
    console.error('Frontend server error:', error.message);
    if (!backend.killed) backend.kill();
    process.exit(1);
  });

}, 3000);

backend.on('close', (code) => {
  console.log(`Backend server exited with code ${code}`);
  process.exit(code);
});

backend.on('error', (error) => {
  console.error('Backend server error:', error.message);
  process.exit(1);
});

console.log('🌐 Servers starting...');
console.log('📱 Frontend: http://localhost:3000');
console.log('🔧 Backend API: http://localhost:3001');
console.log('📖 API Health: http://localhost:3001/health');
console.log('\n💡 Press Ctrl+C to stop all servers');