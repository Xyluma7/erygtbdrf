import type { Request, Response, NextFunction } from 'express';

// Cloudflare IP ranges for trusted proxy detection
const CLOUDFLARE_IP_RANGES = [
  '103.21.244.0/22',
  '103.22.200.0/22',
  '103.31.4.0/22',
  '104.16.0.0/13',
  '104.24.0.0/14',
  '108.162.192.0/18',
  '131.0.72.0/22',
  '141.101.64.0/18',
  '162.158.0.0/15',
  '172.64.0.0/13',
  '173.245.48.0/20',
  '188.114.96.0/20',
  '190.93.240.0/20',
  '197.234.240.0/22',
  '198.41.128.0/17',
];

// Function to check if IP is in CIDR range
function isIPInRange(ip: string, cidr: string): boolean {
  const [range, bits] = cidr.split('/');
  const mask = ~(2**(32 - parseInt(bits)) - 1);
  
  const ipNum = ip.split('.').reduce((acc, octet) => (acc << 8) + parseInt(octet), 0);
  const rangeNum = range.split('.').reduce((acc, octet) => (acc << 8) + parseInt(octet), 0);
  
  return (ipNum & mask) === (rangeNum & mask);
}

// Check if request is coming through Cloudflare
function isCloudflareRequest(req: Request): boolean {
  const cfConnectingIP = req.headers['cf-connecting-ip'];
  const cfRay = req.headers['cf-ray'];
  const clientIP = req.ip || req.connection.remoteAddress;
  
  // Check for Cloudflare headers
  if (cfConnectingIP && cfRay) {
    return true;
  }
  
  // Check if request is from Cloudflare IP range
  if (clientIP) {
    return CLOUDFLARE_IP_RANGES.some(range => isIPInRange(clientIP, range));
  }
  
  return false;
}

// Middleware to extract real IP from Cloudflare headers
export const cloudflareRealIP = (req: Request, res: Response, next: NextFunction) => {
  if (isCloudflareRequest(req)) {
    const cfConnectingIP = req.headers['cf-connecting-ip'] as string;
    const cfRay = req.headers['cf-ray'] as string;
    
    if (cfConnectingIP) {
      // Store the real client IP from Cloudflare (req.ip is read-only)
      (req as any).realIP = cfConnectingIP;
      
      // Add Cloudflare info for logging
      req.cloudflare = {
        ray: cfRay,
        country: req.headers['cf-ipcountry'] as string,
        connecting_ip: cfConnectingIP,
        visitor: req.headers['cf-visitor'] as string,
      };
      
      console.log(`🌤️  Cloudflare request: ${cfConnectingIP} (Ray: ${cfRay})`);
    }
  }
  
  next();
};

// Enhanced security headers for Cloudflare
export const cloudflareSecurityHeaders = (req: Request, res: Response, next: NextFunction) => {
  // Cloudflare-specific security headers
  res.setHeader('CF-Cache-Status', 'DYNAMIC');
  res.setHeader('CF-Ray', req.headers['cf-ray'] || 'unknown');
  
  // Additional security for Cloudflare
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Rate limiting hint for Cloudflare
  res.setHeader('X-RateLimit-Limit', '40');
  res.setHeader('X-RateLimit-Remaining', '40');
  
  next();
};

// Detect and block non-Cloudflare traffic in production
export const enforceCloudflare = (req: Request, res: Response, next: NextFunction) => {
  // Only enforce when explicitly configured for Cloudflare-only access
  if (process.env.CLOUDFLARE_ONLY === 'true') {
    if (!isCloudflareRequest(req)) {
      console.log(`🚫 Blocking non-Cloudflare traffic from: ${req.ip}`);
      return res.status(403).json({
        error: 'Access denied',
        message: 'This site is protected by Cloudflare. Please access through the main domain.'
      });
    }
  }
  
  next();
};

// Cloudflare-aware rate limiting bypass for legitimate traffic
export const cloudflareBypass = (req: Request, res: Response, next: NextFunction) => {
  // If coming through Cloudflare with good headers, add bypass flag
  if (isCloudflareRequest(req)) {
    const cfRay = req.headers['cf-ray'];
    const cfCountry = req.headers['cf-ipcountry'];
    
    if (cfRay && cfCountry) {
      // Mark as potentially legitimate Cloudflare traffic
      req.isCloudflareVerified = true;
    }
  }
  
  next();
};

// Extend Express Request type to include Cloudflare data
declare global {
  namespace Express {
    interface Request {
      cloudflare?: {
        ray: string;
        country: string;
        connecting_ip: string;
        visitor: string;
      };
      isCloudflareVerified?: boolean;
    }
  }
}