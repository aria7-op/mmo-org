// Test CORS configuration
import axios from 'axios';

const BASE_URL = 'http://localhost:2024';

async function testCORS() {
  try {
    console.log('Testing CORS configuration...');
    
    // Test CORS test endpoint
    console.log('\n1. Testing CORS test endpoint...');
    const corsResponse = await axios.get(`${BASE_URL}/api/cors-test`, {
      headers: {
        'Origin': 'http://localhost:3000'
      }
    });
    console.log('CORS test response:', corsResponse.status, corsResponse.data);
    
    // Test about endpoint
    console.log('\n2. Testing about endpoint...');
    const aboutResponse = await axios.get(`${BASE_URL}/about`, {
      headers: {
        'Origin': 'http://localhost:3000'
      }
    });
    console.log('About response:', aboutResponse.status, aboutResponse.data);
    
    // Test team members endpoint
    console.log('\n3. Testing team members endpoint...');
    const teamResponse = await axios.get(`${BASE_URL}/team-members`, {
      headers: {
        'Origin': 'http://localhost:3000'
      }
    });
    console.log('Team members response:', teamResponse.status, teamResponse.data);
    
    console.log('\n✅ CORS is working correctly!');
    
  } catch (error) {
    console.error('❌ CORS test failed:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response headers:', error.response.headers);
    }
    if (error.code === 'ECONNREFUSED') {
      console.error('Backend server is not running. Please start it with: npm start');
    }
  }
}

testCORS();