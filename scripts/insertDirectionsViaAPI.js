import fetch from 'node-fetch';
import https from 'https';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const API_BASE_URL = process.env.API_BASE_URL || 'https://31.97.70.79:2024';

// Sample directions data
const directionsData = {
  museumInfo: {
    name: "National Museum of Afghanistan",
    address: "Darul Aman Road, District 6, Kabul, Afghanistan",
    phone: "+93 20 123 4567",
    email: "info@nationalmuseum.af",
    website: "www.nationalmuseum.af",
    hours: "9:00 AM - 5:00 PM",
    days: "Tuesday - Sunday",
    closed: "Mondays and National Holidays",
    coordinates: {
      lat: 34.5553,
      lng: 69.2075
    }
  },
  transportationOptions: [
    {
      id: "car",
      type: "By Car",
      description: "Driving to the museum",
      details: [
        "Free parking available on-site",
        "Accessible from main roads",
        "GPS coordinates: 34.5553, 69.2075"
      ],
      time: "Varies by location",
      cost: "Free parking"
    },
    {
      id: "bus",
      type: "Public Transport",
      description: "Bus routes to the museum",
      details: [
        "Bus routes: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20",
        "Nearest bus stop: 200m walk from the museum",
        "Regular service during museum hours"
      ],
      time: "15-30 minutes",
      cost: "Standard bus fare"
    },
    {
      id: "taxi",
      type: "Taxi",
      description: "Taxi services to the museum",
      details: [
        "Taxi services available throughout Kabul",
        "Can be booked via phone or app",
        "Direct drop-off at museum entrance"
      ],
      time: "10-20 minutes",
      cost: "Varies by distance"
    }
  ],
  nearbyLandmarks: [
    {
      name: "Kabul University",
      distance: "500m",
      description: "Walking distance from the university campus",
      type: "Educational"
    },
    {
      name: "Darul Aman Palace",
      distance: "1km",
      description: "Historic palace building",
      type: "Historic"
    },
    {
      name: "Kabul International Airport",
      distance: "8km",
      description: "Main international airport",
      type: "Transportation"
    }
  ],
  directionsFromPopularLocations: [
    {
      location: "Kabul International Airport",
      directions: "Take Airport Road to Darul Aman Road. The museum is located on the right side of Darul Aman Road.",
      time: "15-20 minutes",
      distance: "8km"
    },
    {
      location: "Kabul City Center",
      directions: "Take Jalalabad Road to Darul Aman Road. Continue straight until you reach the museum.",
      time: "10-15 minutes",
      distance: "3km"
    },
    {
      location: "Kabul University",
      directions: "Short walk from the university campus. Head towards Darul Aman Road and the museum will be on your left.",
      time: "2-3 minutes",
      distance: "500m"
    },
    {
      location: "Chicken Street",
      directions: "Take Chicken Street to Jalalabad Road, then turn onto Darul Aman Road. The museum is on the right.",
      time: "8-12 minutes",
      distance: "2.5km"
    }
  ],
  heroImage: "/assets/images/Home/PH-004.JPG"
};

// Create an HTTPS agent that ignores SSL certificate issues
const httpsAgent = new https.Agent({
  rejectUnauthorized: false
});

const insertDirectionsViaAPI = async () => {
  try {
    console.log('Inserting directions data via API...');
    console.log('API Base URL:', API_BASE_URL);

    // First, check if directions data already exists
    console.log('Checking existing directions data...');
    const getResponse = await fetch(`${API_BASE_URL}/directions`, {
      agent: httpsAgent
    });
    
    if (getResponse.ok) {
      const existingData = await getResponse.json();
      if (existingData.success && existingData.data) {
        console.log('Directions data already exists. Updating...');
        
        // Update existing data
        const updateResponse = await fetch(`${API_BASE_URL}/directions`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(directionsData),
          agent: httpsAgent
        });

        if (updateResponse.ok) {
          const result = await updateResponse.json();
          console.log('✅ Directions data updated successfully:', result.message);
          console.log('Museum Info:', result.data.museumInfo.name);
          console.log('Address:', result.data.museumInfo.address);
          console.log('Coordinates:', result.data.museumInfo.coordinates);
        } else {
          const error = await updateResponse.json();
          console.error('❌ Failed to update directions data:', error.message);
        }
      } else {
        console.log('No existing directions data found. Creating new...');
        
        // Create new data
        const createResponse = await fetch(`${API_BASE_URL}/directions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(directionsData),
          agent: httpsAgent
        });

        if (createResponse.ok) {
          const result = await createResponse.json();
          console.log('✅ Directions data created successfully:', result.message);
          console.log('Museum Info:', result.data.museumInfo.name);
          console.log('Address:', result.data.museumInfo.address);
          console.log('Coordinates:', result.data.museumInfo.coordinates);
        } else {
          const error = await createResponse.json();
          console.error('❌ Failed to create directions data:', error.message);
        }
      }
    } else {
      console.error('❌ Failed to check existing directions data:', getResponse.statusText);
    }

  } catch (error) {
    console.error('❌ Error inserting directions data via API:', error.message);
  }
};

// Run the script
insertDirectionsViaAPI();