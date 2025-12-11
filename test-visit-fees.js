import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api'; // Adjust port if needed

async function testVisitFeesEndpoints() {
  console.log('=================================');
  console.log('Testing Visit Fees Endpoints');
  console.log('=================================\n');

  try {
    // Test 1: GET (should return null or existing data)
    console.log('1. Testing GET /visit-fees');
    const getResponse = await axios.get(`${BASE_URL}/visit-fees`);
    console.log('✅ GET Status:', getResponse.status);
    console.log('Data:', getResponse.data.data ? 'Found' : 'null');
    console.log('');

    // Test 2: POST/PUT (insert new data)
    console.log('2. Testing POST /visit-fees (Insert)');
    const testData = {
      summary: {
        adultPrice: 500,
        studentPrice: 250,
        childPrice: 200,
        seniorPrice: 300,
        currency: 'AFN'
      },
      detailedFees: [
        {
          category: { en: 'Adult', per: 'بزرگسال', ps: 'لوی' },
          regularPrice: 500,
          afghanPrice: '500 AFN',
          usdPrice: '6 USD',
          description: { en: 'Regular adult entry', per: '', ps: '' },
          ageGroup: { en: '18+', per: '', ps: '' },
          duration: { en: 'Full day', per: '', ps: '' }
        }
      ],
      specialTours: [],
      packages: [],
      discounts: [],
      paymentMethods: [],
      importantPolicies: [],
      bookingNotes: []
    };

    const postResponse = await axios.post(`${BASE_URL}/visit-fees`, testData);
    console.log('✅ POST Status:', postResponse.status);
    console.log('Message:', postResponse.data.message);
    console.log('Data ID:', postResponse.data.data?._id);
    console.log('');

    // Test 3: GET again (should return the inserted data)
    console.log('3. Testing GET /visit-fees (After Insert)');
    const getResponse2 = await axios.get(`${BASE_URL}/visit-fees`);
    console.log('✅ GET Status:', getResponse2.status);
    console.log('Data Found:', getResponse2.data.data ? 'Yes' : 'No');
    if (getResponse2.data.data) {
      console.log('Adult Price:', getResponse2.data.data.summary?.adultPrice);
      console.log('Detailed Fees Count:', getResponse2.data.data.detailedFees?.length);
    }
    console.log('');

    // Test 4: DELETE (reset)
    console.log('4. Testing DELETE /visit-fees (Reset)');
    const deleteResponse = await axios.delete(`${BASE_URL}/visit-fees`);
    console.log('✅ DELETE Status:', deleteResponse.status);
    console.log('Message:', deleteResponse.data.message);
    console.log('Deleted Count:', deleteResponse.data.deletedCount);
    console.log('');

    // Test 5: GET after delete (should return null)
    console.log('5. Testing GET /visit-fees (After Delete)');
    const getResponse3 = await axios.get(`${BASE_URL}/visit-fees`);
    console.log('✅ GET Status:', getResponse3.status);
    console.log('Data Found:', getResponse3.data.data ? 'Yes (ERROR!)' : 'No (Correct)');
    console.log('');

    console.log('=================================');
    console.log('✅ All tests completed successfully!');
    console.log('=================================');

  } catch (error) {
    console.error('❌ Test failed:');
    console.error('Status:', error.response?.status);
    console.error('Message:', error.response?.data?.message);
    console.error('Error:', error.response?.data?.error);
    console.error('Full Error:', error.message);
  }
}

testVisitFeesEndpoints();


