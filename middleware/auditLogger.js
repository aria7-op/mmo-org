import { createAuditLog } from '../controllers/auditLogController.js';
import jwt from 'jsonwebtoken';

// Helper function to get client IP address
const getClientIP = (req) => {
    // Priority order: x-forwarded-for (from proxy), x-real-ip, then direct connection
    // x-forwarded-for can contain multiple IPs, take the first one (original client)
    const forwardedFor = req.headers['x-forwarded-for'];
    if (forwardedFor) {
        const ips = forwardedFor.split(',').map(ip => ip.trim());
        // Return the first IP (original client), not the last one
        return ips[0] || '127.0.0.1';
    }
    
    // Check x-real-ip header (common in nginx)
    const realIp = req.headers['x-real-ip'];
    if (realIp) {
        return realIp.trim();
    }
    
    // Use Express req.ip if available (requires trust proxy to be set)
    if (req.ip && req.ip !== '::1' && req.ip !== '127.0.0.1' && req.ip !== '::ffff:127.0.0.1') {
        return req.ip;
    }
    
    // Fallback to connection remote address
    const remoteAddress = req.connection?.remoteAddress || 
                         req.socket?.remoteAddress ||
                         (req.connection?.socket ? req.connection.socket.remoteAddress : null);
    
    if (remoteAddress && remoteAddress !== '::1' && remoteAddress !== '127.0.0.1' && remoteAddress !== '::ffff:127.0.0.1') {
        // Remove IPv6 prefix if present
        return remoteAddress.replace(/^::ffff:/, '');
    }
    
    // Last resort fallback
    return '127.0.0.1';
};

// Helper function to determine action from HTTP method and route
const getActionFromRequest = (method, route, body = null) => {
    // Check for moderator actions first (approve, reject, accept, status updates)
    if (route.includes('/approve') || route.includes('/reject') || route.includes('/accept')) {
        if (route.includes('/approve')) return 'APPROVE';
        if (route.includes('/reject')) return 'REJECT';
        if (route.includes('/accept')) return 'ACCEPT';
    }
    
    // Check body for status changes that indicate moderator actions
    if (body) {
        const bodyData = typeof body === 'string' ? (() => { try { return JSON.parse(body); } catch { return null; } })() : body;
        if (bodyData && bodyData.status) {
            if (bodyData.status === 'approved' || bodyData.status === 'approve') return 'APPROVE';
            if (bodyData.status === 'rejected' || bodyData.status === 'reject') return 'REJECT';
            if (bodyData.status === 'accepted' || bodyData.status === 'accept') return 'ACCEPT';
        }
    }
    
    switch (method) {
        case 'POST':
            if (route.includes('/login')) return 'LOGIN';
            if (route.includes('/logout')) return 'LOGOUT';
            return 'CREATE';
        case 'PUT':
        case 'PATCH':
            return 'UPDATE';
        case 'DELETE':
            return 'DELETE';
        case 'GET':
            if (route.includes('/export')) return 'EXPORT';
            if (route.includes('/search')) return 'SEARCH';
            return 'VIEW';
        default:
            return null;
    }
};

// Helper function to determine resource from route - covers ALL routes
const getResourceFromRoute = (route) => {
    // Check for specific routes first (more specific patterns)
    if (route.includes('/exhibitions')) return 'exhibition';
    if (route.includes('/events')) return 'event';
    if (route.includes('/articles')) return 'article';
    if (route.includes('/gallery')) return 'gallery';
    if (route.includes('/research')) return 'research';
    if (route.includes('/news')) return 'news';
    if (route.includes('/magazine')) return 'magazine';
    if (route.includes('/library') || route.includes('/books-journals')) return 'library';
    if (route.includes('/highlights')) return 'highlight';
    if (route.includes('/vision')) return 'vision';
    if (route.includes('/team-members')) return 'team-member';
    if (route.includes('/opportunity') || route.includes('/opportunities')) return 'opportunity';
    if (route.includes('/tickets')) return 'ticket';
    if (route.includes('/contact')) return 'contact';
    if (route.includes('/faqs') || route.includes('/faq')) return 'faq';
    if (route.includes('/newsletter')) return 'newsletter';
    if (route.includes('/audio-tours') || route.includes('/audioTours')) return 'audio-tour';
    if (route.includes('/interactive-displays')) return 'interactive-display';
    if (route.includes('/page-settings')) return 'page-settings';
    if (route.includes('/museum-hours')) return 'museum-hours';
    if (route.includes('/donate') || route.includes('/donation')) return 'donation';
    if (route.includes('/visitor') || route.includes('/visitors')) return 'visitor';
    if (route.includes('/users') || route.includes('/user')) return 'user';
    if (route.includes('/audit-logs')) return 'audit';
    if (route.includes('/dashboard')) return 'dashboard';
    if (route.includes('/admin')) return 'admin';
    if (route.includes('/session')) return 'session';
    if (route.includes('/media') || route.includes('/images')) return 'media';
    if (route.includes('/settings')) return 'settings';
    if (route.includes('/about')) return 'about';
    if (route.includes('/directions')) return 'directions';
    if (route.includes('/fees') || route.includes('/visit-fees')) return 'fees';
    return 'system';
};

// Helper function to extract resource details
const getResourceDetails = (req, res, action, responseData) => {
    let resourceId = req.params?.id || req.params?.param || 'unknown';
    let resourceName = 'Unknown Resource';
    
    // Try to extract from response data first (most accurate for CREATE/UPDATE)
    if (responseData) {
        try {
            const response = typeof responseData === 'string' ? JSON.parse(responseData) : responseData;
            const data = response.data || response;
            
            // Get resource ID from response
            if (data._id) {
                resourceId = data._id.toString();
            } else if (data.id) {
                resourceId = data.id.toString();
            }
            
            // Get resource name from response
            if (data.title) {
                resourceName = typeof data.title === 'object' 
                    ? data.title.en || data.title.per || data.title.ps || 'Unknown'
                    : data.title;
            } else if (data.name) {
                resourceName = typeof data.name === 'object' 
                    ? data.name.en || data.name.per || data.name.ps || 'Unknown'
                    : data.name;
            } else if (data.resourceName) {
                resourceName = data.resourceName;
            }
        } catch (e) {
            // Response data parsing failed, continue with other methods
        }
    }
    
    // Try to get resource name from res.locals.auditData
    if (resourceName === 'Unknown Resource' && res.locals.auditData) {
        if (res.locals.auditData.resourceName) {
            resourceName = res.locals.auditData.resourceName;
        } else if (res.locals.auditData.title) {
            resourceName = typeof res.locals.auditData.title === 'object' 
                ? res.locals.auditData.title.en || res.locals.auditData.title.per || res.locals.auditData.title.ps || 'Unknown'
                : res.locals.auditData.title;
        }
    }
    
    // Try to get from request body
    if (resourceName === 'Unknown Resource' && req.body) {
        const body = req.body.data ? (typeof req.body.data === 'string' ? JSON.parse(req.body.data) : req.body.data) : req.body;
        if (body.title) {
            resourceName = typeof body.title === 'object' 
                ? body.title.en || body.title.per || body.title.ps || 'Unknown'
                : body.title;
        } else if (body.name) {
            resourceName = typeof body.name === 'object' 
                ? body.name.en || body.name.per || body.name.ps || 'Unknown'
                : body.name;
        }
    }
    
    // Fallback: Generate meaningful resource name based on action and resource type
    if (resourceName === 'Unknown Resource') {
        const resource = getResourceFromRoute(req.path);
        
        switch (resource) {
            case 'exhibition':
                resourceName = `Exhibition`;
                break;
            case 'event':
                resourceName = `Event`;
                break;
            case 'article':
                resourceName = `Article`;
                break;
            case 'gallery':
                resourceName = `Gallery Item`;
                break;
            case 'user':
                resourceName = `User`;
                break;
            case 'system':
                resourceName = `System`;
                break;
            case 'audit':
                resourceName = `Audit Log`;
                break;
            case 'media':
                resourceName = `Media`;
                break;
            case 'settings':
                resourceName = `Settings`;
                break;
            default:
                resourceName = resource.charAt(0).toUpperCase() + resource.slice(1);
        }
    }
    
    return { resourceId, resourceName };
};

// Main audit logging middleware
export const auditLogger = (options = {}) => {
    return async (req, res, next) => {
        const startTime = Date.now();
        const originalSend = res.send;
        
        // Skip audit logging only for health checks and static assets
        const skipRoutes = ['/health', '/metrics', '/favicon.ico', '/api/health', '/api/cors-test'];
        // Only skip if it's exactly one of these routes (not if it's part of a longer path)
        if (skipRoutes.some(route => req.path === route || req.path === `${route}/`)) {
            return next();
        }
        
        // Skip audit logging if X-Skip-Audit-Log header is present
        if (req.headers['x-skip-audit-log'] === 'true') {
            return next();
        }
        
        // Skip ALL GET requests (VIEW actions) - don't log any views
        if (req.method === 'GET') {
            return next(); // Skip all VIEW actions unconditionally
        }
        
        // Store original response data
        let responseData = null;
        res.send = function(data) {
            responseData = data;
            return originalSend.call(this, data);
        };
        
        // Override res.json to capture response data
        const originalJson = res.json;
        res.json = function(data) {
            responseData = data;
            return originalJson.call(this, data);
        };
        
        // Process after response is sent
        res.on('finish', async () => {
            try {
                const duration = Date.now() - startTime;
                // Parse body if available to detect moderator actions
                let parsedBody = null;
                try {
                    if (req.body && typeof req.body === 'string') {
                        parsedBody = JSON.parse(req.body);
                    } else {
                        parsedBody = req.body;
                    }
                } catch (e) {
                    parsedBody = req.body;
                }
                
                const action = getActionFromRequest(req.method, req.path, parsedBody);
                const resource = getResourceFromRoute(req.path);

                // Skip ALL VIEW actions - only log CREATE, UPDATE, DELETE, and moderator actions
                // Also skip SEARCH and EXPORT actions that come from GET requests
                if (action === 'VIEW' || action === 'SEARCH' || action === 'EXPORT') {
                    return; // Skip all VIEW, SEARCH, and EXPORT actions unconditionally
                }

                // Double check: if method is GET, skip regardless of action
                if (req.method === 'GET') {
                    return; // Extra safety check
                }

                // Sanitize action to ensure it matches schema enum; if not, leave undefined
                const allowedActions = ['CREATE','UPDATE','DELETE','LOGIN','LOGOUT','FAILED_LOGIN','BULK_UPDATE','EXPORT','IMPORT','VIEW','SEARCH','APPROVE','REJECT','ACCEPT'];
                const safeAction = allowedActions.includes(action) ? action : undefined;

                // If action cannot be determined or not allowed, skip logging
                if (!safeAction) {
                    return;
                }

                const { resourceId, resourceName } = getResourceDetails(req, res, safeAction, responseData);
                
                // Get user information with better fallbacks
                let user = 'System User';
                let userId = 'system';
                
                if (req.user) {
                    if (req.user.firstName && req.user.lastName) {
                        user = `${req.user.firstName} ${req.user.lastName}`;
                    } else if (req.user.username) {
                        user = req.user.username;
                    } else if (req.user.email) {
                        user = req.user.email;
                    } else if (req.user.name) {
                        user = req.user.name;
                    }
                    
                    userId = req.user._id || req.user.id || 'unknown';
                } else {
                    // Try to get user from JWT token if available
                    const authHeader = req.headers.authorization;
                    if (authHeader && authHeader.startsWith('Bearer ')) {
                        try {
                            const token = authHeader.split(' ')[1];
                            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'museum-admin-secret-key');
                            
                            if (decoded.username) {
                                user = decoded.username;
                            } else if (decoded.name) {
                                user = decoded.name;
                            }
                            userId = decoded.userId || 'unknown';
                        } catch (error) {
                            // Token is invalid, use system user
                            console.log('Invalid JWT token in audit logger:', error.message);
                        }
                    }
                }
                
                // Determine status
                let status = 'success';
                if (res.statusCode >= 400) {
                    status = res.statusCode >= 500 ? 'failed' : 'warning';
                }
                
                // Create very detailed message with full context
                let details = '';
                const url = req.originalUrl || req.path;
                const method = req.method;
                
                // Build detailed message based on action and resource
                if (action === 'LOGIN') {
                    details = res.statusCode === 200 
                        ? `Successfully logged in from ${getClientIP(req)}` 
                        : `Failed login attempt from ${getClientIP(req)}`;
                } else if (action === 'LOGOUT') {
                    details = `User logged out from ${getClientIP(req)}`;
                } else if (action === 'CREATE') {
                    details = `Created new ${resource} "${resourceName}" via ${method} ${url}`;
                    if (resourceId && resourceId !== 'unknown') {
                        details += ` (ID: ${resourceId})`;
                    }
                } else if (action === 'UPDATE') {
                    details = `Updated ${resource} "${resourceName}" via ${method} ${url}`;
                    if (resourceId && resourceId !== 'unknown') {
                        details += ` (ID: ${resourceId})`;
                    }
                    // Add change details if available
                    if (res.locals.auditData?.changes) {
                        const changes = res.locals.auditData.changes;
                        if (changes.before && changes.after) {
                            const changedFields = Object.keys(changes.after).filter(key => 
                                JSON.stringify(changes.before[key]) !== JSON.stringify(changes.after[key])
                            );
                            if (changedFields.length > 0) {
                                details += ` - Changed fields: ${changedFields.slice(0, 5).join(', ')}${changedFields.length > 5 ? '...' : ''}`;
                            }
                        }
                    }
                } else if (action === 'DELETE') {
                    details = `Deleted ${resource} "${resourceName}" via ${method} ${url}`;
                    if (resourceId && resourceId !== 'unknown') {
                        details += ` (ID: ${resourceId})`;
                    }
                } else if (action === 'VIEW') {
                    details = `Viewed ${resource} "${resourceName}" via ${method} ${url}`;
                    if (resourceId && resourceId !== 'unknown') {
                        details += ` (ID: ${resourceId})`;
                    }
                } else {
                    details = `${action} operation on ${resource} "${resourceName}" via ${method} ${url}`;
                    if (resourceId && resourceId !== 'unknown') {
                        details += ` (ID: ${resourceId})`;
                    }
                }
                
                // Add error message if failed
                if (status === 'failed' && responseData) {
                    try {
                        const errorData = typeof responseData === 'string' ? JSON.parse(responseData) : responseData;
                        details += ` - Error: ${errorData.message || 'Unknown error'}`;
                    } catch (e) {
                        details += ` - Error: ${responseData}`;
                    }
                }
                
                // Add duration for performance context
                if (duration > 1000) {
                    details += ` (took ${(duration / 1000).toFixed(2)}s)`;
                }
                
                // Prepare audit log data
                const auditData = {
                    user,
                    userId,
                    action: safeAction, // Use safeAction instead of raw action to prevent enum validation errors
                    resource,
                    resourceId,
                    resourceName,
                    details,
                    ipAddress: getClientIP(req),
                    userAgent: req.get('User-Agent') || 'Unknown',
                    status,
                    duration,
                    sessionId: req.sessionID,
                    requestId: req.id,
                    metadata: {
                        method: req.method,
                        url: req.originalUrl,
                        statusCode: res.statusCode,
                        contentLength: res.get('Content-Length') || 0
                    }
                };
                
                // Add changes if available
                if (res.locals.auditData?.changes) {
                    auditData.changes = res.locals.auditData.changes;
                }
                
                // Add error message if failed
                if (status === 'failed' && responseData) {
                    try {
                        const errorData = typeof responseData === 'string' ? JSON.parse(responseData) : responseData;
                        auditData.errorMessage = errorData.message || 'Unknown error';
                    } catch (e) {
                        auditData.errorMessage = responseData;
                    }
                }
                
                // Create audit log (don't await to avoid blocking response)
                createAuditLog(auditData).catch(error => {
                    console.error('Failed to create audit log:', error);
                });
                
            } catch (error) {
                console.error('Error in audit logger:', error);
            }
        });
        
        next();
    };
};

// Middleware to add audit data to response
export const addAuditData = (data) => {
    return (req, res, next) => {
        res.locals.auditData = data;
        next();
    };
};