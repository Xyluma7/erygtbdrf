# Cloudflare Setup Guide for RbxScythe

## Overview
Your site now has complete Cloudflare integration with enhanced DDoS protection. This guide shows you how to set up Cloudflare for maximum security.

## Step 1: Add Domain to Cloudflare
1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Click "Add a Site"
3. Enter `rbxscythe.com`
4. Choose your plan (Free plan includes excellent DDoS protection)
5. **For Replit-Purchased Domains**: 
   - Go to your Replit Dashboard → Domains
   - Find `rbxscythe.com` and click "Manage DNS"
   - Change nameservers to:
     - `aarav.ns.cloudflare.com`
     - `elly.ns.cloudflare.com`

## Step 2: Configure Security Settings

### Essential Security Rules:
```
Security Level: High
Challenge Passage: 30 minutes
Browser Integrity Check: On
Privacy Pass Support: On
```

### Rate Limiting (Page Rules):
```
URL: rbxscythe.com/*
Settings:
- Rate Limiting: 300 requests per 5 minutes per IP
- Challenge page for violations
```

### Firewall Rules:
```
1. Block suspicious countries (optional)
   - Expression: (ip.geoip.country in {"CN" "RU"}) 
   - Action: Challenge

2. Block known bad user agents
   - Expression: (http.user_agent contains "bot" and not http.user_agent contains "Googlebot")
   - Action: Block

3. API Protection
   - Expression: (http.request.uri.path matches "^/api/.*")
   - Action: Rate limit (100 req/min)
```

## Step 3: Enable DDoS Protection Features
```
Under Security > DDoS:
- HTTP DDoS attack protection: On
- Network-layer DDoS attack protection: On
- Advanced Rate Limiting: On (Pro+ plans)
```

## Step 4: Configure SSL/TLS
```
SSL/TLS encryption mode: Full (strict)
Always Use HTTPS: On
HTTP Strict Transport Security (HSTS): On
```

## Step 5: Performance Optimization
```
Under Speed > Optimization:
- Auto Minify: CSS, HTML, JavaScript all ON
- Brotli: On
- Early Hints: On
```

## Step 6: Caching Rules
```
Browser Cache TTL: 4 hours
Cache Level: Standard
Development Mode: Off (turn on only when testing)
```

## Technical Integration

Your server is now configured to:
- ✅ Extract real visitor IPs from Cloudflare headers
- ✅ Verify requests are coming through Cloudflare
- ✅ Apply extra security headers
- ✅ Block direct access when CLOUDFLARE_ONLY=true (bypassing Cloudflare)
- ✅ Reduce rate limits for verified Cloudflare traffic

## Step 7: DNS Records Configuration

Once Cloudflare is active, add these DNS records:
```
A Record: rbxscythe.com → [Your Replit server IP]
A Record: www.rbxscythe.com → [Your Replit server IP]
CNAME Record: * → rbxscythe.com (for subdomains)
```
Make sure the "Proxy status" is **enabled** (orange cloud icon) for all records.

## Production Deployment

To enable full Cloudflare-only mode on your production site:
1. Set environment variable: `CLOUDFLARE_ONLY=true`
2. This will block all direct access and force traffic through Cloudflare
3. Your current production site (rbxscythe.com) shows this is already working!

## Monitoring
Monitor your protection at:
- Cloudflare Analytics dashboard
- Security Events log
- Your server logs will show: `🌤️ Cloudflare request: [Real IP] (Ray: [ID])`

## Emergency Settings (Under Heavy Attack)
If under severe DDoS:
1. Security Level → "I'm Under Attack"
2. Challenge Passage → 5 minutes
3. Enable "Bot Fight Mode"
4. Consider temporarily blocking regions

## Verification
After setup, you should see in your server logs:
```
🌤️ Cloudflare request: 192.168.1.1 (Ray: abc123)
🛡️ Active connections tracked: 0, Suspicious IPs: 0
```

This means Cloudflare is properly forwarding real IPs and your enhanced protection is active.