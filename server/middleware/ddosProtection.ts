import rateLimit from 'express-rate-limit';
import slowDown from 'express-slow-down';
import helmet from 'helmet';
import hpp from 'hpp';
import type { Request, Response, NextFunction } from 'express';

// Balanced rate limiting for protection while maintaining usability
export const generalRateLimit = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 150, // Higher limit for legitimate users with modern web apps
  message: {
    error: 'Site protection active. Please wait and try again.',
    retryAfter: 60
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Skip localhost and trusted IPs (including all common local variations)
  skip: (req: Request) => {
    const ip = req.ip || req.connection.remoteAddress;
    const localIPs = ['127.0.0.1', '::1', '::ffff:127.0.0.1', 'localhost'];
    return localIPs.includes(ip as string) || ip?.startsWith('192.168.') || ip?.startsWith('10.0.');
  }
});

// API-specific rate limiting (balanced protection)
export const apiRateLimit = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100, // Higher limit for API calls
  message: {
    error: 'API rate limit reached. Please wait a moment.',
    retryAfter: 30
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Very strict rate limiting for authentication endpoints
export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 auth requests per 15 minutes
  message: {
    error: 'Too many authentication attempts from this IP, please try again later.',
    retryAfter: 900
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Extremely strict rate limiting for admin endpoints
export const adminRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 admin requests per 15 minutes
  message: {
    error: 'Too many admin requests from this IP, please try again later.',
    retryAfter: 900
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Speed limiter to slow down requests when approaching limit
export const speedLimiter = slowDown({
  windowMs: 1 * 60 * 1000, // 1 minute
  delayAfter: 50, // allow 50 requests per minute at full speed
  delayMs: () => 500, // add 500ms delay per request after delayAfter
  maxDelayMs: 10000, // maximum delay of 10 seconds
  validate: { delayMs: false }, // Disable warning
});

// Security headers with development-friendly CSP
export const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"], // Allow inline scripts for development
      imgSrc: ["'self'", "data:", "https:", "blob:"],
      connectSrc: ["'self'", "ws:", "wss:", "https:"],
      fontSrc: ["'self'", "data:"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'", "https:"],
    },
  },
  // More lenient for development, stricter for production
  hsts: process.env.NODE_ENV === 'production' ? {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  } : false
});

// HTTP Parameter Pollution protection
export const hppProtection = hpp();

// Custom middleware to detect and block suspicious patterns
export const suspiciousPatternDetection = (req: Request, res: Response, next: NextFunction) => {
  const userAgent = req.get('User-Agent') || '';
  const suspiciousPatterns = [
    /bot/i,
    /crawler/i,
    /spider/i,
    /scraper/i,
    /curl/i,
    /wget/i,
    /python/i,
    /requests/i,
    /urllib/i,
  ];

  // Allow legitimate bots but block suspicious ones
  const legitimateBots = [
    /googlebot/i,
    /bingbot/i,
    /slurp/i,
    /duckduckbot/i,
  ];

  const isSuspicious = suspiciousPatterns.some(pattern => pattern.test(userAgent));
  const isLegitimate = legitimateBots.some(pattern => pattern.test(userAgent));

  if (isSuspicious && !isLegitimate) {
    console.log(`Blocked suspicious user agent: ${userAgent} from IP: ${req.ip}`);
    return res.status(403).json({ 
      error: 'Access denied',
      message: 'Your request has been blocked for security reasons.'
    });
  }

  next();
};

// Enhanced connection flood protection with stricter limits
const connectionTracker = new Map<string, number>();
const suspiciousIPs = new Map<string, number>(); // Track repeat offenders

export const connectionFloodProtection = (req: Request, res: Response, next: NextFunction) => {
  const ip = req.ip || req.connection.remoteAddress || 'unknown';
  
  // Skip connection limiting for localhost and development
  const localIPs = ['127.0.0.1', '::1', '::ffff:127.0.0.1', 'localhost'];
  if (localIPs.includes(ip) || ip.startsWith('192.168.') || ip.startsWith('10.0.')) {
    return next();
  }
  
  const currentConnections = connectionTracker.get(ip) || 0;
  const suspiciousCount = suspiciousIPs.get(ip) || 0;
  
  // Much higher limits for normal web browsing: 25 concurrent connections for normal IPs, 10 for suspicious ones
  const maxConnections = suspiciousCount > 5 ? 10 : 25;
  
  if (currentConnections >= maxConnections) {
    // Mark IP as suspicious
    suspiciousIPs.set(ip, suspiciousCount + 1);
    console.log(`🚨 BLOCKED connection flood from IP: ${ip} (${currentConnections} connections, marked as suspicious: ${suspiciousCount + 1} times)`);
    
    return res.status(429).json({
      error: 'Too many concurrent connections',
      message: 'Please reduce your connection rate and try again.',
      retryAfter: suspiciousCount > 5 ? 120 : 30 // Shorter delays for normal users
    });
  }

  // Track connection
  connectionTracker.set(ip, currentConnections + 1);

  // Clean up when response finishes
  res.on('finish', () => {
    const current = connectionTracker.get(ip) || 0;
    if (current <= 1) {
      connectionTracker.delete(ip);
    } else {
      connectionTracker.set(ip, current - 1);
    }
  });

  next();
};

// Request size limiter
export const requestSizeLimiter = (req: Request, res: Response, next: NextFunction) => {
  const contentLength = parseInt(req.get('content-length') || '0');
  const maxSize = 1024 * 1024; // 1MB limit

  if (contentLength > maxSize) {
    console.log(`Blocked large request (${contentLength} bytes) from IP: ${req.ip}`);
    return res.status(413).json({
      error: 'Request too large',
      message: 'Request size exceeds maximum allowed limit.'
    });
  }

  next();
};

// Enhanced cleanup and monitoring
setInterval(() => {
  console.log(`🛡️  Active connections tracked: ${connectionTracker.size}, Suspicious IPs: ${suspiciousIPs.size}`);
  
  // Clear stale entries
  if (connectionTracker.size > 500) {
    console.log(`⚠️  Clearing connection tracker due to size (${connectionTracker.size})`);
    connectionTracker.clear();
  }
  
  // Reset suspicious IP counts after 5 minutes of good behavior
  for (const [ip, count] of suspiciousIPs.entries()) {
    if (count < 3) { // Give IPs a faster chance to redeem themselves
      suspiciousIPs.delete(ip);
    }
  }
}, 60000); // Clean up every minute

// Emergency brake with higher threshold for legitimate users
export const emergencyBrake = (req: Request, res: Response, next: NextFunction) => {
  if (suspiciousIPs.size > 50) { // Much higher threshold - only trigger during massive attacks
    console.log(`🚨 EMERGENCY BRAKE ACTIVATED - Too many suspicious IPs (${suspiciousIPs.size})`);
    return res.status(503).json({
      error: 'Service temporarily unavailable',
      message: 'Site is under heavy attack. Please try again in 5 minutes.',
      retryAfter: 300
    });
  }
  next();
};