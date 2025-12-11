import axios from 'axios';

const BASE_URL = 'https://museum.khwanzay.school';

const updateGalleryStatuses = async () => {
    try {
        console.log('Fetching all gallery items...');
        
        // First, get all gallery items
        const response = await axios.get(`${BASE_URL}/gallery`);
        
        // The response is encrypted, so we can't directly access the data
        // Instead, let's try to update all gallery items by their IDs
        // We'll use a different approach - update items one by one
        
        console.log('Response received (encrypted data)');
        console.log('Attempting to update gallery items...');
        
        // Since we can't see the actual data, let's try to update some common gallery item IDs
        // This is a workaround - in a real scenario, you'd need to decrypt the response first
        
        const commonIds = [
            // Add some common gallery item IDs here if you know them
            // For now, we'll just log that we need the actual IDs
        ];
        
        if (commonIds.length === 0) {
            console.log('❌ Cannot update gallery items without knowing their IDs');
            console.log('The API response is encrypted, so we cannot see the actual gallery items');
            console.log('Please provide the gallery item IDs or decrypt the response first');
            return;
        }
        
        // Update each item to have 'published' status
        let updatedCount = 0;
        for (const itemId of commonIds) {
            try {
                console.log(`Updating item: ${itemId}`);
                
                const updateResponse = await axios.patch(`${BASE_URL}/gallery/${itemId}/status`, {
                    status: 'published'
                });
                
                if (updateResponse.data.success) {
                    updatedCount++;
                    console.log(`✅ Updated item ${itemId}`);
                } else {
                    console.log(`❌ Failed to update item ${itemId}:`, updateResponse.data.message);
                }
            } catch (error) {
                console.log(`❌ Error updating item ${itemId}:`, error.response?.data?.message || error.message);
            }
        }
        
        console.log(`\n🎉 Successfully updated ${updatedCount} out of ${commonIds.length} gallery items`);
        
    } catch (error) {
        console.error('❌ Error updating gallery statuses:', error.response?.data?.message || error.message);
    }
};

// Run the update
updateGalleryStatuses();
