import jwt from 'jsonwebtoken';
import usersModel from '../models/usersModel.js';

// Track user activity to extend session
export const trackActivity = async (req, res) => {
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

    // Generate new token with extended expiration
    const newToken = jwt.sign(
      { 
        userId: user._id, 
        username: user.username,
        role: user.role,
        loginTime: decoded.loginTime || new Date().toISOString(),
        lastActivity: new Date().toISOString()
      },
      process.env.JWT_SECRET || 'museum-admin-secret-key',
      { expiresIn: '1h' }
    );

    res.status(200).json({
      success: true,
      message: 'Activity tracked successfully',
      token: newToken,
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
    console.error('Track activity error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid token',
      error: error.message
    });
  }
};

// Get session status
export const getSessionStatus = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'museum-admin-secret-key');
    
    // Find user to ensure they still exist
    const user = await usersModel.findById(decoded.userId).select('username role firstName lastName email image');
    
    if (!user || !['admin', 'super_admin', 'Admin', 'Super Admin'].includes(user.role)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token or insufficient permissions'
      });
    }

    // Calculate time remaining
    const now = Math.floor(Date.now() / 1000);
    const expiresAt = decoded.exp;
    const timeRemaining = Math.max(0, expiresAt - now);

    res.status(200).json({
      success: true,
      session: {
        isActive: true,
        timeRemaining,
        timeRemainingMinutes: Math.ceil(timeRemaining / 60),
        loginTime: decoded.loginTime,
        lastActivity: decoded.lastActivity,
        expiresAt: new Date(expiresAt * 1000).toISOString()
      },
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
    console.error('Get session status error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid token',
      error: error.message
    });
  }
};



