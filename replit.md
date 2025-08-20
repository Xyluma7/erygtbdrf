# Overview

RbxScythe is a Roblox Grow A Garden pet gambling platform. It enables users to bet their Grow A Garden pets in coinflip games and engage in live chat. The platform features a web interface for managing pet collections, placing bets using real Grow A Garden pet values, and communicating in real-time. Key capabilities include user authentication, pet management with rarity-based value systems, real-time gaming mechanics with a 10% value matching requirement, and administrative tools for ecosystem management.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Technology Stack**: React with TypeScript, Vite, Wouter Router.
- **Styling**: Tailwind CSS and Shadcn/UI for consistent design.
- **Data Management**: TanStack Query for API calls and real-time data sync.
- **Theming**: Custom dark theme with specific brand colors (cyan, purple, pink gradient).

## Backend Architecture
- **Technology Stack**: Express.js with TypeScript.
- **Communication**: WebSocket integration for real-time chat and game updates.
- **Session Management**: Secure session handling with PostgreSQL storage.
- **API Design**: Modular route system with authentication middleware.
- **Admin Security**: Restricted to specific Roblox User IDs (8276287993, 2273829968, 8708889696) with proper validation.

## Database Layer
- **Database**: PostgreSQL with Drizzle ORM, hosted on Neon Database.
- **Schema**: Includes tables for Users (balance, profile), Pets (rarity, value), UserPets (ownership), CoinflipGames (game state), ChatMessages (history), Sessions (authentication), and TaxTransactions.

## Authentication System
- **Integration**: Replit Auth using OAuth and OpenID Connect via Passport.js.
- **Security**: Session-based with HTTP-only cookies and CSRF protection.
- **Access Control**: Middleware-based protection for authenticated endpoints.

## Real-time Features
- **Core**: WebSocket server for bidirectional communication.
- **Functionality**: Event broadcasting for game results and chat, with connection management.

## Data Management
- **Pet Valuation**: Dynamic pricing based on rarity (Common to Prismatic).
- **Financials**: User balance tracking with decimal precision.
- **Game State**: Atomic operations for coinflip game creation and completion.
- **Inventory**: Many-to-many relationship for user-pet ownership.
- **Taxation**: Flat 10% tax on coinflip winners with 5+ pets, managed via dedicated tax account ("sellersell23424") with Discord notifications.
- **Statistics**: Persistent user statistics are tracked independently of game records.

## Security Considerations
- **Configuration**: Environment variables for sensitive data.
- **Network**: CORS protection for allowed origins.
- **Validation**: Zod schema validation for all API inputs.
- **Database Security**: Parameterized queries via Drizzle ORM.
- **DDoS Protection**: Multi-layered enterprise-level protection with rate limiting, connection flood protection, suspicious pattern detection, and emergency lockdown features.

## DDoS Protection System
- **Rate Limiting**: General (80 req/min), API (60 req/min), Auth (5 req/15min), Admin (10 req/15min)
- **Connection Limits**: 5 concurrent connections per IP, 2 for suspicious IPs
- **Security Headers**: Helmet middleware with CSP, HSTS, and other protections
- **HTTP Parameter Pollution**: HPP protection against parameter pollution attacks
- **Request Size Limiting**: 1MB maximum request size
- **Speed Limiting**: Progressive delays when approaching rate limits
- **Emergency Brake**: Automatic lockdown when >20 suspicious IPs detected
- **Smart Tracking**: Automatic marking and longer penalties for repeat attackers
- **Status**: Successfully blocking DDoS attacks on production site (rbxscythe.com) as of August 14, 2025
- **Cloudflare Integration**: Full integration with real IP extraction, security headers, and edge protection
- **Production Security**: Cloudflare-only mode active, blocking all direct access attempts
- **Nameservers**: aarav.ns.cloudflare.com and elly.ns.cloudflare.com configured for rbxscythe.com

# External Dependencies

## Core Technologies
- **Neon Database**: Serverless PostgreSQL hosting.
- **Replit Authentication**: OAuth provider for user authentication.
- **Google Cloud Storage**: For pet images and static assets.
- **Discord Webhooks**: For real-time tax notifications and admin deposit logging.

## Development & Build Tools
- **Vite**: Frontend build tool.
- **Drizzle Kit**: Database migration and schema management.
- **TypeScript Compiler**: For type checking and compilation.

## UI & Design Libraries
- **Radix UI Primitives**: Unstyled, accessible UI components.
- **Tailwind CSS**: Utility-first CSS framework.
- **Lucide Icons**: Icon system.

## State Management & API
- **TanStack Query**: Server state management.
- **WebSocket (ws)**: For real-time communication.

## File Upload & Media
- **Uppy**: File upload handling.
- **AWS S3 Integration**: For file storage and CDN delivery.

## Utility Libraries
- **Zod**: Runtime type validation.
- **React Hook Form**: Form state management.
- **Memoizee**: Function memoization.
- **Class Variance Authority**: For type-safe component variants.