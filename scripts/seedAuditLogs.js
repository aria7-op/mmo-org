import mongoose from 'mongoose';
import auditLogModel from '../models/auditLogModel.js';
import connectDB from '../config/database.js';

const seedAuditLogs = async () => {
    try {
        await connectDB();
        
        // Clear existing audit logs
        await auditLogModel.deleteMany({});
        
        // Create sample audit logs
        const sampleLogs = [
            {
                user: 'Admin User',
                userId: 'admin123',
                action: 'CREATE',
                resource: 'exhibition',
                resourceId: 'exh_001',
                resourceName: 'Ancient Afghanistan Exhibition',
                details: 'Created new exhibition with title "Ancient Afghanistan Exhibition"',
                ipAddress: '192.168.1.100',
                userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                status: 'success',
                changes: {
                    before: null,
                    after: {
                        title: 'Ancient Afghanistan Exhibition',
                        description: 'Explore the rich archaeological heritage...',
                        status: 'draft'
                    }
                },
                timestamp: new Date(Date.now() - 30 * 60 * 1000) // 30 minutes ago
            },
            {
                user: 'Admin User',
                userId: 'admin123',
                action: 'UPDATE',
                resource: 'user',
                resourceId: 'user_456',
                resourceName: 'Dr. Sarah Johnson',
                details: 'Updated user role from "user" to "moderator"',
                ipAddress: '192.168.1.100',
                userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                status: 'success',
                changes: {
                    before: { role: 'user' },
                    after: { role: 'moderator' }
                },
                timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
            },
            {
                user: 'Moderator User',
                userId: 'mod_789',
                action: 'DELETE',
                resource: 'article',
                resourceId: 'art_123',
                resourceName: 'Old Article Title',
                details: 'Deleted article due to inappropriate content',
                ipAddress: '192.168.1.101',
                userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
                status: 'success',
                changes: {
                    before: {
                        title: 'Old Article Title',
                        content: 'Article content...',
                        status: 'published'
                    },
                    after: null
                },
                timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000) // 4 hours ago
            },
            {
                user: 'Admin User',
                userId: 'admin123',
                action: 'LOGIN',
                resource: 'system',
                resourceId: 'auth_001',
                resourceName: 'User Authentication',
                details: 'Successful login from new IP address',
                ipAddress: '203.0.113.42',
                userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_7_1 like Mac OS X) AppleWebKit/605.1.15',
                status: 'success',
                changes: {
                    before: null,
                    after: { loginTime: new Date().toISOString() }
                },
                timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000) // 6 hours ago
            },
            {
                user: 'Guest User',
                userId: 'guest_001',
                action: 'FAILED_LOGIN',
                resource: 'system',
                resourceId: 'auth_002',
                resourceName: 'User Authentication',
                details: 'Failed login attempt with invalid credentials',
                ipAddress: '192.168.1.200',
                userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                status: 'failed',
                changes: {
                    before: null,
                    after: { attemptCount: 1, lastAttempt: new Date().toISOString() }
                },
                timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000) // 8 hours ago
            },
            {
                user: 'Admin User',
                userId: 'admin123',
                action: 'BULK_UPDATE',
                resource: 'gallery',
                resourceId: 'gallery_bulk',
                resourceName: 'Gallery Items',
                details: 'Bulk updated 15 gallery items with new metadata',
                ipAddress: '192.168.1.100',
                userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                status: 'success',
                changes: {
                    before: { count: 15, metadata: 'old' },
                    after: { count: 15, metadata: 'new' }
                },
                timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000) // 12 hours ago
            },
            {
                user: 'Admin User',
                userId: 'admin123',
                action: 'CREATE',
                resource: 'event',
                resourceId: 'evt_001',
                resourceName: 'Museum Night Event',
                details: 'Created new event "Museum Night Event"',
                ipAddress: '192.168.1.100',
                userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                status: 'success',
                changes: {
                    before: null,
                    after: {
                        title: 'Museum Night Event',
                        description: 'Special evening event...',
                        status: 'published'
                    }
                },
                timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000) // 1 hour ago
            },
            {
                user: 'Moderator User',
                userId: 'mod_789',
                action: 'UPDATE',
                resource: 'article',
                resourceId: 'art_456',
                resourceName: 'Cultural Heritage Article',
                details: 'Updated article content and metadata',
                ipAddress: '192.168.1.101',
                userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
                status: 'success',
                changes: {
                    before: { status: 'draft', lastModified: '2024-01-01' },
                    after: { status: 'published', lastModified: new Date().toISOString() }
                },
                timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000) // 3 hours ago
            }
        ];
        
        // Insert sample logs
        await auditLogModel.insertMany(sampleLogs);
        
        console.log('✅ Sample audit logs created successfully!');
        console.log(`📊 Created ${sampleLogs.length} audit log entries`);
        
        // Show some statistics
        const totalLogs = await auditLogModel.countDocuments();
        const actionStats = await auditLogModel.aggregate([
            { $group: { _id: '$action', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);
        
        console.log(`📈 Total audit logs in database: ${totalLogs}`);
        console.log('📊 Action statistics:');
        actionStats.forEach(stat => {
            console.log(`   ${stat._id}: ${stat.count}`);
        });
        
    } catch (error) {
        console.error('❌ Error seeding audit logs:', error);
    } finally {
        mongoose.connection.close();
    }
};

// Run the seeder
seedAuditLogs();