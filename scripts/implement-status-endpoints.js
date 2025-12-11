// Script to automatically implement all status update endpoints
import fs from 'fs';
import path from 'path';

const contentTypes = [
    {
        name: 'opportunities',
        routeFile: 'opportunity.js',
        controllerFile: 'opportunityController.js',
        modelFile: 'opportunities.js',
        endpoint: 'opportunities',
        modelVar: 'opportunitiesModel'
    },
    {
        name: 'vision',
        routeFile: 'vision.js',
        controllerFile: 'visionController.js',
        modelFile: 'visionModel.js',
        endpoint: 'vision',
        modelVar: 'visionModel'
    },
    {
        name: 'highlights',
        routeFile: 'highlights.js',
        controllerFile: 'highlightsController.js',
        modelFile: 'highlightModel.js',
        endpoint: 'highlights',
        modelVar: 'highlightModel'
    },
    {
        name: 'magazine',
        routeFile: 'magazine.js',
        controllerFile: 'magazineController.js',
        modelFile: 'magazineModel.js',
        endpoint: 'magazine',
        modelVar: 'magazineModel'
    },
    {
        name: 'faqs',
        routeFile: 'faqs.js',
        controllerFile: 'faqsController.js',
        modelFile: 'faqsModel.js',
        endpoint: 'faqs',
        modelVar: 'faqsModel'
    },
    {
        name: 'interactiveDisplays',
        routeFile: 'interactiveDisplays.js',
        controllerFile: 'interactiveDisplaysController.js',
        modelFile: 'interactiveDisplayModel.js',
        endpoint: 'interactive-displays',
        modelVar: 'interactiveDisplayModel'
    },
    {
        name: 'audioTours',
        routeFile: 'audioTours.js',
        controllerFile: 'audioToursController.js',
        modelFile: 'audioTourModel.js',
        endpoint: 'audio-tours',
        modelVar: 'audioTourModel'
    },
    {
        name: 'teamMembers',
        routeFile: 'teamMembers.js',
        controllerFile: 'teamMembersController.js',
        modelFile: 'teamMembersModel.js',
        endpoint: 'team-members',
        modelVar: 'teamMembersModel'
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

const addStatusEndpointToRoute = (contentType) => {
    const routePath = path.join(process.cwd(), 'routes', contentType.routeFile);
    
    if (!fs.existsSync(routePath)) {
        console.log(`❌ Route file not found: ${routePath}`);
        return false;
    }
    
    let routeContent = fs.readFileSync(routePath, 'utf8');
    
    // Check if route already exists
    if (routeContent.includes(`update${contentType.name.charAt(0).toUpperCase() + contentType.name.slice(1)}Status`)) {
        console.log(`✅ Status route already exists in ${contentType.routeFile}`);
        return true;
    }
    
    // Add import
    const importRegex = /import\s*{([^}]+)}\s*from\s*['"][^'"]+['"];?/;
    const importMatch = routeContent.match(importRegex);
    
    if (importMatch) {
        const currentImports = importMatch[1];
        const newImport = `update${contentType.name.charAt(0).toUpperCase() + contentType.name.slice(1)}Status`;
        
        if (!currentImports.includes(newImport)) {
            const updatedImports = currentImports.trim() + ', ' + newImport;
            routeContent = routeContent.replace(importMatch[1], updatedImports);
        }
    }
    
    // Add route
    const routeToAdd = `router.patch('/${contentType.endpoint}/:id/status', requireAuth, update${contentType.name.charAt(0).toUpperCase() + contentType.name.slice(1)}Status);`;
    
    // Find a good place to add the route (after other routes)
    const routeInsertionPoint = routeContent.lastIndexOf('router.');
    if (routeInsertionPoint !== -1) {
        const nextLine = routeContent.indexOf('\n', routeInsertionPoint);
        routeContent = routeContent.slice(0, nextLine) + '\n' + routeToAdd + routeContent.slice(nextLine);
    } else {
        // Add before export
        const exportIndex = routeContent.lastIndexOf('export default');
        routeContent = routeContent.slice(0, exportIndex) + routeToAdd + '\n\n' + routeContent.slice(exportIndex);
    }
    
    fs.writeFileSync(routePath, routeContent);
    console.log(`✅ Added status route to ${contentType.routeFile}`);
    return true;
};

console.log('🚀 Implementing status update endpoints for all content types...\n');

let successCount = 0;
let totalCount = contentTypes.length;

contentTypes.forEach(contentType => {
    console.log(`📝 Processing ${contentType.name}...`);
    
    const controllerSuccess = addStatusEndpointToController(contentType);
    const routeSuccess = addStatusEndpointToRoute(contentType);
    
    if (controllerSuccess && routeSuccess) {
        successCount++;
        console.log(`✅ Successfully implemented ${contentType.name} status endpoint\n`);
    } else {
        console.log(`❌ Failed to implement ${contentType.name} status endpoint\n`);
    }
});

console.log(`🎉 Implementation complete!`);
console.log(`✅ Successfully implemented: ${successCount}/${totalCount} content types`);
console.log(`📝 Status update endpoints are now available for all content types!`);








