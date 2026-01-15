import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import https from 'https';
import querystring from 'querystring';
import usersModel from '../models/usersModel.js';

// Admin login
export const adminLogin = async (req, res) => {
  try {
    const { 
      username, 
      password, 
      securityContext, 
      captchaAnswer, 
      captchaSessionId,
      recaptchaToken
    } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required'
      });
    }

    // Get client IP
    const clientIP = req.ip || req.connection.remoteAddress || req.socket.remoteAddress || 
                    (req.connection.socket ? req.connection.socket.remoteAddress : null) ||
                    req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
                    req.headers['x-real-ip'] ||
                    'unknown';

    // Log security context for monitoring
    console.log('Login attempt:', {
      username,
      ip: clientIP,
      userAgent: req.headers['user-agent'],
      securityContext: securityContext ? {
        browserId: securityContext.browserId,
        hasChanged: securityContext.hasChanged,
        riskScore: securityContext.riskScore
      } : null,
      timestamp: new Date().toISOString()
    });

    // Basic security checks
    if (securityContext) {
      // Check if browser fingerprint has changed significantly
      if (securityContext.hasChanged) {
        console.log('Suspicious activity detected: Browser fingerprint changed');
        // Could implement additional verification here
      }
      
      // Check risk score
      if (securityContext.riskScore > 80) {
        console.log('High risk login attempt detected');
        // Could implement additional security measures
      }
    }

    // SECURITY: Sanitize username input to prevent NoSQL injection
    // Ensure username is a string, not an object with MongoDB operators
    const sanitizedUsername = typeof username === 'string' ? username.trim() : String(username).trim();
    
    if (!sanitizedUsername || sanitizedUsername.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Username is required'
      });
    }

    // Find user by username or email (removed role checking)
    // SECURITY: Use parameterized query - Mongoose handles this, but we ensure input is a string
    const admin = await usersModel.findOne({
      $or: [
        { username: sanitizedUsername },
        { email: sanitizedUsername }
      ]
    });

    if (!admin) {
      // Log failed attempt
      console.log('Failed login attempt - user not found:', { username, ip: clientIP });
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      // Log failed attempt
      console.log('Failed login attempt - invalid password:', { username, ip: clientIP });
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate JWT token with shorter expiration for better security
    const token = jwt.sign(
      { 
        userId: admin._id, 
        username: admin.username,
        role: admin.role,
        loginTime: new Date().toISOString()
      },
      process.env.JWT_SECRET || (() => {
        console.error('❌ JWT_SECRET is not set in environment variables.');
        throw new Error('JWT_SECRET must be configured');
      })(),
      { expiresIn: '1h' } // Reduced from 24h to 1h for better security
    );

    // Log successful login
    console.log('Successful login:', {
      username: admin.username,
      role: admin.role,
      ip: clientIP,
      userAgent: req.headers['user-agent'],
      timestamp: new Date().toISOString()
    });

    // Return user data without password
    const userData = {
      id: admin._id,
      username: admin.username,
      name: `${admin.firstName} ${admin.lastName}`,
      role: admin.role,
      email: admin.email,
      image: admin.image
    };

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: userData,
      securityInfo: {
        browserId: securityContext?.browserId,
        riskScore: securityContext?.riskScore,
        loginTime: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
};

// Get admin dashboard stats
export const getAdminStats = async (req, res) => {
  try {
    // Import models dynamically to avoid circular dependencies
    const exhibitionModel = (await import('../models/exhibitionModel.js')).default;
    const eventModel = (await import('../models/eventModel.js')).default;
    const articlesModel = (await import('../models/articlesModel.js')).default;
    const galleryModel = (await import('../models/galleryModel.js')).default;
    const newsModel = (await import('../models/newsModel.js')).default;
    const auditLogModel = (await import('../models/auditLogModel.js')).default;

    // Get counts for each collection
    const [
      exhibitionsCount,
      eventsCount,
      articlesCount,
      galleryCount,
      newsCount,
      usersCount
    ] = await Promise.all([
      exhibitionModel.countDocuments(),
      eventModel.countDocuments(),
      articlesModel.countDocuments(),
      galleryModel.countDocuments(),
      newsModel.countDocuments(),
      usersModel.countDocuments()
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

    res.status(200).json({
      success: true,
      data: {
        totalExhibitions: exhibitionsCount,
        totalEvents: eventsCount,
        totalArticles: articlesCount,
        totalGalleryItems: galleryCount,
        totalNews: newsCount,
        totalUsers: usersCount,
        totalVisitors: 1250, // This would need a separate visitor tracking system
        recentActivity: recentActivity // Include recent activity from audit logs
      }
    });

  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch admin stats',
      error: error.message
    });
  }
};

// Get recent activity with pagination
export const getRecentActivity = async (req, res) => {
  try {
    // Import audit log model
    const auditLogModel = (await import('../models/auditLogModel.js')).default;

    // Get pagination parameters
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Optional filters
    const action = req.query.action; // Filter by action type
    const resource = req.query.resource; // Filter by resource type
    const status = req.query.status; // Filter by status
    const startDate = req.query.startDate; // Filter by start date
    const endDate = req.query.endDate; // Filter by end date

    // Build filter - only CREATE, UPDATE, DELETE (no VIEW)
    const filter = {
      action: { $in: ['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'APPROVE', 'REJECT', 'ACCEPT'] }
    };

    // Add optional filters
    if (action && action !== 'all') {
      filter.action = action;
    }
    
    if (resource && resource !== 'all') {
      filter.resource = resource;
    }
    
    if (status && status !== 'all') {
      filter.status = status;
    }

    // Date range filter
    if (startDate || endDate) {
      filter.timestamp = {};
      if (startDate) {
        filter.timestamp.$gte = new Date(startDate);
      }
      if (endDate) {
        filter.timestamp.$lte = new Date(endDate);
      }
    } else {
      // Default to last 30 days if no date range specified
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      filter.timestamp = { $gte: thirtyDaysAgo };
    }

    // Get total count for pagination
    const total = await auditLogModel.countDocuments(filter);

    // Get paginated recent activities
    const recentActivity = await auditLogModel
      .find(filter)
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limit)
      .select('user userId action resource resourceName details timestamp status resourceId metadata changes')
      .lean();

    res.status(200).json({
      success: true,
      data: recentActivity,
      pagination: {
        page: page,
        limit: limit,
        total: total,
        pages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Get recent activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recent activity',
      error: error.message
    });
  }
};

// Verify reCAPTCHA token
export const verifyRecaptcha = async (req, res) => {
  try {
    console.log('🔍 verifyRecaptcha - req.body:', JSON.stringify(req.body));
    console.log('🔍 verifyRecaptcha - req.body type:', typeof req.body);
    console.log('🔍 verifyRecaptcha - req.headers:', JSON.stringify(req.headers));
    
    const { token } = req.body;
    
    if (!token) {
      console.error('❌ Token not found in request body');
      return res.status(400).json({
        success: false,
        message: 'reCAPTCHA token is required'
      });
    }
    
    console.log('✅ Token found, length:', token?.length);

    // Verify with Google reCAPTCHA API
    const secretKey = process.env.RECAPTCHA_SECRET_KEY;
    
    if (!secretKey) {
      console.error('reCAPTCHA secret key not configured');
      return res.status(500).json({
        success: false,
        message: 'reCAPTCHA secret key not configured'
      });
    }

    // Use built-in https module for better compatibility
    
    const postData = querystring.stringify({
      secret: secretKey,
      response: token
    });

    const options = {
      hostname: 'www.google.com',
      port: 443,
      path: '/recaptcha/api/siteverify',
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const request = https.request(options, (response) => {
      let data = '';
      
      response.on('data', (chunk) => {
        data += chunk;
      });
      
      response.on('end', () => {
        try {
          const result = JSON.parse(data);
          
          if (result.success) {
            res.status(200).json({
              success: true,
              message: 'reCAPTCHA verification successful',
              score: result.score || 1.0,
              action: result.action || 'login'
            });
          } else {
            console.error('reCAPTCHA verification failed:', result['error-codes']);
            res.status(400).json({
              success: false,
              message: 'reCAPTCHA verification failed',
              errors: result['error-codes'] || []
            });
          }
        } catch (parseError) {
          console.error('Error parsing reCAPTCHA response:', parseError);
          res.status(500).json({
            success: false,
            message: 'reCAPTCHA verification failed - invalid response'
          });
        }
      });
    });

    request.on('error', (error) => {
      console.error('reCAPTCHA request error:', error);
      res.status(500).json({
        success: false,
        message: 'reCAPTCHA verification failed - network error',
        error: error.message
      });
    });

    request.write(postData);
    request.end();

  } catch (error) {
    console.error('reCAPTCHA verification error:', error);
    res.status(500).json({
      success: false,
      message: 'reCAPTCHA verification failed',
      error: error.message
    });
  }
};

// Verify admin token
export const verifyAdminToken = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'museum-admin-secret-key');
    
    // Find user to ensure they still exist and have admin role
    const user = await usersModel.findById(decoded.userId).select('username role firstName lastName email image');
    
    if (!user || !['admin', 'super_admin', 'Admin', 'Super Admin'].includes(user.role)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token or insufficient permissions'
      });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        name: `${user.firstName} ${user.lastName}`,
        role: user.role,
        email: user.email,
        image: user.image
      }
    });

  } catch (error) {
    console.error('Verify admin token error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid token',
      error: error.message
    });
  }
};

// Get current user (me endpoint)
export const getCurrentUser = async (req, res) => {
  try {
    // User should be set by requireAuth middleware
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated'
      });
    }

    // Get fresh user data from database
    const user = await usersModel.findById(req.user.id).select('username role firstName lastName email image createdAt');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        name: `${user.firstName?.en || user.firstName} ${user.lastName?.en || user.lastName}`,
        role: user.role,
        email: user.email,
        image: user.image,
        createdAt: user.createdAt
      }
    });

  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user information',
      error: error.message
    });
  }
};