import { Router } from "express";
import { storage } from "../storage";
import { z } from "zod";

const router = Router();

// Bot configuration schema
const BotConfigSchema = z.object({
  name: z.string().min(1),
  minBetValue: z.number().min(0),
  maxBetValue: z.number().min(0),
  aggressiveness: z.enum(['conservative', 'moderate', 'aggressive']),
  targetGames: z.number().min(1).max(20)
});

// Store active bots
let activeBots: Map<string, any> = new Map();

// Create a test bot user
router.post("/create-bot", async (req, res) => {
  try {
    const config = BotConfigSchema.parse(req.body);
    
    // Create bot user
    const botUser = await storage.createUser({
      username: config.name,
      balance: "100000", // Give bot starting balance
      role: "user"
    });

    // Give bot some test pets
    const testPets = await storage.getAllPets();
    const botPets = testPets.slice(0, 10); // Give bot first 10 pets
    
    for (const pet of botPets) {
      await storage.addPetToUser({
        userId: botUser.id,
        petId: pet.id,
        quantity: 1
      });
    }

    activeBots.set(config.name, {
      user: botUser,
      config,
      isActive: false,
      stats: {
        gamesJoined: 0,
        gamesWon: 0,
        totalValue: 0
      }
    });

    res.json({ 
      success: true, 
      message: "Bot created successfully",
      bot: { name: config.name, id: botUser.id }
    });
  } catch (error: any) {
    console.error("Error creating bot:", error);
    res.status(400).json({ error: error.message || "Failed to create bot" });
  }
});

// Start bot
router.post("/start-bot", async (req, res) => {
  try {
    const { botName } = req.body;
    const bot = activeBots.get(botName);
    
    if (!bot) {
      return res.status(404).json({ error: "Bot not found" });
    }

    bot.isActive = true;
    
    // Start bot behavior simulation
    simulateBotBehavior(botName);
    
    res.json({ 
      success: true, 
      message: "Bot started successfully" 
    });
  } catch (error: any) {
    console.error("Error starting bot:", error);
    res.status(400).json({ error: error.message || "Failed to start bot" });
  }
});

// Stop bot
router.post("/stop-bot", async (req, res) => {
  try {
    const { botName } = req.body;
    const bot = activeBots.get(botName);
    
    if (!bot) {
      return res.status(404).json({ error: "Bot not found" });
    }

    bot.isActive = false;
    
    res.json({ 
      success: true, 
      message: "Bot stopped successfully" 
    });
  } catch (error: any) {
    console.error("Error stopping bot:", error);
    res.status(400).json({ error: error.message || "Failed to stop bot" });
  }
});

// Get bot stats
router.get("/bot-stats/:botName", async (req, res) => {
  try {
    const { botName } = req.params;
    const bot = activeBots.get(botName);
    
    if (!bot) {
      return res.status(404).json({ error: "Bot not found" });
    }
    
    res.json(bot.stats);
  } catch (error: any) {
    console.error("Error getting bot stats:", error);
    res.status(400).json({ error: error.message || "Failed to get bot stats" });
  }
});

// Simulate bot behavior
async function simulateBotBehavior(botName: string) {
  const bot = activeBots.get(botName);
  if (!bot || !bot.isActive) return;

  try {
    // Get available games
    const games = await storage.getCoinflipGames();
    const waitingGames = games.filter(g => g.status === 'waiting');
    
    // Bot decision making based on aggressiveness
    const shouldJoinGame = Math.random() > (bot.config.aggressiveness === 'conservative' ? 0.7 : 
                                           bot.config.aggressiveness === 'moderate' ? 0.5 : 0.3);
    
    if (shouldJoinGame && waitingGames.length > 0) {
      // Join an existing game
      const targetGame = waitingGames[Math.floor(Math.random() * waitingGames.length)];
      const botPets = await storage.getUserPets(bot.user.id);
      
      if (botPets.length > 0) {
        const randomPet = botPets[Math.floor(Math.random() * botPets.length)];
        const petValue = parseInt(randomPet.pet.value);
        
        // Check if pet value is within bot's range
        if (petValue >= bot.config.minBetValue && petValue <= bot.config.maxBetValue) {
          await storage.joinCoinflipGame(targetGame.id, bot.user.id, [randomPet.petId]);
          
          bot.stats.gamesJoined++;
          
          // Simulate game completion with 50/50 chance
          if (Math.random() > 0.5) {
            bot.stats.gamesWon++;
            bot.stats.totalValue += petValue;
          }
        }
      }
    } else {
      // Create a new game
      const botPets = await storage.getUserPets(bot.user.id);
      if (botPets.length > 0) {
        const randomPet = botPets[Math.floor(Math.random() * botPets.length)];
        const petValue = parseInt(randomPet.pet.value);
        
        if (petValue >= bot.config.minBetValue && petValue <= bot.config.maxBetValue) {
          await storage.createCoinflipGame({
            creatorId: bot.user.id,
            creatorSide: Math.random() > 0.5 ? 'heads' : 'tails',
            status: 'waiting'
          }, [randomPet.petId]);
        }
      }
    }
    
    // Continue bot behavior if still active and under target games
    if (bot.isActive && bot.stats.gamesJoined < bot.config.targetGames) {
      setTimeout(() => simulateBotBehavior(botName), 3000 + Math.random() * 2000);
    }
  } catch (error) {
    console.error(`Bot ${botName} error:`, error);
  }
}

// Clean up bots endpoint
router.post("/cleanup-bots", async (req, res) => {
  try {
    activeBots.clear();
    res.json({ success: true, message: "All bots cleaned up" });
  } catch (error: any) {
    console.error("Error cleaning up bots:", error);
    res.status(400).json({ error: error.message || "Failed to cleanup bots" });
  }
});

export default router;