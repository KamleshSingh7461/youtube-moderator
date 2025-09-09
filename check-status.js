const http = require('http');

console.log('🔍 Checking system status...\n');

// Check backend
const checkBackend = () => {
  return new Promise((resolve) => {
    const req = http.get('http://localhost:5000/api/health', (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          console.log('✅ Backend: Running on port 5000');
          console.log(`   Status: ${result.status}`);
          console.log(`   Timestamp: ${result.timestamp}`);
          resolve(true);
        } catch (e) {
          console.log('❌ Backend: Error parsing response');
          resolve(false);
        }
      });
    });
    
    req.on('error', (err) => {
      console.log('❌ Backend: Not running or not accessible');
      console.log(`   Error: ${err.message}`);
      resolve(false);
    });
    
    req.setTimeout(3000, () => {
      console.log('❌ Backend: Connection timeout');
      resolve(false);
    });
  });
};

// Check frontend
const checkFrontend = () => {
  return new Promise((resolve) => {
    const req = http.get('http://localhost:3000', (res) => {
      console.log('✅ Frontend: Running on port 3000');
      console.log(`   Status: ${res.statusCode}`);
      resolve(true);
    });
    
    req.on('error', (err) => {
      console.log('❌ Frontend: Not running or not accessible');
      console.log(`   Error: ${err.message}`);
      resolve(false);
    });
    
    req.setTimeout(3000, () => {
      console.log('❌ Frontend: Connection timeout');
      resolve(false);
    });
  });
};

// Run checks
async function runChecks() {
  const backendOk = await checkBackend();
  const frontendOk = await checkFrontend();
  
  console.log('\n📊 Summary:');
  if (backendOk && frontendOk) {
    console.log('🎉 System is running successfully!');
    console.log('\n📱 Access your dashboard at: http://localhost:3000');
    console.log('🔧 API available at: http://localhost:5000/api');
  } else {
    console.log('⚠️  Some services are not running properly');
    if (!backendOk) {
      console.log('   - Start backend: npm run dev');
    }
    if (!frontendOk) {
      console.log('   - Start frontend: cd client && npm start');
    }
  }
}

runChecks();
