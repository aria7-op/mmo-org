import fetch from 'node-fetch';

const createAdminUser = async () => {
  try {
    const baseUrl = 'https://31.97.70.79:2024';
    
    // First, let's check if there's a create user endpoint
    // If not, we'll need to create one or use a different approach
    
    console.log('Creating admin user via API...');
    
    // Try to create user via a potential user creation endpoint
    const userData = {
      firstName: 'Admin',
      lastName: 'User',
      username: 'admin',
      email: 'admin@museum.af',
      password: 'admin123',
      role: 'admin',
      gender: 'Male'
    };

    // Check if there's a user creation endpoint
    const response = await fetch(`${baseUrl}/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData)
    });

    if (response.ok) {
      const result = await response.json();
      console.log('Admin user created successfully via API!');
      console.log('Response:', result);
    } else {
      console.log('User creation endpoint not available or failed');
      console.log('Status:', response.status);
      console.log('Response:', await response.text());
      
      // Alternative: Try to create via admin endpoint if it exists
      console.log('\nTrying alternative approach...');
      
      const adminResponse = await fetch(`${baseUrl}/admin/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData)
      });

      if (adminResponse.ok) {
        const result = await adminResponse.json();
        console.log('Admin user created successfully via admin API!');
        console.log('Response:', result);
      } else {
        console.log('Admin user creation failed');
        console.log('Status:', adminResponse.status);
        console.log('Response:', await adminResponse.text());
      }
    }

  } catch (error) {
    console.error('Error creating admin user via API:', error);
  }
};

createAdminUser();