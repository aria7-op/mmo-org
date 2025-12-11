import eventModel from '../models/eventModel.js';
import articlesModel from '../models/articlesModel.js';
import galleryModel from '../models/galleryModel.js';
import usersModel from '../models/usersModel.js';
import auditLogModel from '../models/auditLogModel.js';
import newsModel from '../models/newsModel.js';
import VisitorTracking from '../models/visitorTrackingModel.js';
import Program from '../models/programModel.js';
import FocusArea from '../models/focusAreaModel.js';
import Province from '../models/provinceModel.js';

export const getDashboardStats = async (req, res) => {
    try {
        // Get counts for all main entities
        const [
            totalPrograms,
            totalFocusAreas,
            totalProvinces,
            totalEvents,
            totalArticles,
            totalGalleryItems,
            totalUsers,
            totalAuditLogs,
            totalNews,
            visitorStats
        ] = await Promise.all([
            Program.countDocuments(),
            FocusArea.countDocuments(),
            Province.countDocuments(),
            eventModel.countDocuments(),
            articlesModel.countDocuments(),
            galleryModel.countDocuments(),
            usersModel.countDocuments(),
            auditLogModel.countDocuments(),
            newsModel.countDocuments(),
            VisitorTracking.getVisitorStats() // Web visitor tracking
        ]);

        // Get recent activity from audit logs - only CREATE, UPDATE, DELETE (no VIEW)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const recentActivity = await auditLogModel
            .find({
                timestamp: { $gte: thirtyDaysAgo },
                // Only CREATE, UPDATE, DELETE, and moderator actions
                action: { $in: ['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'APPROVE', 'REJECT', 'ACCEPT'] }
            })
            .sort({ timestamp: -1 })
            .limit(20) // Get last 20 for dashboard preview
            .select('user userId action resource resourceName details timestamp status resourceId metadata changes')
            .lean();

        // Get activity counts by type for the last 30 days (reuse thirtyDaysAgo)

        const activityStats = await auditLogModel.aggregate([
            {
                $match: {
                    timestamp: { $gte: thirtyDaysAgo }
                }
            },
            {
                $group: {
                    _id: '$action',
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { count: -1 }
            }
        ]);

        // Get resource distribution
        const resourceStats = await auditLogModel.aggregate([
            {
                $match: {
                    timestamp: { $gte: thirtyDaysAgo }
                }
            },
            {
                $group: {
                    _id: '$resource',
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { count: -1 }
            }
        ]);

        // Get daily activity for the last 7 days
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        
        const dailyActivity = await auditLogModel.aggregate([
            {
                $match: {
                    timestamp: { $gte: sevenDaysAgo }
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: '$timestamp' },
                        month: { $month: '$timestamp' },
                        day: { $dayOfMonth: '$timestamp' }
                    },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
            }
        ]);

        // Get user activity
        const userActivity = await auditLogModel.aggregate([
            {
                $match: {
                    timestamp: { $gte: thirtyDaysAgo }
                }
            },
            {
                $group: {
                    _id: '$user',
                    count: { $sum: 1 },
                    lastActivity: { $max: '$timestamp' }
                }
            },
            {
                $sort: { count: -1 }
            },
            {
                $limit: 5
            }
        ]);

        // Get system health metrics
        const systemHealth = {
            totalRequests: totalAuditLogs,
            successRate: 0,
            averageResponseTime: 0,
            errorRate: 0
        };

        // Calculate success rate
        const successCount = await auditLogModel.countDocuments({
            status: 'success',
            timestamp: { $gte: thirtyDaysAgo }
        });

        const failedCount = await auditLogModel.countDocuments({
            status: 'failed',
            timestamp: { $gte: thirtyDaysAgo }
        });

        const totalRequests = successCount + failedCount;
        if (totalRequests > 0) {
            systemHealth.successRate = Math.round((successCount / totalRequests) * 100);
            systemHealth.errorRate = Math.round((failedCount / totalRequests) * 100);
        }

        // Get recent programs, events, articles for quick preview
        const recentPrograms = await Program
            .find()
            .sort({ createdAt: -1 })
            .limit(3)
            .select('name description createdAt heroImage')
            .lean();

        const recentEvents = await eventModel
            .find()
            .sort({ createdAt: -1 })
            .limit(3)
            .select('title description eventDate createdAt')
            .lean();

        const recentArticles = await articlesModel
            .find()
            .sort({ createdAt: -1 })
            .limit(3)
            .select('title abstract publishDate createdAt')
            .lean();

        res.status(200).json({
            success: true,
            data: {
                overview: {
                    totalPrograms,
                    totalFocusAreas,
                    totalProvinces,
                    totalEvents,
                    totalArticles,
                    totalGalleryItems,
                    totalUsers,
                    totalAuditLogs,
                    totalNews,
                    uniqueVisitors: visitorStats?.totalVisitors || 0, // Web visitors (unique)
                    totalVisits: visitorStats?.totalVisits || 0 // Total web visits
                },
                recentActivity,
                activityStats,
                resourceStats,
                dailyActivity,
                userActivity,
                systemHealth,
                recentContent: {
                    programs: recentPrograms,
                    events: recentEvents,
                    articles: recentArticles
                }
            },
            message: 'Dashboard stats fetched successfully'
        });

    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch dashboard statistics',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
    }
};

export const getDashboardCharts = async (req, res) => {
    try {
        const { period = '30d' } = req.query;
        
        let startDate = new Date();
        switch (period) {
            case '7d':
                startDate.setDate(startDate.getDate() - 7);
                break;
            case '30d':
                startDate.setDate(startDate.getDate() - 30);
                break;
            case '90d':
                startDate.setDate(startDate.getDate() - 90);
                break;
            default:
                startDate.setDate(startDate.getDate() - 30);
        }

        // Get activity over time
        const activityOverTime = await auditLogModel.aggregate([
            {
                $match: {
                    timestamp: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: '$timestamp' },
                        month: { $month: '$timestamp' },
                        day: { $dayOfMonth: '$timestamp' }
                    },
                    count: { $sum: 1 },
                    successCount: {
                        $sum: { $cond: [{ $eq: ['$status', 'success'] }, 1, 0] }
                    },
                    failedCount: {
                        $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] }
                    }
                }
            },
            {
                $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
            }
        ]);

        // Get action distribution
        const actionDistribution = await auditLogModel.aggregate([
            {
                $match: {
                    timestamp: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: '$action',
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { count: -1 }
            }
        ]);

        // Get resource distribution
        const resourceDistribution = await auditLogModel.aggregate([
            {
                $match: {
                    timestamp: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: '$resource',
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { count: -1 }
            }
        ]);

        res.status(200).json({
            success: true,
            data: {
                activityOverTime,
                actionDistribution,
                resourceDistribution
            },
            message: 'Dashboard charts data fetched successfully'
        });

    } catch (error) {
        console.error('Error fetching dashboard charts:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch dashboard charts data',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
    }
};