const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting YouTube Chat Moderation System...\n');

// Start backend
console.log('📡 Starting backend server...');
const backend = spawn('node', ['server.js'], {
  stdio: 'inherit',
  cwd: __dirname
});

// Start frontend after a short delay
setTimeout(() => {
  console.log('🎨 Starting frontend development server...');
  const frontend = spawn('npm', ['start'], {
    stdio: 'inherit',
    cwd: path.join(__dirname, 'client'),
    shell: true
  });
  
  frontend.on('error', (err) => {
    console.error('❌ Frontend error:', err);
  });
}, 2000);

backend.on('error', (err) => {
  console.error('❌ Backend error:', err);
});

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down servers...');
  backend.kill('SIGINT');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down servers...');
  backend.kill('SIGTERM');
  process.exit(0);
});
