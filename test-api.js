// Simple test script to verify API endpoints
import axios from 'axios';

const BASE_URL = 'http://localhost:2024';

async function testAPI() {
  try {
    console.log('Testing API endpoints...');
    
    // Test about endpoint
    console.log('\n1. Testing GET /about');
    const aboutResponse = await axios.get(`${BASE_URL}/about`);
    console.log('About response:', aboutResponse.status, aboutResponse.data);
    
    // Test team members endpoint
    console.log('\n2. Testing GET /team-members');
    const teamResponse = await axios.get(`${BASE_URL}/team-members`);
    console.log('Team members response:', teamResponse.status, teamResponse.data);
    
    console.log('\n✅ API endpoints are working!');
    
  } catch (error) {
    console.error('❌ API test failed:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.error('Backend server is not running. Please start it with: npm start');
    }
  }
}

testAPI();