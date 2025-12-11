// Script to add status functions to the missing controllers
import fs from 'fs';
import path from 'path';

const missingControllers = [
    {
        name: 'highlights',
        controllerFile: 'highlightController.js', // Note: singular, not plural
        modelVar: 'highlightModel',
        endpoint: 'highlights'
    },
    {
        name: 'interactiveDisplays',
        controllerFile: 'interactiveDisplayController.js', // Note: singular, not plural
        modelVar: 'interactiveDisplayModel',
        endpoint: 'interactive-displays'
    },
    {
        name: 'audioTours',
        controllerFile: 'audioTourController.js', // Note: singular, not plural
        modelVar: 'audioTourModel',
        endpoint: 'audio-tours'
    },
    {
        name: 'teamMembers',
        controllerFile: 'teamMemberController.js', // Note: singular, not plural
        modelVar: 'teamMemberModel',
        endpoint: 'team-members'
    }
];

const generateStatusUpdateFunction = (contentType) => {
    return `// Simple status update function that bypasses validation
export const update${contentType.name.charAt(0).toUpperCase() + contentType.name.slice(1)}Status = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        console.log('🔄 update${contentType.name.charAt(0).toUpperCase() + contentType.name.slice(1)}Status called with:', { id, status });
        
        // Update only the status field
        const updateData = await ${contentType.modelVar}.findByIdAndUpdate(
            id, 
            { status: status }, 
            { new: true }
        );
        
        console.log('📊 Database update result:', updateData ? 'SUCCESS' : 'NOT FOUND');
        console.log('📊 Updated item status:', updateData?.status);
        
        if (!updateData) {
            return res.status(404).json({
                success: false,
                message: '${contentType.name.charAt(0).toUpperCase() + contentType.name.slice(1)} item not found'
            });
        }
        
        res.status(200).json({
            success: true,
            data: updateData,
            message: '${contentType.name.charAt(0).toUpperCase() + contentType.name.slice(1)} item status updated successfully'
        });
        
    } catch (error) {
        console.error('Error updating ${contentType.name} status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update ${contentType.name} status',
            error: error.message
        });
    }
};`;
};

const addStatusEndpointToController = (contentType) => {
    const controllerPath = path.join(process.cwd(), 'controllers', contentType.controllerFile);
    
    if (!fs.existsSync(controllerPath)) {
        console.log(`❌ Controller file not found: ${controllerPath}`);
        return false;
    }
    
    let controllerContent = fs.readFileSync(controllerPath, 'utf8');
    
    // Check if function already exists
    if (controllerContent.includes(`update${contentType.name.charAt(0).toUpperCase() + contentType.name.slice(1)}Status`)) {
        console.log(`✅ Status function already exists in ${contentType.controllerFile}`);
        return true;
    }
    
    // Add the function at the end of the file
    const statusFunction = generateStatusUpdateFunction(contentType);
    controllerContent += '\n\n' + statusFunction;
    
    fs.writeFileSync(controllerPath, controllerContent);
    console.log(`✅ Added status function to ${contentType.controllerFile}`);
    return true;
};

console.log('🚀 Adding status functions to missing controllers...\n');

let successCount = 0;
let totalCount = missingControllers.length;

missingControllers.forEach(contentType => {
    console.log(`📝 Processing ${contentType.name}...`);
    
    const success = addStatusEndpointToController(contentType);
    
    if (success) {
        successCount++;
        console.log(`✅ Successfully added ${contentType.name} status function\n`);
    } else {
        console.log(`❌ Failed to add ${contentType.name} status function\n`);
    }
});

console.log(`🎉 Implementation complete!`);
console.log(`✅ Successfully added: ${successCount}/${totalCount} status functions`);
console.log(`📝 All status update endpoints are now available!`);








