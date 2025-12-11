import VisitorTracking from '../models/visitorTrackingModel.js';

// Middleware to track visitors on each request
export const trackVisitorMiddleware = async (req, res, next) => {
  try {
    // Skip tracking for certain routes
    const skipRoutes = [
      '/visitor-tracking/track',
      '/api/visitor-tracking/track',
      '/api/health',
      '/api/cors-test',
      '/includes/images'
    ];
    
    if (skipRoutes.some(route => req.path.startsWith(route))) {
      return next();
    }
    
    // Only track GET requests to avoid tracking API calls
    if (req.method !== 'GET') {
      return next();
    }
    
    // Skip if this is an API call or admin panel
    if (req.path.startsWith('/api/') || req.path.startsWith('/admin')) {
      return next();
    }
    
    const userAgent = req.get('User-Agent') || '';
    
    // Track visitor asynchronously to not block the request
    setImmediate(async () => {
      try {
        // Only track if we have a viewer ID from the frontend
        // The frontend will handle visitor tracking via the API
        // This middleware is now just for logging purposes
        console.log('Page visit tracked:', req.path, 'User-Agent:', userAgent.substring(0, 50));
      } catch (error) {
        console.error('Error in visitor tracking middleware:', error);
      }
    });
    
    next();
  } catch (error) {
    console.error('Error in visitor tracking middleware:', error);
    next(); // Continue even if tracking fails
  }
};

// Middleware to track visitors only on main page visits
export const trackMainPageVisits = async (req, res, next) => {
  try {
    // Only track visits to the main website pages, not API calls
    const isMainPage = req.path === '/' || 
                      req.path.startsWith('/exhibitions') ||
                      req.path.startsWith('/gallery') ||
                      req.path.startsWith('/events') ||
                      req.path.startsWith('/about') ||
                      req.path.startsWith('/visit') ||
                      req.path.startsWith('/research') ||
                      req.path.startsWith('/news') ||
                      req.path.startsWith('/library') ||
                      req.path.startsWith('/magazine') ||
                      req.path.startsWith('/donate') ||
                      req.path.startsWith('/faqs') ||
                      req.path.startsWith('/opportunities') ||
                      req.path.startsWith('/directions') ||
                      req.path.startsWith('/audio-tours') ||
                      req.path.startsWith('/highlights') ||
                      req.path.startsWith('/libraries') ||
                      req.path.startsWith('/vision') ||
                      req.path.startsWith('/newsletter') ||
                      req.path.startsWith('/team-members');
    
    if (!isMainPage || req.method !== 'GET') {
      return next();
    }
    
    // Skip if this is an API call or admin panel
    if (req.path.startsWith('/api/') || req.path.startsWith('/admin')) {
      return next();
    }
    
    const userAgent = req.get('User-Agent') || '';
    
    // Track visitor asynchronously to not block the request
    setImmediate(async () => {
      try {
        // The frontend will handle visitor tracking via the API
        // This middleware is now just for logging purposes
        console.log('Main page visit tracked:', req.path, 'User-Agent:', userAgent.substring(0, 50));
      } catch (error) {
        console.error('Error in visitor tracking middleware:', error);
      }
    });
    
    next();
  } catch (error) {
    console.error('Error in visitor tracking middleware:', error);
    next(); // Continue even if tracking fails
  }
};