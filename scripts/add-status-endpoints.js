// Script to add status update endpoints for all content types
import fs from 'fs';
import path from 'path';

const contentTypes = [
    {
        name: 'opportunities',
        routeFile: 'opportunity.js',
        controllerFile: 'opportunityController.js',
        modelFile: 'opportunities.js',
        endpoint: 'opportunities'
    },
    {
        name: 'vision',
        routeFile: 'vision.js',
        controllerFile: 'visionController.js',
        modelFile: 'visionModel.js',
        endpoint: 'vision'
    },
    {
        name: 'highlights',
        routeFile: 'highlights.js',
        controllerFile: 'highlightsController.js',
        modelFile: 'highlightModel.js',
        endpoint: 'highlights'
    },
    {
        name: 'magazine',
        routeFile: 'magazine.js',
        controllerFile: 'magazineController.js',
        modelFile: 'magazineModel.js',
        endpoint: 'magazine'
    },
    {
        name: 'faqs',
        routeFile: 'faqs.js',
        controllerFile: 'faqsController.js',
        modelFile: 'faqsModel.js',
        endpoint: 'faqs'
    },
    {
        name: 'interactiveDisplays',
        routeFile: 'interactiveDisplays.js',
        controllerFile: 'interactiveDisplaysController.js',
        modelFile: 'interactiveDisplayModel.js',
        endpoint: 'interactive-displays'
    },
    {
        name: 'audioTours',
        routeFile: 'audioTours.js',
        controllerFile: 'audioToursController.js',
        modelFile: 'audioTourModel.js',
        endpoint: 'audio-tours'
    },
    {
        name: 'teamMembers',
        routeFile: 'teamMembers.js',
        controllerFile: 'teamMembersController.js',
        modelFile: 'teamMembersModel.js',
        endpoint: 'team-members'
    }
];

const generateStatusUpdateFunction = (contentType) => {
    return `// Simple status update function that bypasses validation
export const update${contentType.charAt(0).toUpperCase() + contentType.slice(1)}Status = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        console.log('🔄 update${contentType.charAt(0).toUpperCase() + contentType.slice(1)}Status called with:', { id, status });
        
        // Update only the status field
        const updateData = await ${contentType}Model.findByIdAndUpdate(
            id, 
            { status: status }, 
            { new: true }
        );
        
        console.log('📊 Database update result:', updateData ? 'SUCCESS' : 'NOT FOUND');
        console.log('📊 Updated item status:', updateData?.status);
        
        if (!updateData) {
            return res.status(404).json({
                success: false,
                message: '${contentType.charAt(0).toUpperCase() + contentType.slice(1)} item not found'
            });
        }
        
        res.status(200).json({
            success: true,
            data: updateData,
            message: '${contentType.charAt(0).toUpperCase() + contentType.slice(1)} item status updated successfully'
        });
        
    } catch (error) {
        console.error('Error updating ${contentType} status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update ${contentType} status',
            error: error.message
        });
    }
};`;
};

const generateRouteUpdate = (contentType, endpoint) => {
    return `router.patch('/${endpoint}/:id/status', requireAuth, update${contentType.charAt(0).toUpperCase() + contentType.slice(1)}Status);`;
};

console.log('🚀 Generating status update endpoints for all content types...');

contentTypes.forEach(contentType => {
    console.log(`\n📝 Processing ${contentType.name}...`);
    
    // Generate controller function
    const controllerFunction = generateStatusUpdateFunction(contentType.name);
    console.log(`✅ Generated controller function for ${contentType.name}`);
    
    // Generate route update
    const routeUpdate = generateRouteUpdate(contentType.name, contentType.endpoint);
    console.log(`✅ Generated route update for ${contentType.name}`);
    
    console.log(`\n📋 Controller function to add to ${contentType.controllerFile}:`);
    console.log(controllerFunction);
    
    console.log(`\n📋 Route to add to ${contentType.routeFile}:`);
    console.log(routeUpdate);
    
    console.log(`\n📋 Import to add to ${contentType.routeFile}:`);
    console.log(`update${contentType.name.charAt(0).toUpperCase() + contentType.name.slice(1)}Status`);
    
    console.log('\n' + '='.repeat(80));
});

console.log('\n🎉 All status update endpoints generated!');
console.log('📝 Copy the generated code to the respective files.');








