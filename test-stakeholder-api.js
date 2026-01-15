#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Test the stakeholder API endpoints
const testStakeholderAPIs = async () => {
    const baseUrl = process.env.BACKEND_URL || 'http://localhost:5000';
    
    console.log('🧪 Testing Stakeholder APIs...\n');
    
    try {
        // Test 1: Get all stakeholders
        console.log('1️⃣ Testing GET /api/stakeholders');
        const getResponse = await fetch(`${baseUrl}/api/stakeholders`);
        const getData = await getResponse.json();
        console.log('Status:', getResponse.status);
        console.log('Response:', JSON.stringify(getData, null, 2));
        console.log('✅ Get stakeholders test completed\n');
        
        // Test 2: Create a new stakeholder with image
        console.log('2️⃣ Testing POST /api/stakeholders (with image)');
        
        // Create a test image file (1x1 PNG)
        const testImageData = Buffer.from(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
            'base64'
        );
        
        const formData = new FormData();
        const stakeholderData = {
            name: { en: 'Test Stakeholder', per: 'ذیگر آزمایشی', ps: 'ازمایشی ذیگر' },
            description: { en: 'Test description', per: 'توضیحات آزمایشی', ps: 'ازمایشی توضیحات' },
            type: 'Partner',
            website: 'https://example.com',
            order: 1,
            status: 'Published'
        };
        
        formData.append('data', JSON.stringify(stakeholderData));
        formData.append('logo', new Blob([testImageData], { type: 'image/png' }), 'test-logo.png');
        
        const createResponse = await fetch(`${baseUrl}/api/stakeholders`, {
            method: 'POST',
            body: formData,
            headers: {
                // Note: In a real scenario, you'd include auth token
                // 'Authorization': 'Bearer YOUR_TOKEN_HERE'
            }
        });
        
        const createData = await createResponse.json();
        console.log('Status:', createResponse.status);
        console.log('Response:', JSON.stringify(createData, null, 2));
        
        if (createData.success && createData.data?._id) {
            const stakeholderId = createData.data._id;
            console.log('✅ Create stakeholder test completed\n');
            
            // Test 3: Get specific stakeholder
            console.log('3️⃣ Testing GET /api/stakeholders/:id');
            const getOneResponse = await fetch(`${baseUrl}/api/stakeholders/${stakeholderId}`);
            const getOneData = await getOneResponse.json();
            console.log('Status:', getOneResponse.status);
            console.log('Response:', JSON.stringify(getOneData, null, 2));
            console.log('✅ Get single stakeholder test completed\n');
            
            // Test 4: Update stakeholder
            console.log('4️⃣ Testing PUT /api/stakeholders/:id');
            const updateData = {
                ...stakeholderData,
                name: { en: 'Updated Test Stakeholder', per: 'ذیگر به‌روز شده', ps: 'په‌رته‌سو شوی ذیگر' },
                order: 2
            };
            
            const updateFormData = new FormData();
            updateFormData.append('data', JSON.stringify(updateData));
            
            const updateResponse = await fetch(`${baseUrl}/api/stakeholders/${stakeholderId}`, {
                method: 'PUT',
                body: updateFormData,
                headers: {
                    // 'Authorization': 'Bearer YOUR_TOKEN_HERE'
                }
            });
            
            const updateResult = await updateResponse.json();
            console.log('Status:', updateResponse.status);
            console.log('Response:', JSON.stringify(updateResult, null, 2));
            console.log('✅ Update stakeholder test completed\n');
            
            // Test 5: Delete stakeholder
            console.log('5️⃣ Testing DELETE /api/stakeholders/:id');
            const deleteResponse = await fetch(`${baseUrl}/api/stakeholders/${stakeholderId}`, {
                method: 'DELETE',
                headers: {
                    // 'Authorization': 'Bearer YOUR_TOKEN_HERE'
                }
            });
            
            const deleteResult = await deleteResponse.json();
            console.log('Status:', deleteResponse.status);
            console.log('Response:', JSON.stringify(deleteResult, null, 2));
            console.log('✅ Delete stakeholder test completed\n');
            
        } else {
            console.log('❌ Create stakeholder failed, skipping further tests');
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        console.error('Stack:', error.stack);
    }
    
    console.log('🏁 Stakeholder API testing completed!');
};

// Run the tests
testStakeholderAPIs().catch(console.error);
