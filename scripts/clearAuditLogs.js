import mongoose from 'mongoose';
import auditLogModel from '../models/auditLogModel.js';
import connectDB from '../config/database.js';

const clearAuditLogs = async () => {
    try {
        await connectDB();
        
        // Clear all existing audit logs
        const result = await auditLogModel.deleteMany({});
        
        console.log('✅ Audit logs cleared successfully!');
        console.log(`🗑️ Deleted ${result.deletedCount} audit log entries`);
        
    } catch (error) {
        console.error('❌ Error clearing audit logs:', error);
    } finally {
        mongoose.connection.close();
    }
};

// Run the script
clearAuditLogs();