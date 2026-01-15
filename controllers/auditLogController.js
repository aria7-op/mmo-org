import auditLogModel from "../models/auditLogModel.js";

export const getAllAuditLogs = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 50,
            action,
            resource,
            status,
            userId,
            startDate,
            endDate,
            search
        } = req.query;

        // Build filter object
        const filter = {};
        
        if (action && action !== 'all') {
            filter.action = action;
        }
        
        if (resource && resource !== 'all') {
            filter.resource = resource;
        }
        
        if (status && status !== 'all') {
            filter.status = status;
        }
        
        if (userId && userId !== 'all') {
            filter.userId = userId;
        }
        
        if (startDate || endDate) {
            filter.timestamp = {};
            if (startDate) {
                filter.timestamp.$gte = new Date(startDate);
            }
            if (endDate) {
                filter.timestamp.$lte = new Date(endDate);
            }
        }
        
        if (search) {
            filter.$or = [
                { details: { $regex: search, $options: 'i' } },
                { resourceName: { $regex: search, $options: 'i' } },
                { user: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);
        
        const auditLogs = await auditLogModel
            .find(filter)
            .sort({ timestamp: -1 })
            .skip(skip)
            .limit(parseInt(limit))
            .lean();

        const total = await auditLogModel.countDocuments(filter);
        
        res.status(200).json({
            success: true,
            data: auditLogs,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            },
            message: 'Audit logs fetched successfully'
        });
    } catch (error) {
        console.error('Error fetching audit logs:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch audit logs from database',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
    }
};

export const getAuditLogById = async (req, res) => {
    try {
        const { id } = req.params;
        const auditLog = await auditLogModel.findById(id);
        
        if (!auditLog) {
            return res.status(404).json({
                success: false,
                message: 'Audit log not found'
            });
        }
        
        res.status(200).json({
            success: true,
            data: auditLog,
            message: 'Audit log fetched successfully'
        });
    } catch (error) {
        console.error('Error fetching audit log:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch audit log from database',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
    }
};

export const getAuditLogStats = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        
        const filter = {};
        if (startDate || endDate) {
            filter.timestamp = {};
            if (startDate) {
                filter.timestamp.$gte = new Date(startDate);
            }
            if (endDate) {
                filter.timestamp.$lte = new Date(endDate);
            }
        }

        const stats = await auditLogModel.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: null,
                    totalLogs: { $sum: 1 },
                    successCount: {
                        $sum: { $cond: [{ $eq: ['$status', 'success'] }, 1, 0] }
                    },
                    failedCount: {
                        $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] }
                    },
                    warningCount: {
                        $sum: { $cond: [{ $eq: ['$status', 'warning'] }, 1, 0] }
                    }
                }
            }
        ]);

        const actionStats = await auditLogModel.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: '$action',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        const resourceStats = await auditLogModel.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: '$resource',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        const userStats = await auditLogModel.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: '$user',
                    count: { $sum: 1 },
                    lastActivity: { $max: '$timestamp' }
                }
            },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);

        res.status(200).json({
            success: true,
            data: {
                overview: stats[0] || {
                    totalLogs: 0,
                    successCount: 0,
                    failedCount: 0,
                    warningCount: 0
                },
                actionStats,
                resourceStats,
                userStats
            },
            message: 'Audit log statistics fetched successfully'
        });
    } catch (error) {
        console.error('Error fetching audit log stats:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch audit log statistics',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
    }
};

export const createAuditLog = async (auditData) => {
    try {
        // Sanitize fields to avoid enum validation errors
        const allowedActions = ['CREATE','UPDATE','DELETE','LOGIN','LOGOUT','FAILED_LOGIN','BULK_UPDATE','EXPORT','IMPORT','VIEW','SEARCH','APPROVE','REJECT','ACCEPT'];
        const allowedResources = [
            'exhibition','event','article','gallery','user','system','audit','media','settings',
            'research','news','magazine','library','highlight','vision','team-member','opportunity',
            'ticket','contact','faq','newsletter','audio-tour','interactive-display','page-settings',
            'museum-hours','donation','visitor','dashboard','admin','session','about','directions','fees'
        ];

        const sanitized = { ...auditData };
        if (sanitized.action && !allowedActions.includes(sanitized.action)) {
            delete sanitized.action; // let schema allow undefined (not required)
        }
        if (sanitized.resource && !allowedResources.includes(sanitized.resource)) {
            sanitized.resource = 'system';
        }

        const auditLog = new auditLogModel(sanitized);
        await auditLog.save();
        return auditLog;
    } catch (error) {
        console.error('Error creating audit log:', error);
        throw error;
    }
};

export const deleteOldAuditLogs = async (req, res) => {
    try {
        const { days = 90 } = req.body;
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);
        
        const result = await auditLogModel.deleteMany({
            timestamp: { $lt: cutoffDate }
        });
        
        res.status(200).json({
            success: true,
            data: {
                deletedCount: result.deletedCount,
                cutoffDate: cutoffDate.toISOString()
            },
            message: `Deleted ${result.deletedCount} audit logs older than ${days} days`
        });
    } catch (error) {
        console.error('Error deleting old audit logs:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete old audit logs',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
    }
};

// Delete all VIEW audit logs
export const deleteViewAuditLogs = async (req, res) => {
    try {
        // Count VIEW audit logs before deletion
        const viewLogsCount = await auditLogModel.countDocuments({ action: 'VIEW' });
        
        if (viewLogsCount === 0) {
            return res.status(200).json({
                success: true,
                data: {
                    deletedCount: 0
                },
                message: 'No VIEW audit logs found. Nothing to delete.'
            });
        }

        // Delete all VIEW audit logs
        const result = await auditLogModel.deleteMany({ action: 'VIEW' });
        
        // Get remaining count
        const remainingCount = await auditLogModel.countDocuments({});
        
        res.status(200).json({
            success: true,
            data: {
                deletedCount: result.deletedCount,
                remainingCount: remainingCount
            },
            message: `Successfully deleted ${result.deletedCount} VIEW audit logs. ${remainingCount} audit logs remaining.`
        });
    } catch (error) {
        console.error('Error deleting VIEW audit logs:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete VIEW audit logs',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
    }
};