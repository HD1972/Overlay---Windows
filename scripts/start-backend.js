const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

// Determine the correct Python path based on OS
const isWindows = os.platform() === 'win32';
const venvPythonPath = isWindows 
  ? path.join('backend', 'venv', 'Scripts', 'python.exe')
  : path.join('backend', 'venv', 'bin', 'python');

// Fallback to system Python if venv doesn't exist
const pythonPath = fs.existsSync(venvPythonPath) ? venvPythonPath : 'python';
const appPath = path.join('backend', 'app.py');

console.log(`Starting backend with: ${pythonPath} ${appPath}`);

const pythonProcess = spawn(pythonPath, [appPath], {
  stdio: 'inherit',
  shell: isWindows,
  cwd: process.cwd()
});

pythonProcess.on('error', (err) => {
  console.error('Failed to start backend:', err);
  process.exit(1);
});

pythonProcess.on('exit', (code) => {
  process.exit(code || 0);
});

// Handle process termination
process.on('SIGINT', () => {
  pythonProcess.kill('SIGINT');
});

process.on('SIGTERM', () => {
  pythonProcess.kill('SIGTERM');
});

