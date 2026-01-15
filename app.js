import express from 'express';
import bodyParser from 'body-parser';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import connectDB from './config/database.js';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { generalLimiter, authLimiter, uploadLimiter, searchLimiter, contactLimiter } from './middleware/rateLimiter.js';
import aboutRoute from './routes/aboutUs.js';
import opportunities from './routes/opportunity.js';
import articles from './routes/articles.js';
import events from './routes/event.js';
import donate from './routes/donate.js';
import donationConfig from './routes/donationConfig.js';
import stripe from './routes/stripe.js';
import faqs from './routes/faqs.js';
import gallery from './routes/gallery.js';
import users from './routes/user.js';
import news from './routes/news.js';
import visitorTracking from './routes/visitorTracking.js';
import admin from './routes/admin.js';
import auditLogs from './routes/auditLogs.js';
import dashboard from './routes/dashboard.js';
import newsletter from './routes/newsletter.js';
import opportunityApplicationsRoutes from './routes/opportunityApplications.js';
import teamMembers from './routes/teamMembers.js';
import contact from './routes/contact.js';
import pageSettings from './routes/pageSettingsRoutes.js';
import homeRoute from './routes/home.js';
import session from './routes/session.js';
import securityMonitoringRoute from './routes/securityMonitoring.js';
// New NGO-specific routes
import programs from './routes/programs.js';
import focusAreas from './routes/focusAreas.js';
import provinces from './routes/provinces.js';
import successStories from './routes/successStories.js';
import caseStudies from './routes/caseStudies.js';
import annualReports from './routes/annualReports.js';
import policies from './routes/policies.js';
import rfqs from './routes/rfqs.js';
import organization from './routes/organization.js';
import statistics from './routes/statistics.js';
import causes from './routes/causes.js';
import blog from './routes/blog.js';
import shop from './routes/shop.js';
import search from './routes/search.js';
import volunteers from './routes/volunteers.js';
import complaints from './routes/complaints.js';
import organizationProfile from './routes/organizationProfile.js';
import stakeholders from './routes/stakeholders.js';
import competencies from './routes/competencies.js';
import partners from './routes/partners.js';
import projects from './routes/projects.js';
import pageContent from './routes/pageContent.js';
import ourStory from './routes/ourStory.js';
import goalsObjectives from './routes/goalsObjectives.js';
import departments from './routes/departments.js';
import strategicPartnerships from './routes/strategicPartnerships.js';
import coverageArea from './routes/coverageArea.js';
import { auditLogger } from './middleware/auditLogger.js';
import { optionalAuth } from './middleware/authMiddleware.js';
import { trackMainPageVisits } from './middleware/visitorTrackingMiddleware.js';
import { encryptionMiddleware } from './middleware/encryptionMiddleware.js';
import { sanitizeAllInputs } from './middleware/inputSanitization.js';
import { pathTraversalProtection } from './middleware/pathTraversalProtection.js';
// DNS spoofing protection removed for development
import { deviceFingerprinting } from './middleware/deviceFingerprinting.js';
import {
    ipBlocking,
    requestSizeLimiter,
    requireAdminForWrite,
    validateContentCreation,
    securityMonitoring,
    writeOperationLimiter
} from './middleware/attackProtection.js';
// import visionTest from './routes/visionTest.js';
// import visionMinimal from './routes/visionMinimal.js';

const app = express();
dotenv.config();

// Trust proxy to get real client IP (needed when behind nginx/reverse proxy)
app.set('trust proxy', true);

// Security: Helmet.js for security headers - STRICT CONFIGURATION
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"], // Adjust based on your needs
            imgSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'"],
            fontSrc: ["'self'", "data:"],
            objectSrc: ["'none'"],
            mediaSrc: ["'self'"],
            frameSrc: ["'none'"],
        },
    },
    crossOriginEmbedderPolicy: false, // Disable if causing issues with external resources
    crossOriginResourcePolicy: { policy: "cross-origin" },
    hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
    },
    // Ensure all security headers are set
    xContentTypeOptions: true,
    xFrameOptions: { action: 'DENY' },
    xXssProtection: true,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
}));

// SECURITY: Force security headers on ALL responses (critical for production)
app.use((req, res, next) => {
    // Always set security headers - override any previous values
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    // HSTS only for HTTPS (production)
    if (req.secure || req.headers['x-forwarded-proto'] === 'https' || process.env.NODE_ENV === 'production') {
        res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    }

    // CSP header
    if (!res.getHeader('Content-Security-Policy')) {
        res.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; img-src 'self' data: https:; connect-src 'self'; font-src 'self' data:; object-src 'none'; media-src 'self'; frame-src 'none'");
    }

    next();
});

// Cookie parser for CSRF tokens
app.use(cookieParser());

// SECURITY: DNS spoofing protection - must be first to block malicious domains early
// COMMENTED OUT FOR DEVELOPMENT/TESTING
// app.use(dnsSpoofingProtection);

// SECURITY: IP blocking - block known malicious IPs
// COMMENTED OUT FOR DEVELOPMENT/TESTING - Too many false positives
// app.use(ipBlocking);

// SECURITY: Path traversal protection - must be before rate limiting
app.use(pathTraversalProtection);

// SECURITY: Request size limiting - prevent large payload attacks
app.use(requestSizeLimiter);

// SECURITY: Security monitoring - log all suspicious activity
// COMMENTED OUT FOR DEVELOPMENT/TESTING - Too many false positives
// app.use(securityMonitoring);

// SECURITY: Device fingerprinting - requires frontend to send device info, blocks requests without it
// Already conditional in middleware (disabled in development)
app.use(deviceFingerprinting);

// Apply general rate limiting to all requests
// TEMPORARILY DISABLED TO FIX CORS ISSUES
// app.use(generalLimiter);

// SECURITY: Aggressive rate limiting for write operations (POST/PUT/DELETE)
// COMMENTED OUT FOR DEVELOPMENT/TESTING - Too many false positives
// app.use((req, res, next) => {
//   if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
//     return writeOperationLimiter(req, res, next);
//   }
//   next();
// });

// Configure CORS - Allow specific origins for production, all for development
const allowedOrigins = [
    // Main NGO website (frontend)
    'https://mmo.org.af',
    'http://mmo.org.af',
    // Backend API domain
    'https://backend.mmo.org.af',
    'http://backend.mmo.org.af',
    // Alternative domain
    'https://mmo.arg.af',
    'http://mmo.arg.af',
    // Admin panel URLs
    'https://admin.mmo.org.af',
    'http://admin.mmo.org.af',
    // Frontend development URLs
    'https://www.mmo.org.af',
    'http://www.mmo.org.af',
    // Local development
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:5173',
    'http://localhost:6548',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:3001',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:6548',
    // Network development (local IP)
    'http://192.168.88.248:5173',
    'http://192.168.88.248:6548',
];

// Add origins from environment variable if set
if (process.env.CORS_ORIGIN) {
    const envOrigins = process.env.CORS_ORIGIN.split(',').map(o => o.trim());
    allowedOrigins.push(...envOrigins);
}

const corsOptions = {
    origin: function (origin, callback) {
        // SECURITY: Block null origin string FIRST (can be used in attacks)
        if (origin === 'null' || origin === 'undefined') {
            const allowAllInDev = process.env.ALLOW_ALL_ORIGINS_IN_DEV === 'true';
            if (process.env.NODE_ENV === 'development' || allowAllInDev || process.env.ALLOW_NULL_ORIGIN === 'true') {
                console.warn(`CORS: Treating literal ${origin} as no-origin in development`);
                return callback(null, true);
            }
            console.warn(`CORS: Blocked null/undefined origin: ${origin}`);
            return callback(new Error('Not allowed by CORS - null origin blocked'));
        }

        // SECURITY: For requests with no origin, check if it's a static file or public GET
        // We need to access the request object, but cors doesn't provide it directly
        // So we'll allow it here and validate strictly in the next middleware
        if (!origin) {
            // Allow for now, will be STRICTLY validated by path-based checks in additional middleware
            return callback(null, true);
        }

        // SECURITY: Only allow all origins in development if explicitly enabled
        const allowAllInDev = process.env.ALLOW_ALL_ORIGINS_IN_DEV === 'true';
        if (process.env.NODE_ENV === 'development' && allowAllInDev) {
            console.warn('⚠️  CORS: Allowing all origins in development (ALLOW_ALL_ORIGINS_IN_DEV=true)');
            return callback(null, true);
        }

        // SECURITY: Validate origin format
        let originUrl;
        try {
            originUrl = new URL(origin);
        } catch (e) {
            console.warn(`CORS: Invalid origin format: ${origin}`);
            return callback(new Error('Not allowed by CORS - invalid origin format'));
        }

        // SECURITY: Block suspicious patterns
        const suspiciousPatterns = [
            /\.evil\./i,
            /\.attacker\./i,
            /\.malicious\./i,
            /\.hack\./i,
            /nationalmuseum\.af\.evil/i,
            /nationalmuseum\.af\.attacker/i
        ];

        for (const pattern of suspiciousPatterns) {
            if (pattern.test(origin)) {
                console.warn(`CORS: Blocked suspicious origin: ${origin}`);
                return callback(new Error('Not allowed by CORS - suspicious origin'));
            }
        }

        // Check if origin is in allowed list (exact match)
        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        // SECURITY: Strict subdomain matching - only allow exact subdomains
        const allowedDomain = allowedOrigins.find(allowed => {
            try {
                const allowedUrl = new URL(allowed);
                // Only allow if hostname exactly matches or is a direct subdomain
                const originHost = originUrl.hostname;
                const allowedHost = allowedUrl.hostname;

                // Exact match
                if (originHost === allowedHost) {
                    return true;
                }

                // Direct subdomain only (e.g., admin.nationalmuseum.af from nationalmuseum.af)
                // But NOT nationalmuseum.af.evil.com
                if (originHost.endsWith('.' + allowedHost)) {
                    // Verify it's a direct subdomain, not a malicious domain
                    const subdomain = originHost.replace('.' + allowedHost, '');
                    // Subdomain should not contain dots (no nested subdomains)
                    if (!subdomain.includes('.')) {
                        return true;
                    }
                }

                return false;
            } catch (error) {
                return false;
            }
        });

        if (allowedDomain) {
            return callback(null, true);
        }

        // Log blocked origin for security monitoring
        console.warn(`CORS: Blocked unauthorized origin: ${origin}`);
        console.log(`CORS: Allowed origins: ${allowedOrigins.join(', ')}`);

        // Block unauthorized origins
        callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Origin', 'X-Requested-With', 'Content-Type', 'Accept', 'Authorization', 'Cache-Control', 'Pragma', 'X-Content-Encrypted', 'X-Skip-Audit-Log', 'X-CSRF-Token', 'XSRF-TOKEN', 'X-Device-Id', 'X-Device-Model', 'X-Browser-Fingerprint', 'X-Hardware-Serial'],
    exposedHeaders: ['X-Content-Encrypted'],
    credentials: true,
    optionsSuccessStatus: 200,
    preflightContinue: false
};

// SECURITY: Handle static files BEFORE CORS to avoid blocking
// Static files middleware (runs before CORS)
app.use((req, res, next) => {
    const path = req.path || req.url;
    const origin = req.headers.origin;

    // SECURITY: Allow static files (images, audio, documents) for all origins including no-origin
    const isStaticFile = path.startsWith('/includes/images/') ||
        path.startsWith('/includes/audios/') ||
        path.startsWith('/includes/documents/') ||
        path.startsWith('/api/image-proxy/');

    if (isStaticFile) {
        // Static files are public resources - set CORS headers
        res.setHeader('Access-Control-Allow-Origin', origin || '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
        res.setHeader('Access-Control-Expose-Headers', 'Content-Length, Content-Type');
    }
    next(); // Continue to next middleware (static file handler or CORS)
});

// SECURITY: Handle static files BEFORE CORS to allow no-origin requests
// Static files are public resources and should bypass strict CORS validation
app.use((req, res, next) => {
    const path = req.path || req.url;

    // SECURITY: Allow static files for all origins (public resources)
    const isStaticFile = path.startsWith('/includes/images/') ||
        path.startsWith('/includes/audios/') ||
        path.startsWith('/api/image-proxy/');

    if (isStaticFile) {
        // Static files are public - allow all origins including no-origin
        const origin = req.headers.origin;
        res.setHeader('Access-Control-Allow-Origin', origin || '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
        // Continue to next middleware (static file serving)
        return next();
    }

    // Not a static file, continue to CORS validation
    next();
});

// SECURITY: Handle static files BEFORE CORS to allow no-origin requests
// Static files are public resources and should bypass strict CORS validation
app.use((req, res, next) => {
    const path = req.path || req.url;

    // SECURITY: Allow static files for all origins (public resources)
    const isStaticFile = path.startsWith('/includes/images/') ||
        path.startsWith('/includes/audios/') ||
        path.startsWith('/api/image-proxy/');

    if (isStaticFile) {
        // Static files are public - allow all origins including no-origin
        const origin = req.headers.origin;
        res.setHeader('Access-Control-Allow-Origin', origin || '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
        // Continue to next middleware (static file serving)
        return next();
    }

    // Not a static file, continue to CORS validation
    next();
});

// Use CORS middleware for API endpoints
app.use(cors(corsOptions));

// SECURITY: Additional CORS validation and headers - STRICT ENFORCEMENT
app.use((req, res, next) => {
    const origin = req.headers.origin;
    const path = req.path || req.url;

    // SECURITY: Skip CORS validation for static files (already handled above)
    const isStaticFile = path.startsWith('/includes/images/') ||
        path.startsWith('/includes/audios/') ||
        path.startsWith('/api/image-proxy/');

    if (isStaticFile) {
        // Already handled, skip
        return next();
    }

    // SECURITY: For API endpoints, validate origin STRICTLY
    if (origin) {
        // Block null/undefined origin strings
        if (origin === 'null' || origin === 'undefined') {
            const allowAllInDev = process.env.ALLOW_ALL_ORIGINS_IN_DEV === 'true';
            if (process.env.NODE_ENV === 'development' || allowAllInDev || process.env.ALLOW_NULL_ORIGIN === 'true') {
                console.warn(`CORS: Treating literal ${origin} as no-origin in development`);
            } else {
                console.warn(`CORS: Blocked null/undefined origin: ${origin}`);
                return res.status(403).json({ success: false, message: 'Not allowed by CORS' });
            }
        }

        // Validate origin format
        let originUrl;
        try {
            originUrl = new URL(origin);
        } catch (e) {
            console.warn(`CORS: Invalid origin format: ${origin}`);
            return res.status(403).json({ success: false, message: 'Not allowed by CORS' });
        }

        // Block suspicious patterns
        const suspiciousPatterns = [
            /\.evil\./i,
            /\.attacker\./i,
            /\.malicious\./i,
            /\.hack\./i,
            /nationalmuseum\.af\.evil/i,
            /nationalmuseum\.af\.attacker/i
        ];

        for (const pattern of suspiciousPatterns) {
            if (pattern.test(origin)) {
                console.warn(`CORS: Blocked suspicious origin: ${origin}`);
                return res.status(403).json({ success: false, message: 'Not allowed by CORS' });
            }
        }

        // Check if origin is in allowed list
        const isAllowed = allowedOrigins.includes(origin) ||
            (() => {
                try {
                    return allowedOrigins.some(allowed => {
                        try {
                            const allowedUrl = new URL(allowed);
                            const originHost = originUrl.hostname;
                            const allowedHost = allowedUrl.hostname;

                            // Exact match
                            if (originHost === allowedHost) {
                                return true;
                            }

                            // Direct subdomain only
                            if (originHost.endsWith('.' + allowedHost)) {
                                const subdomain = originHost.replace('.' + allowedHost, '');
                                if (!subdomain.includes('.')) {
                                    return true;
                                }
                            }

                            return false;
                        } catch {
                            return false;
                        }
                    });
                } catch {
                    return false;
                }
            })();

        if (isAllowed) {
            res.setHeader('Access-Control-Allow-Origin', origin);
        } else {
            // Block unauthorized origin
            console.warn(`CORS: Blocked unauthorized origin: ${origin}`);
            return res.status(403).json({ success: false, message: 'Not allowed by CORS' });
        }
    } else {
        // No origin header - could be same-origin request or server-to-server
        // Check if Host header matches an allowed domain (same-origin request)
        const host = req.headers.host;
        if (host) {
            const isAllowedHost = allowedOrigins.some(allowed => {
                try {
                    const allowedUrl = new URL(allowed);
                    const allowedHost = allowedUrl.hostname;
                    // Check if request host matches allowed domain (with or without port)
                    return host === allowedHost ||
                        host.startsWith(allowedHost + ':') ||
                        host === allowedHost.replace(/^https?:\/\//, '');
                } catch {
                    return false;
                }
            });

            if (isAllowedHost) {
                // Same-origin request - allow it
                return next();
            }
        }

        // SECURITY: For API endpoints without origin, allow only public GET endpoints
        const isPublicGet = req.method === 'GET' && (
            path.startsWith('/bck/faqs') ||
            path.startsWith('/bck/events') ||
            path.startsWith('/bck/news') ||
            path.startsWith('/bck/gallery') ||
            path.startsWith('/bck/about') ||
            path.startsWith('/bck/articles') ||
            path.startsWith('/bck/programs') ||
            path.startsWith('/bck/focus-areas') ||
            path.startsWith('/bck/provinces') ||
            path.startsWith('/bck/success-stories') ||
            path.startsWith('/bck/case-studies') ||
            path.startsWith('/bck/annual-reports') ||
            path.startsWith('/bck/policies') ||
            path.startsWith('/bck/rfqs') ||
            path.startsWith('/bck/team-members') ||
            path.startsWith('/bck/organization-profile') ||
            path.startsWith('/bck/statistics') ||
            path.startsWith('/bck/stakeholders') ||
            path.startsWith('/bck/competencies') ||
            path.startsWith('/bck/partners') ||
            path.startsWith('/bck/projects') ||
            // Allow public GET for page settings endpoints
            path.startsWith('/bck/page-settings') ||
            path.startsWith('/bck/pagesetting') ||
            path === '/bck' ||
            path === '/api/health'
        );

        if (isPublicGet) {
            // Allow public GET endpoints without origin (for direct access, RSS feeds, etc.)
            res.setHeader('Access-Control-Allow-Origin', '*');
        } else {
            // For other endpoints without origin, don't block here - let auth middleware handle it
            // This allows authentication errors to return 401 instead of 403
            // CORS will be handled by the cors library which already allowed no-origin
            // We just won't set Access-Control-Allow-Origin header for non-public endpoints
        }
    }

    // Set CORS headers for API endpoints
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, Cache-Control, Pragma, X-Content-Encrypted, X-Skip-Audit-Log, X-CSRF-Token, XSRF-TOKEN, X-Device-Id, X-Device-Model, X-Browser-Fingerprint, X-Hardware-Serial');
    res.setHeader('Access-Control-Expose-Headers', 'X-Content-Encrypted');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Max-Age', '86400');

    // Handle preflight requests
    if (req.method === 'OPTIONS') {
        // For OPTIONS, we've already validated origin above
        return res.status(200).end();
    }

    next();
});

// Stripe webhook route must be before JSON parsing (needs raw body)
app.post('/stripe/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    try {
        const { handleStripeWebhook } = await import('./controllers/stripeController.js');
        await handleStripeWebhook(req, res);
    } catch (error) {
        console.error('Error in webhook handler:', error);
        res.status(500).json({ success: false, message: 'Webhook error' });
    }
});

// Also handle webhook at /bck/stripe/webhook for reverse proxy
app.post('/bck/stripe/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    try {
        const { handleStripeWebhook } = await import('./controllers/stripeController.js');
        await handleStripeWebhook(req, res);
    } catch (error) {
        console.error('Error in webhook handler:', error);
        res.status(500).json({ success: false, message: 'Webhook error' });
    }
});

// IMPORTANT: Only parse JSON/URL-encoded bodies for non-multipart requests
// Multer (for file uploads) must handle multipart/form-data BEFORE body parsers
app.use((req, res, next) => {
    // Skip body parsing only for well-formed multipart/form-data (with boundary)
    const ct = (req.headers['content-type'] || '').toLowerCase();
    if (ct.includes('multipart/form-data') && ct.includes('boundary=')) {
        return next();
    }
    // For other content types, parse the body
    express.json({ limit: '50mb' })(req, res, (err) => {
        if (err) return next(err);
        express.urlencoded({ extended: true, limit: '50mb' })(req, res, next);
    });
});

// SECURITY: Sanitize all inputs to prevent NoSQL injection
app.use(sanitizeAllInputs);

// Add encryption middleware (decrypt requests and encrypt responses)
app.use(encryptionMiddleware);

// Add authentication middleware (optional for all routes)
app.use(optionalAuth);

// Add audit logging middleware
app.use(auditLogger());

// Add visitor tracking middleware
app.use(trackMainPageVisits);

// Serve static files from the includes/images directory with CORS headers
// SECURITY: Allow all origins for static files (images are public resources)
app.use('/includes/images', (req, res, next) => {
    // Allow all origins for static image files
    const origin = req.headers.origin;
    if (origin) {
        res.setHeader('Access-Control-Allow-Origin', origin);
    } else {
        res.setHeader('Access-Control-Allow-Origin', '*');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Length, Content-Type');
    next();
}, express.static(path.join(process.cwd(), 'includes', 'images'), {
    setHeaders: (res, path) => {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
        res.setHeader('Cache-Control', 'public, max-age=31536000');
    },
    fallthrough: true // Allow fallthrough to handle missing files gracefully
}), (err, req, res, next) => {
    // Error handler for static file serving - catches ENOENT errors
    if (err && err.code === 'ENOENT') {
        // File not found - return 404 without logging
        return res.status(404).json({
            success: false,
            message: 'Image not found',
            path: req.path
        });
    }
    // Pass other errors to next error handler
    next(err);
});

// Serve static files from the includes/audios directory with CORS headers
// SECURITY: Allow all origins for static files (audio files are public resources)
app.use('/includes/audios', (req, res, next) => {
    // Allow all origins for static audio files
    const origin = req.headers.origin;
    if (origin) {
        res.setHeader('Access-Control-Allow-Origin', origin);
    } else {
        res.setHeader('Access-Control-Allow-Origin', '*');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Length, Content-Type');
    next();
}, express.static(path.join(process.cwd(), 'includes', 'audios'), {
    setHeaders: (res, path) => {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
        res.setHeader('Cache-Control', 'public, max-age=31536000');
    },
    fallthrough: false
}));

// Serve static files from the includes/documents directory with CORS headers
// SECURITY: Allow all origins for static files (document files are public resources)
app.use('/includes/documents', (req, res, next) => {
    // Allow all origins for static document files
    const origin = req.headers.origin;
    if (origin) {
        res.setHeader('Access-Control-Allow-Origin', origin);
    } else {
        res.setHeader('Access-Control-Allow-Origin', '*');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Length, Content-Type');
    next();
}, express.static(path.join(process.cwd(), 'includes', 'documents'), {
    setHeaders: (res, path) => {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
        res.setHeader('Cache-Control', 'public, max-age=31536000');
    },
    fallthrough: true // Allow fallthrough to handle missing files gracefully
}), (err, req, res, next) => {
    // Error handler for static file serving - catches ENOENT errors
    if (err && err.code === 'ENOENT') {
        // File not found - return 404 without logging
        return res.status(404).json({
            success: false,
            message: 'Document not found',
            path: req.path
        });
    }
    // Pass other errors to next error handler
    next(err);
});

// Fallback handler for missing images
app.use('/includes/images', (req, res, next) => {
    // If we reach here, the file was not found
    // Silently return 404 without logging to reduce noise
    // Only log if it's not a common missing image pattern

    const filename = path.basename(req.path);
    const collectionName = req.path.split('/')[2]; // Extract collection name from path

    // Try to find the file in other possible locations
    if (collectionName && filename) {
        const foundPath = findImageInAllDirectories(collectionName, filename);
        if (foundPath) {
            return res.sendFile(foundPath);
        }
    }

    // Return 404 silently for missing images (don't log every missing image)
    res.status(404).json({
        success: false,
        message: 'Image not found',
        path: req.path
    });
});

// Helper function to find image in all possible directories
const findImageInAllDirectories = (collectionName, filename) => {
    const baseDir = path.join(process.cwd(), 'includes', 'images', collectionName);

    if (fs.existsSync(baseDir)) {
        // Look through all year directories
        const yearDirs = fs.readdirSync(baseDir).filter(item =>
            fs.statSync(path.join(baseDir, item)).isDirectory() && /^\d{4}$/.test(item)
        );

        for (const year of yearDirs) {
            const yearDir = path.join(baseDir, year);
            const monthDirs = fs.readdirSync(yearDir).filter(item =>
                fs.statSync(path.join(yearDir, item)).isDirectory() && /^\d{2}$/.test(item)
            );

            for (const month of monthDirs) {
                const monthDir = path.join(yearDir, month);
                const filePath = path.join(monthDir, filename);

                if (fs.existsSync(filePath)) {
                    return filePath;
                }
            }
        }
    }

    return null;
};

// Global error handling middleware for multipart form parsing
app.use((error, req, res, next) => {
    if (error.message && error.message.includes('Unexpected end of form')) {
        return res.status(400).json({
            success: false,
            message: 'Invalid form data. Please ensure all files are properly uploaded.',
            error: 'Form parsing error'
        });
    }
    if (error.message && error.message.includes('Unexpected field')) {
        return res.status(400).json({
            success: false,
            message: 'Unexpected field in form data.',
            error: 'Form field error'
        });
    }
    next(error);
});

// Mount all API routes under /bck prefix for reverse proxy
const apiRouter = express.Router();

// Add root route handler for /bck to return API info
apiRouter.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Mission Mind Organization (MMO) API',
        version: '1.0.0',
        endpoints: {
            admin: '/bck/admin',
            health: '/bck/health',
            api: '/bck/*'
        }
    });
});

apiRouter.use(aboutRoute);
apiRouter.use('/opportunities', opportunities);
apiRouter.use('/articles', articles);
apiRouter.use(events);
apiRouter.use(donate);
apiRouter.use(donationConfig);
apiRouter.use('/stripe', stripe);
apiRouter.use(faqs);
apiRouter.use(gallery);
apiRouter.use(users);
apiRouter.use('/news', news);
apiRouter.use('/visitor-tracking', visitorTracking);
apiRouter.use(admin);
apiRouter.use('/session', session);
apiRouter.use('/newsletter', newsletter);
apiRouter.use('/team-members', teamMembers);
apiRouter.use('/audit-logs', auditLogs);
apiRouter.use(dashboard);
apiRouter.use('/contact', contact);
apiRouter.use('/page-settings', pageSettings);
// Alias support for legacy/typo endpoint
apiRouter.use('/pagesetting', pageSettings);
// Dedicated Home settings and hero images endpoints
apiRouter.use('/home', homeRoute);
apiRouter.use(opportunityApplicationsRoutes);
// New NGO-specific routes
apiRouter.use('/programs', programs);
apiRouter.use('/focus-areas', focusAreas);
apiRouter.use('/provinces', provinces);
apiRouter.use('/success-stories', successStories);
apiRouter.use('/case-studies', caseStudies);
apiRouter.use('/annual-reports', annualReports);
apiRouter.use('/policies', policies);
apiRouter.use('/rfqs', rfqs);
apiRouter.use('/volunteers', volunteers);
apiRouter.use('/complaints', complaints);
apiRouter.use('/organization-profile', organizationProfile);
apiRouter.use('/organization', organization);
apiRouter.use('/statistics', statistics);
apiRouter.use('/stakeholders', stakeholders);
apiRouter.use('/competencies', competencies);
apiRouter.use('/partners', partners);
apiRouter.use('/projects', projects);
apiRouter.use('/page-content', pageContent);
apiRouter.use('/about', ourStory);
apiRouter.use('/about', goalsObjectives);
apiRouter.use('/about', departments);
apiRouter.use('/about', strategicPartnerships);
apiRouter.use('/about', coverageArea);
apiRouter.use('/causes', causes);
apiRouter.use('/blog', blog);
apiRouter.use('/shop', shop);
apiRouter.use('/search', search);
apiRouter.use('/news-events', (await import('./routes/newsEvents.js')).default);
apiRouter.use('/reports', (await import('./routes/reports.js')).default);
apiRouter.use('/menus', (await import('./routes/menus.js')).default);

// Mount the API router at /bck
app.use('/bck', apiRouter);

// Also mount at root for backward compatibility (if needed)
// Comment out the root mounts if not needed
app.use(aboutRoute);
app.use(opportunities);
app.use(articles);
app.use(events);
app.use(donate);
app.use(donationConfig);
app.use('/stripe', stripe);
app.use(faqs);
app.use(gallery);
app.use(users);
app.use(news);
app.use('/visitor-tracking', visitorTracking);
app.use(admin);
app.use('/session', session);
app.use('/newsletter', newsletter);
app.use('/team-members', teamMembers);
app.use('/audit-logs', auditLogs);
app.use('/bck/security', securityMonitoringRoute);
app.use(dashboard);
app.use('/contact', contact);
app.use('/page-settings', pageSettings);
// Alias support for legacy/typo endpoint
app.use('/pagesetting', pageSettings);
// Dedicated Home settings and hero images endpoints
app.use('/home', homeRoute);
app.use(opportunityApplicationsRoutes);
// New NGO-specific routes
app.use('/programs', programs);
app.use('/focus-areas', focusAreas);
app.use('/provinces', provinces);
app.use('/success-stories', successStories);
app.use('/case-studies', caseStudies);
app.use('/annual-reports', annualReports);
app.use('/policies', policies);
app.use('/rfqs', rfqs);
app.use('/volunteers', volunteers);
app.use('/complaints', complaints);
app.use('/organization-profile', organizationProfile);
app.use('/organization', organization);
app.use('/stakeholders', stakeholders);
app.use('/competencies', competencies);
app.use('/partners', partners);
app.use('/projects', projects);
app.use('/causes', causes);
app.use('/blog', blog);
app.use('/shop', shop);
app.use('/search', search);
app.use('/menus', (await import('./routes/menus.js')).default);

// Final error handling middleware - Sanitize error messages for security
app.use((error, req, res, next) => {
    // Skip logging ENOENT errors for static files (missing images, documents, etc.)
    // These are expected and don't need to be logged as errors
    if (error.code === 'ENOENT' && (
        req.path.startsWith('/includes/images/') ||
        req.path.startsWith('/includes/audios/') ||
        req.path.startsWith('/includes/documents/')
    )) {
        // Already handled by static file error handler, just return 404 silently
        return res.status(404).json({
            success: false,
            message: 'File not found',
            path: req.path
        });
    }

    // Log full error details server-side for other errors
    console.error('Unhandled error:', {
        message: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
        path: req.path,
        method: req.method,
        ip: req.ip
    });

    // Don't expose sensitive error information to clients
    const isDevelopment = process.env.NODE_ENV === 'development';
    const statusCode = error.statusCode || error.status || 500;

    // Sanitize error message - never expose stack traces or internal details in production
    let errorMessage = 'Internal server error';
    if (isDevelopment) {
        errorMessage = error.message || 'Internal server error';
    } else {
        // In production, provide generic messages based on error type
        if (error.name === 'ValidationError') {
            errorMessage = 'Validation error';
        } else if (error.name === 'UnauthorizedError') {
            errorMessage = 'Unauthorized';
        } else if (error.name === 'CastError') {
            errorMessage = 'Invalid request format';
        }
    }

    res.status(statusCode).json({
        success: false,
        message: errorMessage,
        ...(isDevelopment && { error: error.message, stack: error.stack })
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found',
        path: req.originalUrl
    });
});

// Image proxy endpoint to serve images with proper CORS headers
app.get('/api/image-proxy/:path', (req, res) => {
    const imagePath = req.params.path;
    const fullPath = path.join(process.cwd(), 'includes', 'images', imagePath);

    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Length, Content-Type');

    // Check if file exists
    if (fs.existsSync(fullPath)) {
        res.sendFile(fullPath);
    } else {
        res.status(404).json({ error: 'Image not found' });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development',
        version: '1.0.0'
    });
});

// CORS test endpoint
app.get('/api/cors-test', (req, res) => {
    res.status(200).json({
        message: 'CORS is working!',
        origin: req.headers.origin,
        timestamp: new Date().toISOString()
    });
});

const port = process.env.PORT || 2024;

// Connect to database and start server
const startServer = async () => {
    try {
        await connectDB();

        app.listen(port, () => {
            console.log(`🚀 Server is running on port ${port}`);
            console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log(`📊 Database: ${process.env.DB_NAME || 'museum_database'}`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

startServer();