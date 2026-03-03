// Test script for backend APIs
const BASE_URL = 'http://localhost:3000/api';

async function testEndpoint(method, path, body = null, token = null) {
  try {
    const options = {
      method,
      headers: { 'Content-Type': 'application/json' }
    };
    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }
    if (body) {
      options.body = JSON.stringify(body);
    }
    
    const res = await fetch(`${BASE_URL}${path}`, options);
    const data = await res.json();
    console.log(`${method} ${path}:`, JSON.stringify(data, null, 2));
    return data;
  } catch (err) {
    console.error(`${method} ${path} FAILED:`, err.message);
    return null;
  }
}

async function runTests() {
  console.log('=== Testing Backend APIs ===\n');
  
  // 1. Health check
  await testEndpoint('GET', '/health');
  
  // 2. Register a new user
  const timestamp = Date.now();
  const email = `demo${timestamp}@test.com`;
  const password = 'password123';
  
  console.log('\n--- REGISTER ---');
  const registerData = await testEndpoint('POST', '/auth/register', {
    name: 'Demo Worker',
    email: email,
    password: password,
    role: 'worker'
  });
  
  // 3. Login with the newly registered user
  console.log('\n--- LOGIN ---');
  const loginData = await testEndpoint('POST', '/auth/login', {
    email: email,
    password: password
  });
  
  let token = null;
  let jobData = null;
  if (loginData?.success) {
    token = loginData.data.token;
    console.log('✅ Login successful, token received');
  } else {
    console.log('❌ Login failed');
  }
  
  // 4. Post a job (if logged in)
  if (token) {
    console.log('\n--- POST JOB ---');
    jobData = await testEndpoint('POST', '/jobs', {
      title: 'Test Job ' + timestamp,
      description: 'This is a test job posting',
      payment: 500,
      deadline: '2026-12-31',
      category: 'testing',
      location: 'Thimphu'
    }, token);
    
    if (jobData?.success) {
      console.log('✅ Job posted successfully');
    } else {
      console.log('❌ Job posting failed:', jobData?.error);
    }
  }
  
  // 5. Get all jobs
  console.log('\n--- VERIFY JOBS SAVED ---');
  const jobs = await testEndpoint('GET', '/jobs');
  if (jobs?.data?.length > 0) {
    console.log(`✅ Found ${jobs.data.length} job(s) in database`);
  } else {
    console.log('No jobs found (may need authentication)');
  }
  
  // 6. Get all users
  console.log('\n--- VERIFY USERS SAVED ---');
  const users = await testEndpoint('GET', '/users');
  if (users?.data?.length > 0) {
    console.log(`✅ Found ${users.data.length} user(s) in database`);
  }
  
  console.log('\n=== Tests Complete ===');
  console.log('\nSUMMARY:');
  console.log('- Register: ' + (registerData?.success ? '✅' : '❌'));
  console.log('- Login: ' + (loginData?.success ? '✅' : '❌'));
  console.log('- Post Job: ' + (jobData?.success ? '✅' : '❌'));
  console.log('- Database: ' + (users?.data?.length > 0 ? '✅' : '❌'));
}

runTests();
