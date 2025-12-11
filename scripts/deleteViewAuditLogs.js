import mongoose from 'mongoose';
import dotenv from 'dotenv';
import auditLogModel from '../models/auditLogModel.js';
import connectDB from '../config/database.js';

dotenv.config();

const deleteViewAuditLogs = async () => {
    try {
        // Connect to database using the same connection as the app
        await connectDB();
        console.log('✅ Connected to database');

        // Count VIEW audit logs before deletion
        const viewLogsCount = await auditLogModel.countDocuments({ action: 'VIEW' });
        console.log(`📊 Found ${viewLogsCount} VIEW audit logs to delete`);

        if (viewLogsCount === 0) {
            console.log('✅ No VIEW audit logs found. Nothing to delete.');
            await mongoose.disconnect();
            return;
        }

        // Delete all VIEW audit logs
        const result = await auditLogModel.deleteMany({ action: 'VIEW' });
        
        console.log(`✅ Successfully deleted ${result.deletedCount} VIEW audit logs`);
        console.log(`📊 Remaining audit logs: ${await auditLogModel.countDocuments({})}`);

        // Disconnect from database
        await mongoose.disconnect();
        console.log('✅ Disconnected from database');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error deleting VIEW audit logs:', error);
        await mongoose.disconnect();
        process.exit(1);
    }
};

// Run the script
deleteViewAuditLogs();

