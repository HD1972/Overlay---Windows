const { spawn } = require('child_process');
const path = require('path');
const os = require('os');

const isWindows = os.platform() === 'win32';

// First wait for the frontend to be ready
console.log('Waiting for http://localhost:3000...');

const waitOn = spawn('npx', ['wait-on', 'http://localhost:3000'], {
  stdio: 'inherit',
  shell: isWindows,
  cwd: process.cwd()
});

waitOn.on('exit', (code) => {
  if (code !== 0) {
    console.error('wait-on failed with code:', code);
    process.exit(code);
    return;
  }
  
  console.log('Frontend is ready, starting Electron...');
  
  // Start Electron with NODE_ENV=development using cross-env
  const electronProcess = spawn('npx', ['cross-env', 'NODE_ENV=development', 'electron', '.'], {
    stdio: 'inherit',
    shell: isWindows,
    cwd: process.cwd()
  });
  
  electronProcess.on('error', (err) => {
    console.error('Failed to start Electron:', err);
    process.exit(1);
  });
  
  electronProcess.on('exit', (code) => {
    process.exit(code || 0);
  });
  
  // Handle process termination
  const cleanup = () => {
    if (!electronProcess.killed) {
      electronProcess.kill('SIGTERM');
    }
  };
  
  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);
});

waitOn.on('error', (err) => {
  console.error('Failed to start wait-on:', err);
  process.exit(1);
});

// Handle process termination for wait-on
const cleanupWaitOn = () => {
  if (!waitOn.killed) {
    waitOn.kill('SIGTERM');
  }
};

process.on('SIGINT', cleanupWaitOn);
process.on('SIGTERM', cleanupWaitOn);

