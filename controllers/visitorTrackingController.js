import VisitorTracking from '../models/visitorTrackingModel.js';

// Track a visitor visit
export const trackVisitor = async (req, res) => {
  try {
    console.log('=== VISITOR TRACKING REQUEST ===');
    console.log('Request body:', req.body);
    console.log('User Agent:', req.get('User-Agent'));
    
    const userAgent = req.get('User-Agent') || '';
    const { viewerId } = req.body || {};
    
    console.log('Extracted viewerId:', viewerId);
    
    if (!viewerId) {
      return res.status(400).json({
        success: false,
        message: 'Viewer ID is required'
      });
    }
    
    const visitor = await VisitorTracking.trackVisit(userAgent, viewerId);
    console.log('Visitor tracking result:', visitor);
    
    res.status(200).json({
      success: true,
      message: 'Visitor tracked successfully',
      data: {
        visitCount: visitor.visitCount,
        isNewVisitor: visitor.visitCount === 1,
        viewerId: visitor.viewerId
      }
    });
  } catch (error) {
    console.error('Error tracking visitor:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to track visitor',
      error: error.message
    });
  }
};

// Get visitor statistics
export const getVisitorStats = async (req, res) => {
  try {
    const stats = await VisitorTracking.getVisitorStats();
    
    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error getting visitor stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get visitor statistics',
      error: error.message
    });
  }
};

// Get all visitors with pagination
export const getAllVisitors = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    
    const visitors = await VisitorTracking.find({ isActive: true })
      .sort({ lastVisit: -1 })
      .skip(skip)
      .limit(limit)
      .select('-__v');
    
    const totalVisitors = await VisitorTracking.countDocuments({ isActive: true });
    
    res.status(200).json({
      success: true,
      data: {
        visitors,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalVisitors / limit),
          totalVisitors,
          hasNext: page < Math.ceil(totalVisitors / limit),
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Error getting all visitors:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get visitors',
      error: error.message
    });
  }
};

// Get visitor by IP
export const getVisitorByIp = async (req, res) => {
  try {
    const { ip } = req.params;
    const visitor = await VisitorTracking.findOne({ 
      ipAddress: ip, 
      isActive: true 
    });
    
    if (!visitor) {
      return res.status(404).json({
        success: false,
        message: 'Visitor not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: visitor
    });
  } catch (error) {
    console.error('Error getting visitor by IP:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get visitor',
      error: error.message
    });
  }
};

// Delete visitor (soft delete)
export const deleteVisitor = async (req, res) => {
  try {
    const { id } = req.params;
    const visitor = await VisitorTracking.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );
    
    if (!visitor) {
      return res.status(404).json({
        success: false,
        message: 'Visitor not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Visitor deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting visitor:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete visitor',
      error: error.message
    });
  }
};

// Get visitor analytics for dashboard
export const getVisitorAnalytics = async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    
    let dateFilter = {};
    const now = new Date();
    
    switch (period) {
      case '7d':
        dateFilter = { lastVisit: { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) } };
        break;
      case '30d':
        dateFilter = { lastVisit: { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) } };
        break;
      case '90d':
        dateFilter = { lastVisit: { $gte: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000) } };
        break;
      default:
        dateFilter = {};
    }
    
    const visitors = await VisitorTracking.find({ 
      isActive: true, 
      ...dateFilter 
    });
    
    const totalVisitors = visitors.length;
    const totalVisits = visitors.reduce((sum, visitor) => sum + visitor.visitCount, 0);
    
    // Group by date for chart data
    const visitsByDate = {};
    visitors.forEach(visitor => {
      const date = visitor.lastVisit.toISOString().split('T')[0];
      visitsByDate[date] = (visitsByDate[date] || 0) + 1;
    });
    
    const chartData = Object.entries(visitsByDate)
      .sort(([a], [b]) => new Date(a) - new Date(b))
      .map(([date, count]) => ({ date, visitors: count }));
    
    res.status(200).json({
      success: true,
      data: {
        totalVisitors,
        totalVisits,
        chartData,
        period
      }
    });
  } catch (error) {
    console.error('Error getting visitor analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get visitor analytics',
      error: error.message
    });
  }
};