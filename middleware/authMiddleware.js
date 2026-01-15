import jwt from 'jsonwebtoken';
import usersModel from '../models/usersModel.js';

// Authentication middleware to set req.user
export const authenticateToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.split(' ')[1];

        if (!token) {
            // No token provided, continue without user info
            return next();
        }

        // SECURITY: Require JWT_SECRET to be set - no default fallback
        if (!process.env.JWT_SECRET) {
            console.error('❌ JWT_SECRET is not set in environment variables. Authentication will fail.');
            // For optional auth, just log and continue without user (don't return error)
            console.log('Invalid JWT token: JWT_SECRET not configured');
            return next();
        }
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Find user in database to get current information
        const user = await usersModel.findById(decoded.userId).select('username firstName lastName email role image');
        
        if (user) {
            req.user = {
                _id: user._id,
                id: user._id,
                username: user.username,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                name: `${user.firstName} ${user.lastName}`,
                role: user.role,
                image: user.image
            };
        }

        next();
    } catch (error) {
        // Token is invalid, continue without user info
        console.log('Invalid JWT token in auth middleware:', error.message);
        next();
    }
};

// Optional authentication middleware (doesn't fail if no token)
export const optionalAuth = authenticateToken;

// Required authentication middleware (fails if no valid token)
export const requireAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Access token required',
                error: 'Authentication required'
            });
        }

        // SECURITY: Require JWT_SECRET to be set - no default fallback
        if (!process.env.JWT_SECRET) {
            console.error('❌ JWT_SECRET is not set in environment variables. Authentication will fail.');
            console.error('Auth error context', { path: req.originalUrl, method: req.method, hasAuthHeader: !!req.headers.authorization });
            return res.status(500).json({
                success: false,
                message: 'Server configuration error'
            });
        }
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        const user = await usersModel.findById(decoded.userId).select('username firstName lastName email role image');
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid token - user not found'
            });
        }

        req.user = {
            _id: user._id,
            id: user._id,
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            name: `${user.firstName} ${user.lastName}`,
            role: user.role,
            image: user.image
        };

        next();
    } catch (error) {
        // SECURITY: Don't expose error details in production
        const isDevelopment = process.env.NODE_ENV === 'development';
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token',
            ...(isDevelopment && { error: error.message })
        });
    }
};