/**
 * Application Health Check Script
 * Tests all critical endpoints and functionality
 */

const http = require('http');

const BACKEND_URL = 'http://localhost:4000';
const FRONTEND_URL = 'http://localhost:3000';

async function makeRequest(url, method = 'GET', data = null) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname + urlObj.search,
      method,
      headers: data ? {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(JSON.stringify(data))
      } : {}
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: body ? JSON.parse(body) : null
          });
        } catch (e) {
          resolve({ status: res.statusCode, body, headers: res.headers });
        }
      });
    });

    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function testEndpoint(name, url, expectedStatus = 200) {
  try {
    const response = await makeRequest(url);
    const pass = response.status === expectedStatus;
    console.log(`${pass ? '✅' : '❌'} ${name}: ${response.status} (expected ${expectedStatus})`);
    if (!pass && response.body) {
      console.log(`   Error:`, response.body.error || response.body);
    }
    return pass;
  } catch (error) {
    console.log(`❌ ${name}: FAILED - ${error.message}`);
    return false;
  }
}

async function runTests() {
  console.log('\n🔍 VibeVerse Application Health Check\n');
  console.log('═'.repeat(60));
  
  const results = {
    backend: [],
    frontend: []
  };

  // Backend Tests
  console.log('\n📡 BACKEND API TESTS (http://localhost:4000)\n');
  
  results.backend.push(await testEndpoint(
    'Health Check',
    `${BACKEND_URL}/health`
  ));
  
  results.backend.push(await testEndpoint(
    'Get All Rooms',
    `${BACKEND_URL}/api/rooms`
  ));
  
  results.backend.push(await testEndpoint(
    'Get User Profile (no auth)',
    `${BACKEND_URL}/api/users/me`,
    401 // Should fail without auth
  ));
  
  results.backend.push(await testEndpoint(
    'LiveKit Token (no auth)',
    `${BACKEND_URL}/api/livekit/token`,
    401 // Should fail without auth
  ));

  // Frontend Tests
  console.log('\n🌐 FRONTEND TESTS (http://localhost:3000)\n');
  
  results.frontend.push(await testEndpoint(
    'Homepage',
    `${FRONTEND_URL}/`
  ));
  
  results.frontend.push(await testEndpoint(
    'Sign In Page',
    `${FRONTEND_URL}/auth/signin`
  ));
  
  results.frontend.push(await testEndpoint(
    'Dashboard (redirects without auth)',
    `${FRONTEND_URL}/dashboard`,
    307 // Next.js redirect
  ));

  // Summary
  console.log('\n' + '═'.repeat(60));
  console.log('\n📊 SUMMARY\n');
  
  const backendPass = results.backend.filter(Boolean).length;
  const backendTotal = results.backend.length;
  const frontendPass = results.frontend.filter(Boolean).length;
  const frontendTotal = results.frontend.length;
  
  console.log(`Backend:  ${backendPass}/${backendTotal} tests passed`);
  console.log(`Frontend: ${frontendPass}/${frontendTotal} tests passed`);
  
  const allPass = backendPass === backendTotal && frontendPass === frontendTotal;
  
  if (allPass) {
    console.log('\n✅ ALL TESTS PASSED - Application is healthy!\n');
  } else {
    console.log('\n⚠️  Some tests failed - check logs above\n');
  }
  
  console.log('═'.repeat(60) + '\n');
  
  process.exit(allPass ? 0 : 1);
}

// Wait 2 seconds for servers to fully start
console.log('Waiting for servers to start...');
setTimeout(runTests, 2000);
