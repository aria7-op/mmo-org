#!/bin/bash

# Create admin user via curl API calls
# Run this on your production server

BASE_URL="https://31.97.70.79:2024"

echo "Creating admin user via API..."

# First, try to create user via /users endpoint
echo "Trying /users endpoint..."
curl -k -X POST "$BASE_URL/users" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Admin",
    "lastName": "User", 
    "username": "admin",
    "email": "admin@museum.af",
    "password": "admin123",
    "role": "admin",
    "gender": "Male"
  }' \
  -v

echo -e "\n\nTrying /admin/users endpoint..."
curl -k -X POST "$BASE_URL/admin/users" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Admin",
    "lastName": "User",
    "username": "admin", 
    "email": "admin@museum.af",
    "password": "admin123",
    "role": "admin",
    "gender": "Male"
  }' \
  -v

echo -e "\n\nTrying /admin/create-user endpoint..."
curl -k -X POST "$BASE_URL/admin/create-user" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Admin",
    "lastName": "User",
    "username": "admin",
    "email": "admin@museum.af", 
    "password": "admin123",
    "role": "admin",
    "gender": "Male"
  }' \
  -v

echo -e "\n\nDone! Check the responses above to see which endpoint worked."