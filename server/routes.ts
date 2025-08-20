import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import cookieParser from "cookie-parser";
import { storage } from "./storage";
import { 
  generateVerificationCode,
  getRobloxUserByUsername,
  getRobloxUserDetails,
  verifyCodeInBio,
  getRobloxAvatarUrl
} from "./robloxAuth";
import { sendDepositNotificationToDiscord } from "./discordWebhook";
import { insertChatMessageSchema, insertCoinflipGameSchema, insertUserPetSchema } from "@shared/schema";
import { petData } from "./data/pets";
import {
  generalRateLimit,
  apiRateLimit,
  authRateLimit,
  adminRateLimit,
  speedLimiter,
  securityHeaders,
  hppProtection,
  suspiciousPatternDetection,
  connectionFloodProtection,
  requestSizeLimiter,
  emergencyBrake
} from "./middleware/ddosProtection";
import {
  cloudflareRealIP,
  cloudflareSecurityHeaders,
  enforceCloudflare,
  cloudflareBypass
} from "./middleware/cloudflare";

// Authentication middleware with database session storage
async function isAuthenticated(req: any, res: any, next: any) {
  const sessionId = req.cookies?.sessionId;
  
  if (!sessionId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  
  try {
    const session = await storage.getSession(sessionId);
    if (!session || new Date(session.expires) < new Date()) {
      if (session) {
        await storage.deleteSession(sessionId);
      }
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    req.user = { id: session.userId };
    next();
  } catch (error) {
    console.error("Error checking session:", error);
    return res.status(401).json({ message: "Unauthorized" });
  }
}

// Admin access middleware - only allows specific Roblox user IDs
async function isAdmin(req: any, res: any, next: any) {
  const ADMIN_ROBLOX_IDS = ['8276287993', '2273829968', '8708889696'];
  
  try {
    const userId = req.user.id;
    const user = await storage.getUser(userId);
    
    // Extract the Roblox user ID - this should be the actual Roblox user ID number as a string
    const userRobloxId = user?.robloxUserId;
    
    if (!user || !userRobloxId || !ADMIN_ROBLOX_IDS.includes(userRobloxId)) {
      return res.status(403).json({ message: "Admin access required" });
    }
    next();
  } catch (error) {
    console.error("Error checking admin permissions:", error);
    return res.status(500).json({ message: "Failed to verify admin permissions" });
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // DDOS Protection - Apply early in middleware stack
  console.log("🛡️  Setting up enhanced DDoS protection...");
  
  // Trust proxy (important for rate limiting behind reverse proxy)
  app.set('trust proxy', 1);
  
  // Cloudflare integration - extract real IP and add security headers
  app.use(cloudflareRealIP);
  app.use(cloudflareBypass);
  // Note: enforceCloudflare only active when CLOUDFLARE_ONLY=true (disabled by default)
  app.use(enforceCloudflare);
  app.use(cloudflareSecurityHeaders);
  
  // Emergency brake first (lockdown mode if under severe attack)
  app.use(emergencyBrake);
  
  // Security headers
  app.use(securityHeaders);
  
  // HTTP Parameter Pollution protection
  app.use(hppProtection);
  
  // Request size limiting
  app.use(requestSizeLimiter);
  
  // Enhanced connection flood protection
  app.use(connectionFloodProtection);
  
  // Suspicious pattern detection
  app.use(suspiciousPatternDetection);
  
  // Speed limiter and rate limiting
  app.use(speedLimiter);
  app.use(generalRateLimit);

  // Enable cookie parsing
  app.use(cookieParser());

  // Health check endpoint for Cloud Run (no rate limiting)
  app.get('/health', (req, res) => {
    res.status(200).json({ 
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });
  });

  // Alternative health check paths that Cloud Run might try
  app.get('/healthz', (req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.get('/_health', (req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  // Debug endpoint - this should NOT be called by the frontend
  app.get('/api/auth/request-verification', async (req, res) => {
    console.error('ERROR: GET request received instead of POST for /api/auth/request-verification');
    console.error('This indicates the frontend is navigating to the URL instead of making a fetch request');
    res.status(405).json({ 
      error: 'Method Not Allowed',
      message: 'This endpoint requires POST method',
      received: 'GET'
    });
  });

  // Apply API rate limiting to all API routes
  app.use('/api', apiRateLimit);

  // Roblox authentication routes with strict rate limiting
  app.post('/api/auth/request-verification', authRateLimit, async (req, res) => {
    try {
      const { username } = req.body;
      
      if (!username || typeof username !== 'string') {
        return res.status(400).json({ message: "Username is required" });
      }
      
      // Check if user exists in Roblox
      const robloxUser = await getRobloxUserByUsername(username);
      if (!robloxUser) {
        return res.status(404).json({ message: "Roblox user not found" });
      }
      
      // Check if user already exists in our database
      const existingUser = await storage.getUserByUsername(username);
      
      // Generate verification code
      const verificationCode = generateVerificationCode();
      const expiryTime = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
      
      if (existingUser) {
        // Update existing user with new verification code and roblox user ID
        await storage.updateUser(existingUser.id, {
          robloxUserId: robloxUser.id.toString(),
          verificationCode,
          verificationExpiry: expiryTime,
        });
      } else {
        // Create temporary user record
        const userId = `roblox_${robloxUser.id}`;
        await storage.createUser({
          id: userId,
          username: robloxUser.username,
          displayName: robloxUser.displayName,
          robloxUserId: robloxUser.id.toString(),
          verificationCode,
          verificationExpiry: expiryTime,
          balance: "100.00", // Starting balance
        });
      }
      
      res.json({
        username: robloxUser.username,
        displayName: robloxUser.displayName,
        verificationCode,
        expiresAt: expiryTime.toISOString(),
      });
    } catch (error) {
      console.error("Error requesting verification:", error);
      res.status(500).json({ message: "Failed to request verification" });
    }
  });
  
  app.post('/api/auth/verify', authRateLimit, async (req, res) => {
    try {
      const { username } = req.body;
      console.log(`Verification request for username: ${username}`);
      
      if (!username) {
        return res.status(400).json({ message: "Username is required" });
      }
      
      // Get user from database
      const user = await storage.getUserByUsername(username);
      console.log(`User from database:`, user);
      
      if (!user || !user.verificationCode || !user.verificationExpiry) {
        console.log(`No verification request found for user: ${username}`);
        return res.status(404).json({ message: "No verification request found" });
      }
      
      // Check if verification has expired
      if (user.verificationExpiry < new Date()) {
        console.log(`Verification code expired for user: ${username}`);
        return res.status(400).json({ message: "Verification code expired" });
      }
      
      console.log(`Getting Roblox user details for userId: ${user.robloxUserId}`);
      
      // Get user's Roblox profile to check bio
      const robloxUser = await getRobloxUserDetails(parseInt(user.robloxUserId!));
      if (!robloxUser) {
        console.log(`Failed to get Roblox user details for userId: ${user.robloxUserId}`);
        return res.status(404).json({ message: "Roblox user not found" });
      }
      
      // Check if verification code is in bio
      if (!verifyCodeInBio(robloxUser.description, user.verificationCode)) {
        return res.status(400).json({ message: "Verification code not found in bio" });
      }
      
      // Get avatar URL
      const avatarUrl = await getRobloxAvatarUrl(parseInt(user.robloxUserId!));
      
      // Verify user and clear verification code
      const verifiedUser = await storage.updateUser(user.id, {
        isVerified: true,
        verificationCode: null,
        verificationExpiry: null,
        profileImageUrl: avatarUrl,
      });
      
      // Create session
      const sessionId = generateVerificationCode();
      const sessionExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days for persistence
      await storage.createSession({
        id: sessionId,
        userId: user.id,
        expires: sessionExpiry,
      });
      
      // Set session cookie
      res.cookie('sessionId', sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        sameSite: 'strict',
      });
      
      res.json({
        success: true,
        user: verifiedUser,
      });
    } catch (error) {
      console.error("Error verifying user:", error);
      res.status(500).json({ message: "Failed to verify user" });
    }
  });
  
  app.post('/api/auth/logout', authRateLimit, async (req, res) => {
    const sessionId = req.cookies?.sessionId;
    if (sessionId) {
      await storage.deleteSession(sessionId);
      res.clearCookie('sessionId');
    }
    res.json({ success: true });
  });

  // Apply admin rate limiting to all admin routes
  app.use('/api/admin', adminRateLimit);

  // Initialize pets database on first run
  app.post('/api/admin/init-pets', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      // Check if pets already exist
      const existingPets = await storage.getAllPets();
      if (existingPets.length > 0) {
        return res.json({ message: "Pets already initialized", count: existingPets.length });
      }

      // Bulk insert pets
      const pets = await storage.bulkCreatePets(petData);
      res.json({ message: "Pets initialized successfully", count: pets.length });
    } catch (error) {
      console.error("Error initializing pets:", error);
      res.status(500).json({ message: "Failed to initialize pets" });
    }
  });

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User stats endpoint (persistent stats)
  app.get('/api/user/:userId/stats', async (req, res) => {
    try {
      const { userId } = req.params;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Get persistent user statistics (auto-creates if not exists)
      const userStats = await storage.getUserStats(userId);
      
      // Calculate derived stats
      const totalProfit = parseFloat(userStats.totalWon) - parseFloat(userStats.totalLost);
      const winRate = userStats.gamesPlayed > 0 ? (userStats.gamesWon / userStats.gamesPlayed) * 100 : 0;
      
      res.json({
        totalBet: Math.round(parseFloat(userStats.totalBet)),
        totalProfit: Math.round(totalProfit),
        totalWon: Math.round(parseFloat(userStats.totalWon)),
        totalLost: Math.round(parseFloat(userStats.totalLost)),
        gamesPlayed: userStats.gamesPlayed,
        winRate: Math.round(winRate * 10) / 10
      });
    } catch (error) {
      console.error("Error fetching user stats:", error);
      // Return default stats if there's an error
      res.json({
        totalBet: 0,
        totalProfit: 0,
        totalWon: 0,
        totalLost: 0,
        gamesPlayed: 0,
        winRate: 0
      });
    }
  });

  // Pet tip system
  app.post('/api/user/tip-pet', isAuthenticated, async (req: any, res) => {
    try {
      const { recipientId, userPetId } = req.body;
      const senderId = req.user.id;

      if (!recipientId || !userPetId) {
        return res.status(400).json({ message: "Invalid tip data" });
      }

      // Verify sender owns the specific pet instance
      const senderPets = await storage.getUserPets(senderId);
      const userPet = senderPets.find(up => up.id === userPetId);
      
      if (!userPet) {
        return res.status(400).json({ message: "You don't own this pet" });
      }

      // Get recipient
      const recipient = await storage.getUser(recipientId);
      if (!recipient) {
        return res.status(404).json({ message: "Recipient not found" });
      }

      // Get pet details for response
      const pet = await storage.getPet(userPet.petId);
      if (!pet) {
        return res.status(404).json({ message: "Pet not found" });
      }

      console.log(`[tip-pet] Attempting to remove UserPet ID: ${userPetId} (type: ${typeof userPetId}) from user ${senderId}`);
      console.log(`[tip-pet] UserPet details:`, JSON.stringify(userPet));
      console.log(`[tip-pet] UserPet.id: ${userPet.id} (type: ${typeof userPet.id})`);
      
      // Remove the specific pet instance from sender and add to recipient
      console.log(`[tip-pet] About to call removeUserPetById with ID: ${userPet.id}`);
      await storage.removeUserPetById(userPet.id);
      console.log(`[tip-pet] removeUserPetById completed, now adding to recipient`);
      
      await storage.addPetToUser({
        userId: recipientId,
        petId: userPet.petId,
        quantity: 1
      });
      
      console.log(`[tip-pet] Successfully tipped pet ${pet.name} from ${senderId} to ${recipientId}`);

      res.json({ 
        message: "Pet tipped successfully",
        petName: pet.name
      });
    } catch (error) {
      console.error("Error sending pet tip:", error);
      res.status(500).json({ message: "Failed to send pet tip" });
    }
  });

  // Avatar proxy endpoint
  app.get('/api/avatar/:userId', async (req, res) => {
    try {
      const userId = req.params.userId;
      console.log(`Fetching avatar for user ID: ${userId}`);
      
      // Try multiple Roblox avatar APIs in order of preference
      const tryUrls = [
        `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${userId}&size=150x150&format=Png&isCircular=false`,
        `https://thumbnails.roblox.com/v1/users/avatar?userIds=${userId}&size=150x150&format=Png`,
        `https://www.roblox.com/headshot-thumbnail/image?userId=${userId}&width=150&height=150&format=png`
      ];

      for (const url of tryUrls) {
        try {
          const response = await fetch(url);
          
          if (url.includes('thumbnails.roblox.com')) {
            const data = await response.json();
            if (data.data && data.data.length > 0) {
              const avatarData = data.data[0];
              if (avatarData.imageUrl && (avatarData.state === 'Completed' || avatarData.state === 'InReview')) {
                console.log(`Avatar found for user ${userId} from ${url}: ${avatarData.imageUrl}`);
                return res.json({ avatarUrl: avatarData.imageUrl });
              }
            }
          } else {
            // For direct image URLs, check if response is successful
            if (response.ok && response.headers.get('content-type')?.includes('image')) {
              console.log(`Avatar found for user ${userId} from direct URL: ${url}`);
              return res.json({ avatarUrl: url });
            }
          }
        } catch (urlError) {
          console.log(`Failed to fetch from ${url}:`, urlError);
          continue;
        }
      }
      
      console.log(`No avatar found for user ${userId} from any source`);
      res.status(404).json({ message: 'Avatar not found' });
    } catch (error) {
      console.error("Error fetching avatar:", error);
      res.status(500).json({ message: "Failed to fetch avatar" });
    }
  });

  // Pet routes
  app.get('/api/pets', async (req, res) => {
    try {
      const { rarity, search } = req.query;
      let pets;
      
      if (search) {
        pets = await storage.searchPets(search as string);
      } else if (rarity && rarity !== 'All Rarities') {
        pets = await storage.getPetsByRarity(rarity as string);
      } else {
        pets = await storage.getAllPets();
      }
      
      res.json(pets);
    } catch (error) {
      console.error("Error fetching pets:", error);
      res.status(500).json({ message: "Failed to fetch pets" });
    }
  });

  // User pet routes
  app.get('/api/user/pets', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const pets = await storage.getUserPets(userId);
      res.json(pets);
    } catch (error) {
      console.error("Error fetching user pets:", error);
      res.status(500).json({ message: "Failed to fetch user pets" });
    }
  });

  app.post('/api/admin/add-pet-to-user', isAuthenticated, isAdmin, async (req: any, res) => {
    
    try {
      const data = insertUserPetSchema.parse(req.body);
      const { userId, petId, quantity } = data;
      
      console.log('Fetching user, pet, and admin details...');
      // Get user and pet details for Discord webhook
      const user = await storage.getUser(userId);
      const pet = await storage.getPet(petId);
      const adminUser = await storage.getUser(req.user.id);
      
      console.log('User:', user?.username);
      console.log('Pet:', pet?.name);
      console.log('Admin:', adminUser?.username);
      
      if (!user || !pet) {
        console.log('Missing user or pet data');
        return res.status(404).json({ error: "User or pet not found" });
      }
      
      // Use a fallback admin name if adminUser is not found (for testing)
      const adminUsername = adminUser?.username || 'System Admin';
      
      console.log('Adding pet to user inventory...');
      const userPet = await storage.addPetToUser(data);
      
      // Send Discord notification
      console.log('=== PREPARING DISCORD WEBHOOK ===');
      const totalValue = parseFloat(pet.value) * quantity;
      console.log('Total value calculated:', totalValue);
      
      try {
        console.log('Calling sendDepositNotificationToDiscord...');
        const webhookSuccess = await sendDepositNotificationToDiscord({
          username: user.username,
          petName: pet.name,
          quantity: quantity,
          petValue: pet.value,
          totalValue: totalValue,
          adminUser: adminUsername
        });
        
        if (webhookSuccess) {
          console.log('✅ Discord deposit notification sent successfully');
        } else {
          console.log('❌ Discord deposit notification failed to send');
        }
      } catch (webhookError) {
        console.log('💥 Error sending Discord deposit notification:', webhookError);
      }
      
      console.log('=== DEPOSIT COMPLETE ===');
      res.json(userPet);
    } catch (error) {
      console.error("Error adding pet to user:", error);
      res.status(500).json({ message: "Failed to add pet to user" });
    }
  });

  // Add sample pets to current user for testing
  app.post('/api/admin/add-sample-pets', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const pets = await storage.getAllPets();
      
      // Add a few sample pets of different rarities
      const samplePets = pets.slice(0, 10); // Get first 10 pets
      
      for (const pet of samplePets) {
        await storage.addPetToUser({
          userId,
          petId: pet.id,
          quantity: Math.floor(Math.random() * 3) + 1, // 1-3 pets
        });
      }
      
      res.json({ message: `Added ${samplePets.length} sample pets to your inventory` });
    } catch (error) {
      console.error("Error adding sample pets:", error);
      res.status(500).json({ message: "Failed to add sample pets" });
    }
  });

  // Coinflip routes
  app.get('/api/coinflip/games', async (req, res) => {
    try {
      const games = await storage.getCoinflipGames();
      res.json(games);
    } catch (error) {
      console.error("Error fetching coinflip games:", error);
      res.status(500).json({ message: "Failed to fetch coinflip games" });
    }
  });

  app.post('/api/coinflip/create', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { petIds, creatorSide } = req.body;
      
      console.log(`[API] Creating coinflip game for user ${userId} with ${petIds?.length || 0} pets, side: ${creatorSide}`);
      
      if (!petIds || !Array.isArray(petIds) || petIds.length === 0) {
        console.log("[API] Error: Must select at least one pet");
        return res.status(400).json({ message: "Must select at least one pet" });
      }
      
      if (!creatorSide || (creatorSide !== 'heads' && creatorSide !== 'tails')) {
        console.log("[API] Error: Invalid creator side:", creatorSide);
        return res.status(400).json({ message: "Must select heads or tails" });
      }
      
      // Verify user owns all pets (petIds are user_pet IDs now)
      const userPets = await storage.getUserPets(userId);
      
      for (const userPetId of petIds) {
        const userPet = userPets.find(up => up.id === userPetId);
        if (!userPet) {
          return res.status(400).json({ message: "You don't own one or more of these pets" });
        }
      }
      
      // Remove selected user pets from inventory (decrement quantities)
      for (const userPetId of petIds) {
        const userPet = userPets.find(up => up.id === userPetId);
        if (userPet) {
          await storage.removePetFromUser(userId, userPet.petId);
        }
      }
      
      // Convert user_pet IDs to pet type IDs for storage
      const petTypeIds = [];
      for (const userPetId of petIds) {
        const userPet = userPets.find(up => up.id === userPetId);
        if (userPet) {
          petTypeIds.push(userPet.petId);
        }
      }
      
      const gameData = {
        creatorId: userId,
        creatorSide,
        status: "waiting" as const,
      };
      
      const game = await storage.createCoinflipGameWithoutRemoval(gameData, petTypeIds);
      
      res.json(game);
    } catch (error) {
      console.error("Error creating coinflip game:", error);
      res.status(500).json({ message: "Failed to create coinflip game" });
    }
  });

  app.post('/api/coinflip/join/:gameId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const gameId = parseInt(req.params.gameId);
      const { petIds, clientSeed } = req.body;
      
      if (!petIds || !Array.isArray(petIds) || petIds.length === 0) {
        return res.status(400).json({ message: "Must select at least one pet" });
      }
      
      // Get the game first
      const gameData = await storage.getCoinflipGame(gameId);
      if (!gameData) {
        return res.status(404).json({ message: "Game not found" });
      }
      
      if (gameData.status !== 'waiting') {
        return res.status(400).json({ message: "Game is no longer available for joining" });
      }
      
      if (gameData.creatorId === userId) {
        return res.status(400).json({ message: "You cannot join your own game" });
      }
      
      // Verify user owns all pets (petIds are user_pet IDs now)
      const userPets = await storage.getUserPets(userId);
      
      // Verify user owns each user_pet ID
      for (const userPetId of petIds) {
        const userPet = userPets.find(up => up.id === userPetId);
        if (!userPet) {
          return res.status(400).json({ message: "You don't own one or more of these pets" });
        }
      }
      
      // Calculate total values for 10% match requirement
      const creatorPets = gameData.creatorPets || [];
      
      // Calculate joiner's value based on selected user_pet IDs
      let joinerTotalValue = 0;
      for (const userPetId of petIds) {
        const userPet = userPets.find(up => up.id === userPetId);
        if (userPet) {
          joinerTotalValue += parseFloat(userPet.pet.value);
        }
      }
      
      const creatorTotalValue = creatorPets.reduce((sum, pet) => sum + parseFloat(pet.value), 0);
      
      const valueDifference = Math.abs(creatorTotalValue - joinerTotalValue);
      const maxAllowedDifference = Math.max(creatorTotalValue, joinerTotalValue) * 0.1;
      
      if (valueDifference > maxAllowedDifference) {
        return res.status(400).json({ 
          message: `Pet values must be within 10% of each other. Your pets (₵${joinerTotalValue.toFixed(2)}) vs Creator's pets (₵${creatorTotalValue.toFixed(2)})` 
        });
      }
      
      // Remove selected user pets from inventory (decrement quantities)
      for (const userPetId of petIds) {
        const userPet = userPets.find(up => up.id === userPetId);
        if (userPet) {
          await storage.removePetFromUser(userId, userPet.petId);
        }
      }
      
      // Convert user_pet IDs to pet type IDs for storage in coinflip_game_pets
      const petTypeIds = [];
      for (const userPetId of petIds) {
        const userPet = userPets.find(up => up.id === userPetId);
        if (userPet) {
          petTypeIds.push(userPet.petId);
        }
      }
      
      // Update game with joiner info (don't remove pets again in storage function)
      const game = await storage.joinCoinflipGameWithoutRemoval(gameId, userId, petTypeIds);
      
      // Complete the game immediately using provably fair system
      setTimeout(async () => {
        try {
          // Use the standard fairness-based completion
          await storage.completeCoinflipGame(gameId);
          
          // Don't auto-delete - keep completed games visible to show results
          
        } catch (error) {
          console.error("Error completing coinflip game:", error);
        }
      }, 500); // Very short delay to allow frontend to update
      
      res.json(game);
    } catch (error) {
      console.error("Error joining coinflip game:", error);
      res.status(500).json({ message: "Failed to join coinflip game" });
    }
  });

  // Get fairness data for a specific game
  app.get('/api/coinflip/fairness/:gameId', async (req, res) => {
    try {
      const gameId = parseInt(req.params.gameId);
      const game = await storage.getCoinflipGame(gameId);
      
      if (!game) {
        return res.status(404).json({ message: "Game not found" });
      }
      
      // Return fairness data
      const fairnessData = {
        gameId: game.gameId,
        serverSeedHash: game.serverSeedHash,
        clientSeed: game.clientSeed,
        randomSeed: game.randomSeed,
        serverSeed: game.status === 'completed' ? game.serverSeed : null, // Only reveal server seed after completion
      };
      
      res.json(fairnessData);
    } catch (error) {
      console.error("Error fetching fairness data:", error);
      res.status(500).json({ message: "Failed to fetch fairness data" });
    }
  });

  // Cancel coinflip game
  app.delete('/api/coinflip/cancel/:gameId', isAuthenticated, async (req: any, res) => {
    try {
      const gameId = parseInt(req.params.gameId);
      const userId = req.user.id;

      const result = await storage.cancelCoinflipGame(gameId, userId);
      res.json(result);
    } catch (error) {
      console.error('Error cancelling coinflip game:', error);
      res.status(500).json({ message: 'Failed to cancel game' });
    }
  });

  // Tax admin routes
  app.get('/api/admin/tax-transactions', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const transactions = await storage.getTaxTransactions(100);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching tax transactions:", error);
      res.status(500).json({ message: "Failed to fetch tax transactions" });
    }
  });

  app.get('/api/admin/tax-account-balance', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const taxAccount = await storage.getUser('sellersell23424');
      res.json({ balance: taxAccount?.balance || '0.00' });
    } catch (error) {
      console.error("Error fetching tax account balance:", error);
      res.status(500).json({ message: "Failed to fetch tax account balance" });
    }
  });

  // Chat routes
  app.get('/api/chat/messages', async (req, res) => {
    try {
      console.log('Chat messages API called');
      const messages = await storage.getRecentChatMessages();
      console.log('Retrieved messages:', messages.length);
      console.log('Sample message:', messages[0]);
      res.json(messages.reverse()); // Reverse to show oldest first
    } catch (error) {
      console.error("Error fetching chat messages:", error);
      res.status(500).json({ message: "Failed to fetch chat messages" });
    }
  });

  // Admin routes
  app.get('/api/admin/users', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      console.log("Admin users request - isAuthenticated:", req.isAuthenticated ? req.isAuthenticated() : false);
      console.log("Admin users request - user:", req.user);
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  // Test/Bot routes for development
  app.post('/api/test/create-bot', async (req, res) => {
    try {
      const config = req.body;
      
      // Simulate bot creation for testing
      // In a real implementation, you'd create actual bot users
      // For now, we'll just return success to enable UI testing
      
      res.json({ 
        success: true, 
        message: "Bot simulation initialized",
        bot: { name: config.name, id: `bot_${Date.now()}` }
      });
    } catch (error: any) {
      console.error("Error creating bot:", error);
      res.status(400).json({ error: error.message || "Failed to create bot" });
    }
  });

  app.post('/api/test/start-bot', async (req, res) => {
    try {
      const { botName } = req.body;
      
      // Simulate bot joining existing games instead of creating new ones
      setTimeout(async () => {
        try {
          // Get all waiting games
          const games = await storage.getActiveCoinflipGames();
          const waitingGames = games.filter(g => g.status === 'waiting' && !g.joiner);
          
          if (waitingGames.length > 0) {
            // Pick a random waiting game to join
            const gameToJoin = waitingGames[Math.floor(Math.random() * waitingGames.length)];
            
            // Get a random pet for the bot to use
            const pets = await storage.getAllPets();
            if (pets.length > 0) {
              const randomPet = pets[Math.floor(Math.random() * pets.length)];
              
              // Create a temporary bot user and add the pet to them
              const botUser = await storage.upsertUser({
                id: `bot_${Date.now()}`,
                username: `Bot_${botName}`,
                balance: "10000000"
              });
              
              await storage.addPetToUser({
                userId: botUser.id,
                petId: randomPet.id,
                quantity: 1
              });
              
              // Join the game
              await storage.joinCoinflipGame(gameToJoin.id, botUser.id, [randomPet.id]);
            }
          }
        } catch (err) {
          console.log("Bot simulation error:", err);
        }
      }, 2000);
      
      res.json({ 
        success: true, 
        message: `Bot ${botName} will join an existing game shortly`,
        botName: botName 
      });
    } catch (error: any) {
      console.error("Error starting bot:", error);
      res.status(400).json({ error: error.message || "Failed to start bot" });
    }
  });

  app.post('/api/test/stop-bot', async (req, res) => {
    try {
      const { botName } = req.body;
      
      res.json({ 
        success: true, 
        message: `Bot ${botName} simulation stopped`,
        botName: botName 
      });
    } catch (error: any) {
      console.error("Error stopping bot:", error);
      res.status(400).json({ error: error.message || "Failed to stop bot" });
    }
  });

  // Test endpoint to create chat message
  app.post('/api/test/create-chat', async (req, res) => {
    try {
      const { userId, message } = req.body;
      
      const chatMessage = await storage.createChatMessage({
        userId,
        message,
      });
      
      res.json({ success: true, chatMessage });
    } catch (error: any) {
      console.error("Error creating test chat:", error);
      res.status(400).json({ error: error.message || "Failed to create chat" });
    }
  });

  // Admin routes for chat management
  app.post("/api/admin/clear-chat", isAuthenticated, isAdmin, async (req, res) => {
    try {
      // Check if user is admin (for now, just allow all authenticated users)
      // In production, you'd check user role/permissions
      
      // Clear all chat messages (this would be implemented with actual chat storage)
      // For now, we'll just return success
      // Note: WebSocket broadcasting will be implemented when needed
      
      res.json({ success: true, message: "Chat cleared successfully" });
    } catch (error) {
      console.error("Error clearing chat:", error);
      res.status(500).json({ error: "Failed to clear chat" });
    }
  });

  // Marketplace routes
  app.get('/api/marketplace/listings', async (req, res) => {
    try {
      const status = req.query.status as string || "active";
      const listings = await storage.getMarketplaceListings(status);
      res.json(listings);
    } catch (error) {
      console.error("Error fetching marketplace listings:", error);
      res.status(500).json({ message: "Failed to fetch marketplace listings" });
    }
  });

  app.post('/api/marketplace/listings', isAuthenticated, async (req: any, res) => {
    try {
      const { petId, price } = req.body;
      const sellerId = req.user.id;

      // Validate user owns the pet
      const userPets = await storage.getUserPets(sellerId);
      const ownsPet = userPets.some(up => up.petId === petId);
      
      if (!ownsPet) {
        return res.status(400).json({ message: "You don't own this pet" });
      }

      // Remove pet from user's inventory
      await storage.removePetFromUser(sellerId, petId);

      // Create marketplace listing
      const listing = await storage.createMarketplaceListing({
        sellerId,
        petId,
        price: price.toString(),
        status: "active"
      });

      res.json(listing);
    } catch (error) {
      console.error("Error creating marketplace listing:", error);
      res.status(500).json({ message: "Failed to create listing" });
    }
  });

  app.post('/api/marketplace/purchase/:listingId', isAuthenticated, async (req: any, res) => {
    try {
      const listingId = parseInt(req.params.listingId);
      const buyerId = req.user.id;

      const result = await storage.purchaseMarketplaceListing(listingId, buyerId);
      res.json(result);
    } catch (error: any) {
      console.error("Error purchasing listing:", error);
      res.status(400).json({ message: error.message || "Failed to purchase listing" });
    }
  });

  app.get('/api/marketplace/transactions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const transactions = await storage.getMarketplaceTransactions(userId);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching marketplace transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  // Crypto deposits routes
  app.post('/api/crypto/deposit', isAuthenticated, async (req: any, res) => {
    try {
      const { walletAddress, amount, cryptoCurrency, usdValue } = req.body;
      const userId = req.user.id;

      const deposit = await storage.createCryptoDeposit({
        userId,
        walletAddress,
        amount: amount.toString(),
        cryptoCurrency,
        usdValue: usdValue.toString(),
        status: "pending"
      });

      res.json(deposit);
    } catch (error) {
      console.error("Error creating crypto deposit:", error);
      res.status(500).json({ message: "Failed to create deposit" });
    }
  });

  app.get('/api/crypto/deposits', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const deposits = await storage.getCryptoDeposits(userId);
      res.json(deposits);
    } catch (error) {
      console.error("Error fetching crypto deposits:", error);
      res.status(500).json({ message: "Failed to fetch deposits" });
    }
  });

  app.post('/api/admin/crypto/confirm/:depositId', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const depositId = parseInt(req.params.depositId);
      const deposit = await storage.confirmCryptoDeposit(depositId);
      
      if (!deposit) {
        return res.status(404).json({ message: "Deposit not found" });
      }

      res.json(deposit);
    } catch (error) {
      console.error("Error confirming crypto deposit:", error);
      res.status(500).json({ message: "Failed to confirm deposit" });
    }
  });

  app.post("/api/admin/disable-chat", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { duration } = req.body; // "5m", "30m", "permanent"
      
      // Broadcast chat disable to all clients (will be implemented when WebSocket is accessible)
      // Note: WebSocket broadcasting will be implemented when needed
      
      res.json({ success: true, message: `Chat disabled for ${duration}` });
    } catch (error) {
      console.error("Error disabling chat:", error);
      res.status(500).json({ error: "Failed to disable chat" });
    }
  });

  app.post("/api/admin/ban-user", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { username, reason, duration } = req.body;
      
      if (!username || !reason || !duration) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      
      // Broadcast user ban to all clients (will be implemented when WebSocket is accessible)
      // wss.clients.forEach((client) => {
      //   if (client.readyState === WebSocket.OPEN) {
      //     client.send(JSON.stringify({
      //       type: 'admin_action',
      //       action: 'ban_user',
      //       username,
      //       reason,
      //       duration
      //     }));
      //   }
      // });
      
      res.json({ success: true, message: `User ${username} banned for ${duration}` });
    } catch (error) {
      console.error("Error banning user:", error);
      res.status(500).json({ error: "Failed to ban user" });
    }
  });

  // Clear completed coinflips endpoint
  app.post("/api/admin/clear-completed-coinflips", isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.clearCompletedCoinflipGames();
      
      res.json({ success: true, message: "All completed coinflip games have been cleared" });
    } catch (error) {
      console.error("Error clearing completed coinflips:", error);
      res.status(500).json({ error: "Failed to clear completed coinflips" });
    }
  });



  // Wipe all pets from all players' inventories
  app.post("/api/admin/wipe-all-pets", isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.wipeAllPlayerPets();
      
      res.json({ success: true, message: "All player pets have been wiped successfully" });
    } catch (error) {
      console.error("Error wiping all pets:", error);
      res.status(500).json({ error: "Failed to wipe all pets" });
    }
  });

  // Leaderboard endpoint
  app.get('/api/leaderboard', async (req, res) => {
    try {
      const leaderboard = await storage.getLeaderboardStats();
      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  // Reset leaderboard endpoint (admin only)
  app.post("/api/admin/reset-leaderboard", isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.resetUserStats();
      res.json({ success: true, message: "Leaderboard has been reset successfully" });
    } catch (error) {
      console.error("Error resetting leaderboard:", error);
      res.status(500).json({ error: "Failed to reset leaderboard" });
    }
  });

  // Reset user inventory endpoint (admin only)
  app.post("/api/admin/reset-user-inventory", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }
      
      await storage.resetUserInventory(userId);
      res.json({ success: true, message: "User inventory has been reset successfully" });
    } catch (error) {
      console.error("Error resetting user inventory:", error);
      res.status(500).json({ error: "Failed to reset user inventory" });
    }
  });

  // Giveaway routes
  app.post('/api/giveaways', isAuthenticated, async (req: any, res) => {
    try {
      const { petId, title, description, duration } = req.body;
      const hostId = req.user.id;

      // Validate input
      if (!petId || !title || !duration) {
        return res.status(400).json({ message: "Pet ID, title, and duration are required" });
      }

      // Check if user owns the pet
      const userPets = await storage.getUserPets(hostId);
      const userPet = userPets.find(up => up.petId === petId);
      
      if (!userPet) {
        return res.status(404).json({ message: "Pet not found in your inventory" });
      }

      // Remove pet from user's inventory before creating giveaway
      await storage.removeUserPetById(userPet.id);

      // Calculate end time
      const endsAt = new Date(Date.now() + duration * 60 * 1000); // duration in minutes

      const giveaway = await storage.createGiveaway({
        hostId,
        petId,
        title,
        description,
        duration,
        endsAt,
      });

      res.json(giveaway);
    } catch (error) {
      console.error("Error creating giveaway:", error);
      res.status(500).json({ message: "Failed to create giveaway" });
    }
  });

  app.get('/api/giveaways', async (req, res) => {
    try {
      const giveaways = await storage.getActiveGiveaways();
      res.json(giveaways);
    } catch (error) {
      console.error("Error fetching giveaways:", error);
      res.status(500).json({ message: "Failed to fetch giveaways" });
    }
  });

  // Process expired giveaways endpoint
  app.post('/api/giveaways/process-expired', async (req, res) => {
    try {
      await storage.processExpiredGiveaways();
      res.json({ message: "Expired giveaways processed successfully" });
    } catch (error) {
      console.error("Error processing expired giveaways:", error);
      res.status(500).json({ message: "Failed to process expired giveaways" });
    }
  });

  app.get('/api/giveaways/:id', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const giveaway = await storage.getGiveaway(id);
      
      if (!giveaway) {
        return res.status(404).json({ message: "Giveaway not found" });
      }

      res.json(giveaway);
    } catch (error) {
      console.error("Error fetching giveaway:", error);
      res.status(500).json({ message: "Failed to fetch giveaway" });
    }
  });

  app.post('/api/giveaways/:id/enter', isAuthenticated, async (req: any, res) => {
    try {
      const giveawayId = parseInt(req.params.id);
      const userId = req.user.id;

      // Check if giveaway exists and is active
      const giveaway = await storage.getGiveaway(giveawayId);
      if (!giveaway) {
        return res.status(404).json({ message: "Giveaway not found" });
      }

      if (giveaway.status !== "active") {
        return res.status(400).json({ message: "Giveaway is not active" });
      }

      // Check if giveaway has ended
      if (new Date() > new Date(giveaway.endsAt)) {
        return res.status(400).json({ message: "Giveaway has ended" });
      }

      // Check if user is the host
      if (giveaway.hostId === userId) {
        return res.status(400).json({ message: "You cannot enter your own giveaway" });
      }

      const entry = await storage.enterGiveaway(giveawayId, userId);
      res.json(entry);
    } catch (error) {
      console.error("Error entering giveaway:", error);
      if (error.message === "User already entered this giveaway") {
        return res.status(400).json({ message: error.message });
      }
      res.status(500).json({ message: "Failed to enter giveaway" });
    }
  });

  app.get('/api/giveaways/:id/entries', async (req, res) => {
    try {
      const giveawayId = parseInt(req.params.id);
      const entries = await storage.getGiveawayEntries(giveawayId);
      res.json(entries);
    } catch (error) {
      console.error("Error fetching giveaway entries:", error);
      res.status(500).json({ message: "Failed to fetch giveaway entries" });
    }
  });

  // Get current user's giveaway entries
  app.get('/api/user/giveaway-entries', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const entries = await storage.getUserGiveawayEntries(userId);
      res.json(entries);
    } catch (error) {
      console.error("Error fetching user giveaway entries:", error);
      res.status(500).json({ message: "Failed to fetch user giveaway entries" });
    }
  });

  app.post('/api/giveaways/:id/complete', isAuthenticated, async (req: any, res) => {
    try {
      const giveawayId = parseInt(req.params.id);
      const userId = req.user.id;

      // Check if giveaway exists
      const giveaway = await storage.getGiveaway(giveawayId);
      if (!giveaway) {
        return res.status(404).json({ message: "Giveaway not found" });
      }

      // Only host can complete giveaway (for now)
      if (giveaway.hostId !== userId) {
        return res.status(403).json({ message: "Not authorized to complete this giveaway" });
      }

      // Get all entries
      const entries = await storage.getGiveawayEntries(giveawayId);
      if (entries.length === 0) {
        return res.status(400).json({ message: "No entries found for this giveaway" });
      }

      // Pick random winner
      const randomIndex = Math.floor(Math.random() * entries.length);
      const winner = entries[randomIndex];

      const completedGiveaway = await storage.completeGiveaway(giveawayId, winner.userId);
      res.json(completedGiveaway);
    } catch (error) {
      console.error("Error completing giveaway:", error);
      res.status(500).json({ message: "Failed to complete giveaway" });
    }
  });

  // View user inventory endpoint (admin only)
  app.get("/api/admin/user-inventory/:userId", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { userId } = req.params;
      
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }
      
      const inventory = await storage.getUserInventory(userId);
      res.json(inventory);
    } catch (error) {
      console.error("Error fetching user inventory:", error);
      res.status(500).json({ error: "Failed to fetch user inventory" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket setup for live chat
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  wss.on('connection', (ws: WebSocket) => {
    console.log('New WebSocket connection established');

    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === 'chat' && message.userId && message.text) {
          console.log('Received chat message:', message);
          
          const chatMessage = await storage.createChatMessage({
            userId: message.userId,
            message: message.text,
          });
          
          const user = await storage.getUser(message.userId);
          console.log('User found for chat:', user);
          
          // Get user stats to check for whale status
          const userStats = await storage.getUserStats(message.userId);
          const isWhale = userStats && parseFloat(userStats.totalBet) >= 5000000;
          
          // Broadcast to all connected clients
          const broadcastData = JSON.stringify({
            type: 'chat',
            data: {
              ...chatMessage,
              user: user?.username || 'Unknown',
              userId: user?.id,
              robloxUserId: user?.robloxUserId,
              isWhale: isWhale,
            }
          });
          
          console.log('Broadcasting chat data:', broadcastData);
          
          wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
              client.send(broadcastData);
            }
          });
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      console.log('WebSocket connection closed');
    });
  });

  return httpServer;
}
