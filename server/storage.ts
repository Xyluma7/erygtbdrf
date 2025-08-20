import {
  users,
  pets,
  userPets,
  coinflipGames,
  coinflipGamePets,
  chatMessages,
  userSessions,
  taxTransactions,
  userStats,
  marketplaceListings,
  cryptoDeposits,
  marketplaceTransactions,
  giveaways,
  giveawayEntries,
  type User,
  type UpsertUser,
  type Pet,
  type InsertPet,
  type UserPet,
  type InsertUserPet,
  type CoinflipGame,
  type InsertCoinflipGame,
  type CoinflipGamePet,
  type InsertCoinflipGamePet,
  type ChatMessage,
  type InsertChatMessage,
  type UserSession,
  type InsertUserSession,
  type TaxTransaction,
  type InsertTaxTransaction,
  type UserStats,
  type InsertUserStats,
  type MarketplaceListing,
  type InsertMarketplaceListing,
  type CryptoDeposit,
  type InsertCryptoDeposit,
  type MarketplaceTransaction,
  type InsertMarketplaceTransaction,
  type Giveaway,
  type InsertGiveaway,
  type GiveawayEntry,
  type InsertGiveawayEntry,
  type UserPetWithPet,
  type ChatMessageWithUser,
  type CoinflipGameWithUsers,
  type MarketplaceListingWithDetails,
  type CryptoDepositWithUser,
  type MarketplaceTransactionWithDetails,
  type GiveawayWithDetails,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, ilike, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByRobloxId(robloxUserId: string): Promise<User | undefined>;
  createUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<UpsertUser>): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Pet operations
  getAllPets(): Promise<Pet[]>;
  getPet(id: number): Promise<Pet | undefined>;
  getPetsByRarity(rarity: string): Promise<Pet[]>;
  searchPets(query: string): Promise<Pet[]>;
  createPet(pet: InsertPet): Promise<Pet>;
  bulkCreatePets(pets: InsertPet[]): Promise<Pet[]>;
  
  // User pet operations
  getUserPets(userId: string): Promise<UserPetWithPet[]>;
  addPetToUser(data: InsertUserPet): Promise<UserPet>;
  removePetFromUser(userId: string, petId: number): Promise<void>;
  removeUserPetById(userPetId: number): Promise<void>;
  
  // Coinflip operations
  createCoinflipGame(game: InsertCoinflipGame, petIds: number[]): Promise<CoinflipGame>;
  joinCoinflipGame(gameId: number, joinerId: string, petIds: number[]): Promise<CoinflipGame>;
  completeCoinflipGame(gameId: number, result: string, winnerId: string): Promise<CoinflipGame>;
  getActiveCoinflipGames(): Promise<CoinflipGameWithUsers[]>;
  getCoinflipGame(gameId: number): Promise<CoinflipGameWithUsers | undefined>;
  getCoinflipGames(): Promise<CoinflipGameWithUsers[]>;
  clearCompletedCoinflipGames(): Promise<void>;
  
  // Coinflip game pets operations
  addPetToCoinflipGame(gamePet: InsertCoinflipGamePet): Promise<CoinflipGamePet>;
  getCoinflipGamePets(gameId: number): Promise<CoinflipGamePet[]>;
  
  // Chat operations
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getRecentChatMessages(limit?: number): Promise<ChatMessageWithUser[]>;
  
  // Session operations
  createSession(session: InsertUserSession): Promise<UserSession>;
  getSession(sessionId: string): Promise<UserSession | undefined>;
  deleteSession(sessionId: string): Promise<void>;
  
  // User stats operations (persistent)
  getUserStats(userId: string): Promise<UserStats>;
  createUserStats(stats: InsertUserStats): Promise<UserStats>;
  updateUserStats(userId: string, updates: Partial<InsertUserStats>): Promise<void>;
  incrementUserStats(userId: string, data: {
    bet?: number;
    won?: number; 
    lost?: number;
    gamesPlayed?: number;
    gamesWon?: number;
  }): Promise<void>;
  
  // Legacy coinflip stats (calculated from games)
  getUserCoinflipStats(userId: string): Promise<{
    totalBet: number;
    totalProfit: number;
    totalWon: number;
    totalLost: number;
    gamesPlayed: number;
    winRate: number;
  }>;
  
  // Admin operations
  getAllUsers(): Promise<User[]>;
  setUserBalance(userId: string, newBalance: string): Promise<User | undefined>;
  updateUserBalance(userId: string, amount: string): Promise<User | undefined>;
  resetUserInventory(userId: string): Promise<void>;
  getUserInventory(userId: string): Promise<UserPetWithPet[]>;
  
  // Tax operations
  createTaxTransaction(transaction: InsertTaxTransaction): Promise<TaxTransaction>;
  getTaxTransactions(limit?: number): Promise<TaxTransaction[]>;
  addTaxToAccount(amount: string): Promise<User | undefined>;
  
  // Marketplace operations
  createMarketplaceListing(listing: InsertMarketplaceListing): Promise<MarketplaceListing>;
  getMarketplaceListings(status?: string): Promise<MarketplaceListingWithDetails[]>;
  getMarketplaceListing(id: number): Promise<MarketplaceListingWithDetails | undefined>;
  updateMarketplaceListing(id: number, updates: Partial<MarketplaceListing>): Promise<MarketplaceListing | undefined>;
  purchaseMarketplaceListing(listingId: number, buyerId: string): Promise<{ listing: MarketplaceListing; transaction: MarketplaceTransaction }>;
  
  // Crypto deposits operations
  createCryptoDeposit(deposit: InsertCryptoDeposit): Promise<CryptoDeposit>;
  getCryptoDeposits(userId: string): Promise<CryptoDeposit[]>;
  updateCryptoDeposit(id: number, updates: Partial<CryptoDeposit>): Promise<CryptoDeposit | undefined>;
  confirmCryptoDeposit(id: number): Promise<CryptoDeposit | undefined>;
  
  // Marketplace transactions
  getMarketplaceTransactions(userId?: string): Promise<MarketplaceTransactionWithDetails[]>;
  createMarketplaceTransaction(transaction: InsertMarketplaceTransaction): Promise<MarketplaceTransaction>;
  
  // Giveaway operations
  createGiveaway(giveaway: InsertGiveaway): Promise<Giveaway>;
  getActiveGiveaways(): Promise<GiveawayWithDetails[]>;
  getGiveaway(id: number): Promise<GiveawayWithDetails | undefined>;
  enterGiveaway(giveawayId: number, userId: string): Promise<GiveawayEntry>;
  completeGiveaway(giveawayId: number, winnerId: string): Promise<Giveaway>;
  getGiveawayEntries(giveawayId: number): Promise<GiveawayEntry[]>;
  hasUserEnteredGiveaway(giveawayId: number, userId: string): Promise<boolean>;
  processExpiredGiveaways(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUserByRobloxId(robloxUserId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.robloxUserId, robloxUserId));
    return user;
  }

  async createUser(userData: UpsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<UpsertUser>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async setUserBalance(userId: string, newBalance: string): Promise<User | undefined> {
    const [updated] = await db
      .update(users)
      .set({ balance: newBalance })
      .where(eq(users.id, userId))
      .returning();
    return updated;
  }

  // Pet operations
  async getAllPets(): Promise<Pet[]> {
    return await db.select().from(pets).orderBy(desc(pets.value));
  }

  async getPet(id: number): Promise<Pet | undefined> {
    const [pet] = await db.select().from(pets).where(eq(pets.id, id));
    return pet;
  }

  async getPetsByRarity(rarity: string): Promise<Pet[]> {
    return await db.select().from(pets).where(eq(pets.rarity, rarity)).orderBy(desc(pets.value));
  }

  async searchPets(query: string): Promise<Pet[]> {
    return await db
      .select()
      .from(pets)
      .where(ilike(pets.name, `%${query}%`))
      .orderBy(desc(pets.value));
  }

  async createPet(pet: InsertPet): Promise<Pet> {
    const [created] = await db.insert(pets).values(pet).returning();
    return created;
  }

  async bulkCreatePets(petsData: InsertPet[]): Promise<Pet[]> {
    return await db.insert(pets).values(petsData).returning();
  }

  // User pet operations - returns individual pets instead of quantities
  async getUserPets(userId: string): Promise<UserPetWithPet[]> {
    const userPetsData = await db
      .select({
        id: userPets.id,
        userId: userPets.userId,
        petId: userPets.petId,
        quantity: userPets.quantity,
        obtainedAt: userPets.obtainedAt,
        pet: pets,
      })
      .from(userPets)
      .innerJoin(pets, eq(userPets.petId, pets.id))
      .where(eq(userPets.userId, userId))
      .orderBy(desc(pets.value));

    // Expand pets with quantity > 1 into individual entries
    const expandedPets: UserPetWithPet[] = [];
    for (const userPet of userPetsData) {
      for (let i = 0; i < (userPet.quantity || 1); i++) {
        expandedPets.push({
          ...userPet,
          id: userPet.id + i * 1000000, // Create unique IDs for each individual pet
          quantity: 1, // Each entry represents 1 pet
        });
      }
    }
    
    return expandedPets;
  }

  async addPetToUser(data: InsertUserPet): Promise<UserPet> {
    // Check if user already has this pet
    const [existing] = await db
      .select()
      .from(userPets)
      .where(and(eq(userPets.userId, data.userId), eq(userPets.petId, data.petId)));

    if (existing) {
      // Update quantity
      const [updated] = await db
        .update(userPets)
        .set({ quantity: sql`${userPets.quantity} + ${data.quantity || 1}` })
        .where(eq(userPets.id, existing.id))
        .returning();
      return updated;
    } else {
      // Create new entry
      const [created] = await db.insert(userPets).values(data).returning();
      return created;
    }
  }

  async removePetFromUser(userId: string, petId: number): Promise<void> {
    const [existing] = await db
      .select()
      .from(userPets)
      .where(and(eq(userPets.userId, userId), eq(userPets.petId, petId)));

    if (existing) {
      if (existing.quantity && existing.quantity > 1) {
        // Decrease quantity
        await db
          .update(userPets)
          .set({ quantity: sql`${userPets.quantity} - 1` })
          .where(eq(userPets.id, existing.id));
      } else {
        // Remove entry
        await db.delete(userPets).where(eq(userPets.id, existing.id));
      }
    }
  }

  async removeUserPetById(userPetId: number): Promise<void> {
    console.log(`[removeUserPetById] Attempting to remove UserPet with ID: ${userPetId} (type: ${typeof userPetId})`);
    
    // Extract the real database ID from the expanded ID
    // Expanded IDs are created as: realId + i * 1000000
    // So we need to get realId = expandedId % 1000000
    const realPetId = userPetId % 1000000;
    console.log(`[removeUserPetById] Extracted real database ID: ${realPetId} from expanded ID: ${userPetId}`);
    
    if (isNaN(realPetId)) {
      console.log(`[removeUserPetById] Invalid pet ID: ${userPetId}`);
      throw new Error(`Invalid pet ID: ${userPetId}`);
    }
    
    // First check if the pet exists
    const [existing] = await db.select().from(userPets).where(eq(userPets.id, realPetId));
    console.log(`[removeUserPetById] Query executed for real ID ${realPetId}, found:`, existing ? 'YES' : 'NO');
    
    if (!existing) {
      console.log(`[removeUserPetById] No UserPet found with ID: ${realPetId}`);
      throw new Error(`UserPet with ID ${realPetId} not found`);
    }
    
    console.log(`[removeUserPetById] Found UserPet: ${JSON.stringify(existing)}`);
    
    // Decrease quantity if > 1, otherwise delete the record
    if (existing.quantity && existing.quantity > 1) {
      console.log(`[removeUserPetById] Decreasing quantity from ${existing.quantity} to ${existing.quantity - 1}`);
      await db
        .update(userPets)
        .set({ quantity: sql`${userPets.quantity} - 1` })
        .where(eq(userPets.id, realPetId));
    } else {
      console.log(`[removeUserPetById] Deleting UserPet record completely`);
      await db.delete(userPets).where(eq(userPets.id, realPetId));
    }
    
    console.log(`[removeUserPetById] Successfully processed UserPet with ID: ${realPetId}`);
  }

  // Coinflip operations  
  async createCoinflipGame(game: InsertCoinflipGame, petIds: number[]): Promise<CoinflipGame> {
    const { createFairnessData } = await import('./fairness');
    
    // Remove pets from user's inventory first
    for (const petId of petIds) {
      await this.removePetFromUser(game.creatorId, petId);
    }
    
    // Generate fairness data for the game
    const fairnessData = createFairnessData();
    
    // Create the game with total pets count and fairness data
    const gameData = {
      ...game,
      totalPets: petIds.length,
      gameId: fairnessData.gameId,
      serverSeed: fairnessData.serverSeed,
      serverSeedHash: fairnessData.serverSeedHash,
    };
    const [created] = await db.insert(coinflipGames).values(gameData).returning();
    
    // Add pets to the game
    for (const petId of petIds) {
      await this.addPetToCoinflipGame({
        gameId: created.id,
        petId: petId,
        userId: game.creatorId,
        side: "creator",
      });
    }
    
    // Send Discord notification for game creation
    try {
      console.log(`[createCoinflipGame] Sending Discord notification for new game ${created.id}`);
      // Calculate total value of pets in the game
      let totalValue = 0;
      for (const petId of petIds) {
        const pet = await this.getPet(petId);
        if (pet) {
          totalValue += parseFloat(pet.value);
        }
      }
      
      const creator = await this.getUser(game.creatorId);
      const { sendCoinflipStartNotification } = await import('./discordWebhook');
      
      console.log(`[createCoinflipGame] Game ${created.id} details - Creator: ${creator?.username || game.creatorId}, Total Value: ${totalValue}, Pets: ${petIds.length}`);
      
      await sendCoinflipStartNotification({
        gameId: created.id,
        creator: creator?.username || game.creatorId,
        totalValue: totalValue.toFixed(2),
        totalPets: petIds.length,
        createdAt: new Date().toISOString(),
      });
      
      console.log(`[createCoinflipGame] Discord notification sent successfully for game ${created.id}`);
    } catch (error) {
      console.error('[createCoinflipGame] Failed to send coinflip start notification:', error);
    }
    
    return created;
  }

  async createCoinflipGameWithoutRemoval(game: InsertCoinflipGame, petIds: number[]): Promise<CoinflipGame> {
    // Import fairness functions
    const { generateServerSeed, generateGameId, generateServerSeedHash } = await import('./fairness');
    
    // Generate fairness data
    const gameId = generateGameId();
    const serverSeed = generateServerSeed();
    const serverSeedHash = generateServerSeedHash(serverSeed);
    
    // Create the game with total pets count and fairness data
    const gameData = {
      ...game,
      totalPets: petIds.length,
      gameId,
      serverSeed,
      serverSeedHash,
    };
    const [created] = await db.insert(coinflipGames).values(gameData).returning();
    
    // Add pets to the game
    for (const petId of petIds) {
      await this.addPetToCoinflipGame({
        gameId: created.id,
        petId: petId,
        userId: game.creatorId,
        side: "creator",
      });
    }
    
    // Send Discord notification for game creation
    try {
      console.log(`Sending Discord notification for new game ${created.id}`);
      // Calculate total value of pets in the game
      let totalValue = 0;
      for (const petId of petIds) {
        const pet = await this.getPet(petId);
        if (pet) {
          totalValue += parseFloat(pet.value);
        }
      }
      
      const creator = await this.getUser(game.creatorId);
      const { sendCoinflipStartNotification } = await import('./discordWebhook');
      
      console.log(`Game ${created.id} details - Creator: ${creator?.username || game.creatorId}, Total Value: ${totalValue}, Pets: ${petIds.length}`);
      
      await sendCoinflipStartNotification({
        gameId: created.id,
        creator: creator?.username || game.creatorId,
        totalValue: totalValue.toFixed(2),
        totalPets: petIds.length,
        createdAt: new Date().toISOString(),
      });
      
      console.log(`Discord notification sent successfully for game ${created.id}`);
    } catch (error) {
      console.error('Failed to send coinflip start notification:', error);
    }
    
    return created;
  }

  async joinCoinflipGame(gameId: number, joinerId: string, petIds: number[], clientSeed?: string): Promise<CoinflipGame> {
    const { generateClientSeed } = await import('./fairness');
    
    // Remove pets from joiner's inventory first
    for (const petId of petIds) {
      await this.removePetFromUser(joinerId, petId);
    }
    
    // Update total pets count in the game and set client seed
    const game = await db.select().from(coinflipGames).where(eq(coinflipGames.id, gameId)).then(rows => rows[0]);
    if (!game) throw new Error("Game not found");
    
    const newTotalPets = game.totalPets + petIds.length;
    const finalClientSeed = clientSeed || generateClientSeed();
    
    const [updated] = await db
      .update(coinflipGames)
      .set({ 
        joinerId, 
        status: "active", 
        totalPets: newTotalPets,
        clientSeed: finalClientSeed
      })
      .where(eq(coinflipGames.id, gameId))
      .returning();
    
    // Add pets to the game
    for (const petId of petIds) {
      await this.addPetToCoinflipGame({
        gameId: gameId,
        petId: petId,
        userId: joinerId,
        side: "joiner",
      });
    }
    
    return updated;
  }

  async joinCoinflipGameWithoutRemoval(gameId: number, joinerId: string, petIds: number[], clientSeed?: string): Promise<CoinflipGame> {
    const { generateClientSeed } = await import('./fairness');
    
    // Update total pets count in the game and set client seed
    const game = await db.select().from(coinflipGames).where(eq(coinflipGames.id, gameId)).then(rows => rows[0]);
    if (!game) throw new Error("Game not found");
    
    const newTotalPets = game.totalPets + petIds.length;
    const finalClientSeed = clientSeed || generateClientSeed();
    
    const [updated] = await db
      .update(coinflipGames)
      .set({ 
        joinerId, 
        status: "active", 
        totalPets: newTotalPets,
        clientSeed: finalClientSeed
      })
      .where(eq(coinflipGames.id, gameId))
      .returning();
    
    // Add pets to the game
    for (const petId of petIds) {
      await this.addPetToCoinflipGame({
        gameId: gameId,
        petId: petId,
        userId: joinerId,
        side: "joiner",
      });
    }
    
    return updated;
  }

  async completeCoinflipGame(gameId: number): Promise<CoinflipGame> {
    const { completeFairnessData, getCoinflipResult } = await import('./fairness');
    
    // Get game data to check total pets for tax logic
    const game = await this.getCoinflipGame(gameId);
    if (!game) throw new Error("Game not found");
    
    // Complete fairness calculation and determine result
    const fairnessData = {
      gameId: game.gameId,
      serverSeed: game.serverSeed,
      serverSeedHash: game.serverSeedHash,
      clientSeed: game.clientSeed,
    };
    
    const completedFairness = completeFairnessData(fairnessData, game.clientSeed);
    const result = completedFairness.result;
    
    // Determine winner based on cryptographic result and creator's choice
    const winnerId = (result === game.creatorSide) ? game.creatorId : game.joinerId!;
    
    // Get all pets from the game
    const gamePets = await this.getCoinflipGamePets(gameId);
    
    // Give all pets to the winner first
    for (const gamePet of gamePets) {
      await this.addPetToUser({
        userId: winnerId,
        petId: gamePet.petId,
        quantity: 1,
      });
    }
    
    // Enhanced Tax logic: value-based taxation system
    // Calculate total value of all pets in the game - need to fetch pet details
    let totalGameValue = 0;
    for (const gamePet of gamePets) {
      const pet = await this.getPet(gamePet.petId);
      if (pet) {
        totalGameValue += parseFloat(pet.value);
      }
    }
    
    // Determine taxation based on total game value - ALL taxation requires 5+ pets
    let shouldTax = false;
    let targetTaxValue = 0;
    let taxRate = 0;
    let taxMessage = "";
    
    // Only tax if there are 5+ pets in the flip
    if (game.totalPets >= 5) {
      shouldTax = true;
      // Flat 10% tax for all flips regardless of value
      taxRate = 0.10;
      targetTaxValue = totalGameValue * 0.10;
      taxMessage = `flip with ${game.totalPets} pets ($${totalGameValue.toFixed(0)})`;
    }
    
    if (shouldTax && targetTaxValue > 0) {
      // Only tax pets from this specific coinflip, not from user's entire inventory
      // Create array of pets that were won in this specific game
      const gameWonPets = [];
      for (const gamePet of gamePets) {
        const pet = await this.getPet(gamePet.petId);
        if (pet) {
          gameWonPets.push({
            petId: gamePet.petId,
            pet: pet,
          });
        }
      }
      
      // Tax the least valuable pets first (smaller value pets) from ONLY the won pets
      const sortedPets = gameWonPets.sort((a, b) => parseFloat(a.pet.value) - parseFloat(b.pet.value));
      
      const taxedPets = [];
      let currentTaxValue = 0;
      
      // Tax pets until we reach the target tax value
      for (let i = 0; i < sortedPets.length && currentTaxValue < targetTaxValue; i++) {
        const petToTax = sortedPets[i];
        const petValue = parseFloat(petToTax.pet.value);
        
        // Add this pet to tax if it helps us reach closer to target
        currentTaxValue += petValue;
        
        // Remove pet from winner
        await this.removePetFromUser(winnerId, petToTax.petId);
        
        // Add pet to tax account
        await this.addPetToUser({
          userId: 'test_1754530395721',
          petId: petToTax.petId,
          quantity: 1,
        });
        
        // Create tax transaction record
        await this.createTaxTransaction({
          gameId,
          petId: petToTax.petId,
          petName: petToTax.pet.name,
          petValue: petToTax.pet.value,
          taxAmount: petToTax.pet.value, // Full pet value since we're taking the whole pet
          taxRate: (taxRate * 100).toString(),
          fromUserId: winnerId,
          toUserId: 'test_1754530395721',
          discordSent: false,
        });
        
        taxedPets.push(petToTax);
      }
      
      // Send Discord notification if any pets were taxed
      if (taxedPets.length > 0) {
        const { sendTaxNotificationToDiscord } = await import('./discordWebhook');
        const winnerUser = await this.getUser(winnerId);
        const totalTaxValue = taxedPets.reduce((sum, pet) => sum + parseFloat(pet.pet.value), 0);
        
        await sendTaxNotificationToDiscord({
          petName: `${taxedPets.length} pets (${taxMessage})`,
          petValue: totalGameValue.toFixed(2),
          taxAmount: totalTaxValue.toFixed(2),
          taxRate: Math.round(taxRate * 100),
          fromUser: winnerUser?.username || winnerId,
          gameId: gameId,
        });
      }
    }

    const [updated] = await db
      .update(coinflipGames)
      .set({ 
        result, 
        winnerId, 
        status: "completed", 
        completedAt: new Date(),
        clientSeed: completedFairness.clientSeed,
        randomSeed: completedFairness.randomSeed
      })
      .where(eq(coinflipGames.id, gameId))
      .returning();

    // Update persistent user statistics for both players
    try {
      const loserId = winnerId === game.creatorId ? game.joinerId! : game.creatorId;
      const playerBetValue = totalGameValue / 2; // Each player bet half the total value

      // Update winner stats
      await this.incrementUserStats(winnerId, {
        bet: playerBetValue,
        won: totalGameValue, // Winner gets the full pot
        gamesPlayed: 1,
        gamesWon: 1
      });

      // Update loser stats
      await this.incrementUserStats(loserId, {
        bet: playerBetValue,
        lost: playerBetValue, // Loser loses their bet
        gamesPlayed: 1
      });

      console.log(`Updated persistent stats: Winner ${winnerId} won ₵${totalGameValue}, Loser ${loserId} lost ₵${playerBetValue}`);
    } catch (error) {
      console.error('Failed to update persistent user stats:', error);
    }

    // Send Discord notification for game completion
    try {
      const winnerUser = await this.getUser(winnerId);
      const loserUser = await this.getUser(winnerId === game.creatorId ? game.joinerId! : game.creatorId);
      const { sendCoinflipCompletedNotification } = await import('./discordWebhook');
      
      await sendCoinflipCompletedNotification({
        gameId: gameId,
        winner: winnerUser?.username || winnerId,
        loser: loserUser?.username || 'Unknown',
        totalValue: totalGameValue.toFixed(2),
        totalPets: game.totalPets,
        result: result,
        completedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Failed to send coinflip completion notification:', error);
    }

    return updated;
  }

  async getCoinflipGames(): Promise<CoinflipGameWithUsers[]> {
    const games = await db
      .select()
      .from(coinflipGames)
      .orderBy(desc(coinflipGames.createdAt));

    const gamesWithUsers = [];
    for (const game of games) {
      const creator = await this.getUser(game.creatorId);
      const joiner = game.joinerId ? await this.getUser(game.joinerId) : undefined;
      const winner = game.winnerId ? await this.getUser(game.winnerId) : undefined;
      
      // Get pets for this game
      const gamePets = await this.getCoinflipGamePets(game.id);
      const creatorPets = [];
      const joinerPets = [];
      
      for (const gamePet of gamePets) {
        const pet = await this.getPet(gamePet.petId);
        if (pet) {
          if (gamePet.side === "creator") {
            creatorPets.push(pet);
          } else {
            joinerPets.push(pet);
          }
        }
      }
      
      if (creator) {
        gamesWithUsers.push({
          ...game,
          creator,
          joiner,
          winner,
          creatorPets,
          joinerPets,
        });
      }
    }

    return gamesWithUsers as CoinflipGameWithUsers[];
  }

  async getActiveCoinflipGames(): Promise<CoinflipGameWithUsers[]> {
    const games = await db
      .select()
      .from(coinflipGames)
      .where(or(eq(coinflipGames.status, "waiting"), eq(coinflipGames.status, "active")))
      .orderBy(desc(coinflipGames.createdAt));

    const gamesWithUsers = [];
    for (const game of games) {
      const creator = await this.getUser(game.creatorId);
      const joiner = game.joinerId ? await this.getUser(game.joinerId) : undefined;
      const winner = game.winnerId ? await this.getUser(game.winnerId) : undefined;
      
      // Get pets for this game
      const gamePets = await this.getCoinflipGamePets(game.id);
      const creatorPets = [];
      const joinerPets = [];
      
      for (const gamePet of gamePets) {
        const pet = await this.getPet(gamePet.petId);
        if (pet) {
          if (gamePet.side === "creator") {
            creatorPets.push(pet);
          } else {
            joinerPets.push(pet);
          }
        }
      }
      
      if (creator) {
        gamesWithUsers.push({
          ...game,
          creator,
          joiner,
          winner,
          creatorPets,
          joinerPets,
        });
      }
    }

    return gamesWithUsers as CoinflipGameWithUsers[];
  }

  async addPetToCoinflipGame(gamePet: InsertCoinflipGamePet): Promise<CoinflipGamePet> {
    const [newGamePet] = await db
      .insert(coinflipGamePets)
      .values(gamePet)
      .returning();
    return newGamePet;
  }

  async getCoinflipGamePets(gameId: number): Promise<CoinflipGamePet[]> {
    return await db
      .select()
      .from(coinflipGamePets)
      .where(eq(coinflipGamePets.gameId, gameId));
  }

  async getCoinflipGame(gameId: number): Promise<CoinflipGameWithUsers | undefined> {
    const [game] = await db
      .select()
      .from(coinflipGames)
      .where(eq(coinflipGames.id, gameId));
    
    if (!game) return undefined;

    const creator = await this.getUser(game.creatorId);
    const joiner = game.joinerId ? await this.getUser(game.joinerId) : undefined;
    const winner = game.winnerId ? await this.getUser(game.winnerId) : undefined;
    
    // Get pets for this game
    const gamePets = await this.getCoinflipGamePets(game.id);
    const creatorPets = [];
    const joinerPets = [];
    
    for (const gamePet of gamePets) {
      const pet = await this.getPet(gamePet.petId);
      if (pet) {
        if (gamePet.side === "creator") {
          creatorPets.push(pet);
        } else {
          joinerPets.push(pet);
        }
      }
    }
    
    if (!creator) return undefined;

    return {
      ...game,
      creator,
      joiner,
      winner,
      creatorPets,
      joinerPets,
    } as CoinflipGameWithUsers;
  }

  async deleteCoinflipGame(gameId: number): Promise<void> {
    await db.delete(coinflipGames).where(eq(coinflipGames.id, gameId));
  }

  async clearCompletedCoinflipGames(): Promise<void> {
    // Get all completed games
    const completedGames = await db
      .select({ id: coinflipGames.id })
      .from(coinflipGames)
      .where(eq(coinflipGames.status, "completed"));

    // Delete associated data for each completed game
    for (const game of completedGames) {
      // Delete tax transactions first (foreign key constraint)
      await db.delete(taxTransactions).where(eq(taxTransactions.gameId, game.id));
      
      // Delete associated pets
      await db.delete(coinflipGamePets).where(eq(coinflipGamePets.gameId, game.id));
    }

    // Delete all completed games
    await db.delete(coinflipGames).where(eq(coinflipGames.status, "completed"));
  }

  // Chat operations
  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [created] = await db.insert(chatMessages).values(message).returning();
    return created;
  }

  async getRecentChatMessages(limit: number = 50): Promise<ChatMessageWithUser[]> {
    return await db
      .select({
        id: chatMessages.id,
        userId: chatMessages.userId,
        message: chatMessages.message,
        createdAt: chatMessages.createdAt,
        user: users,
      })
      .from(chatMessages)
      .innerJoin(users, eq(chatMessages.userId, users.id))
      .orderBy(desc(chatMessages.createdAt))
      .limit(limit);
  }

  // Admin operations
  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async wipeAllPlayerPets(): Promise<void> {
    // Delete all user-pet relationships, effectively removing all pets from all players
    await db.delete(userPets);
  }



  // Session operations
  async createSession(session: InsertUserSession): Promise<UserSession> {
    const [created] = await db.insert(userSessions).values(session).returning();
    return created;
  }

  async getSession(sessionId: string): Promise<UserSession | undefined> {
    const [session] = await db.select().from(userSessions).where(eq(userSessions.id, sessionId));
    return session;
  }

  async deleteSession(sessionId: string): Promise<void> {
    await db.delete(userSessions).where(eq(userSessions.id, sessionId));
  }

  // User stats operations
  async getUserCoinflipStats(userId: string): Promise<{
    totalBet: number;
    totalProfit: number;
    totalWon: number;
    totalLost: number;
    gamesPlayed: number;
    winRate: number;
  }> {
    try {
      // Get all completed games for this user
      const userGames = await db
        .select()
        .from(coinflipGames)
        .where(
          and(
            or(
              eq(coinflipGames.creatorId, userId),
              eq(coinflipGames.joinerId, userId)
            ),
            eq(coinflipGames.status, 'completed')
          )
        );

    let totalBet = 0;
    let totalWon = 0;
    let totalLost = 0;
    let gamesWon = 0;

    for (const game of userGames) {
      // Get pets for this game to calculate value
      const gamePets = await this.getCoinflipGamePets(game.id);
      let gameValue = 0;
      
      for (const gamePet of gamePets) {
        const pet = await this.getPet(gamePet.petId);
        if (pet) {
          gameValue += parseFloat(pet.value);
        }
      }
      
      const userBet = gameValue / 2; // User's bet is half of total pot value
      totalBet += userBet;

      if (game.winnerId === userId) {
        totalWon += gameValue; // Winner gets full pot
        gamesWon++;
      } else {
        totalLost += userBet; // Loser loses their bet
      }
    }

    const gamesPlayed = userGames.length;
    const winRate = gamesPlayed > 0 ? (gamesWon / gamesPlayed) * 100 : 0;
    const totalProfit = totalWon - totalLost;

      return {
        totalBet: Math.round(totalBet),
        totalProfit: Math.round(totalProfit),
        totalWon: Math.round(totalWon),
        totalLost: Math.round(totalLost),
        gamesPlayed,
        winRate: Math.round(winRate * 10) / 10 // Round to 1 decimal
      };
    } catch (error) {
      console.error('Error in getUserCoinflipStats:', error);
      // Return default stats on error
      return {
        totalBet: 0,
        totalProfit: 0,
        totalWon: 0,
        totalLost: 0,
        gamesPlayed: 0,
        winRate: 0
      };
    }
  }

  // Persistent user stats operations
  async getUserStats(userId: string): Promise<UserStats> {
    const [stats] = await db.select().from(userStats).where(eq(userStats.userId, userId));
    
    if (!stats) {
      // Create default stats if they don't exist
      return await this.createUserStats({ userId });
    }
    
    return stats;
  }

  async createUserStats(stats: InsertUserStats): Promise<UserStats> {
    const [newStats] = await db.insert(userStats).values(stats).returning();
    return newStats;
  }

  async updateUserStats(userId: string, updates: Partial<InsertUserStats>): Promise<void> {
    await db.update(userStats)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(userStats.userId, userId));
  }

  async incrementUserStats(userId: string, data: {
    bet?: number;
    won?: number; 
    lost?: number;
    gamesPlayed?: number;
    gamesWon?: number;
  }): Promise<void> {
    // Get current stats
    const currentStats = await this.getUserStats(userId);
    
    // Calculate new values
    const newTotalBet = parseFloat(currentStats.totalBet) + (data.bet || 0);
    const newTotalWon = parseFloat(currentStats.totalWon) + (data.won || 0);
    const newTotalLost = parseFloat(currentStats.totalLost) + (data.lost || 0);
    const newGamesPlayed = currentStats.gamesPlayed + (data.gamesPlayed || 0);
    const newGamesWon = currentStats.gamesWon + (data.gamesWon || 0);
    
    // Update stats
    await this.updateUserStats(userId, {
      totalBet: newTotalBet.toString(),
      totalWon: newTotalWon.toString(),
      totalLost: newTotalLost.toString(),
      gamesPlayed: newGamesPlayed,
      gamesWon: newGamesWon
    });
  }

  // Leaderboard operations - uses persistent userStats table to survive coinflip cleanup
  async getLeaderboardStats(): Promise<Array<{
    rank: number;
    username: string;
    displayName: string | null;
    robloxUserId: string | null;
    balance: string;
    gamesPlayed: number;
    gamesWon: number;
    winRate: number;
    totalProfit: number;
    totalWager: number;
  }>> {
    try {
      const usersWithStats = await db
        .select({
          id: users.id,
          username: users.username,
          displayName: users.displayName,
          robloxUserId: users.robloxUserId,
          balance: users.balance,
        })
        .from(users);

      const leaderboardData = [];

      for (const user of usersWithStats) {
        // Use persistent user stats instead of calculating from coinflip games
        const stats = await this.getUserStats(user.id);
        
        // Calculate profit and win rate from persistent stats
        const totalBet = parseFloat(stats.totalBet);
        const totalWon = parseFloat(stats.totalWon);
        const totalLost = parseFloat(stats.totalLost);
        const totalProfit = totalWon - totalLost;
        const winRate = stats.gamesPlayed > 0 ? (stats.gamesWon / stats.gamesPlayed) * 100 : 0;
        
        leaderboardData.push({
          rank: 0, // Will be set after sorting
          username: user.username,
          displayName: user.displayName,
          robloxUserId: user.robloxUserId,
          balance: user.balance || "0.00",
          gamesPlayed: stats.gamesPlayed,
          gamesWon: stats.gamesWon,
          winRate: Math.round(winRate * 10) / 10, // Round to 1 decimal
          totalProfit: Math.round(totalProfit),
          totalWager: Math.round(totalBet),
        });
      }

      // Sort by total profit (descending) and assign ranks
      leaderboardData.sort((a, b) => b.totalProfit - a.totalProfit);
      leaderboardData.forEach((user, index) => {
        user.rank = index + 1;
      });

      return leaderboardData;
    } catch (error) {
      console.error('Error in getLeaderboardStats:', error);
      return [];
    }
  }

  async resetUserStats(): Promise<void> {
    try {
      // Delete all completed coinflip games
      await db.delete(coinflipGames).where(eq(coinflipGames.status, 'completed'));
      
      // Delete all tax transactions
      await db.delete(taxTransactions);
      
      // Reset the persistent user stats table (this is what the leaderboard uses)
      await db.delete(userStats);
      
      // Reset all user balances to a base amount (optional)
      await db.update(users).set({ balance: "1000.00" });
      
      console.log('User stats and leaderboard have been reset');
    } catch (error) {
      console.error('Error resetting user stats:', error);
      throw error;
    }
  }

  async cancelCoinflipGame(gameId: number, userId: string): Promise<{ success: boolean }> {
    // First get the game to verify ownership
    const game = await db.select()
      .from(coinflipGames)
      .where(and(eq(coinflipGames.id, gameId), eq(coinflipGames.creatorId, userId)))
      .then(rows => rows[0]);

    if (!game) {
      throw new Error('Game not found or you are not the creator');
    }

    if (game.status !== 'waiting') {
      throw new Error('Cannot cancel game that is not waiting');
    }

    // Get all pets associated with this game
    const gamePets = await db.select({
      petId: coinflipGamePets.petId
    })
      .from(coinflipGamePets)
      .where(eq(coinflipGamePets.gameId, gameId));

    // Return all pets to the creator
    for (const gamePet of gamePets) {
      await this.addPetToUser({
        userId,
        petId: gamePet.petId,
        quantity: 1,
      });
    }

    // Delete the game pets first (foreign key constraint)
    await db.delete(coinflipGamePets).where(eq(coinflipGamePets.gameId, gameId));
    
    // Delete the game
    await db.delete(coinflipGames).where(eq(coinflipGames.id, gameId));

    return { success: true };
  }

  // Tax operations
  async createTaxTransaction(transaction: InsertTaxTransaction): Promise<TaxTransaction> {
    const [taxTransaction] = await db
      .insert(taxTransactions)
      .values(transaction)
      .returning();
    return taxTransaction;
  }

  async getTaxTransactions(limit: number = 50): Promise<TaxTransaction[]> {
    return await db
      .select()
      .from(taxTransactions)
      .orderBy(desc(taxTransactions.createdAt))
      .limit(limit);
  }

  async addTaxToAccount(amount: string): Promise<User | undefined> {
    return await this.updateUserBalance('test_1754530395721', amount);
  }

  async updateUserBalance(userId: string, amount: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ balance: sql`${users.balance} + ${amount}` })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Admin inventory operations
  async resetUserInventory(userId: string): Promise<void> {
    await db.delete(userPets).where(eq(userPets.userId, userId));
  }

  async getUserInventory(userId: string): Promise<UserPetWithPet[]> {
    return await db
      .select({
        id: userPets.id,
        userId: userPets.userId,
        petId: userPets.petId,
        quantity: userPets.quantity,
        obtainedAt: userPets.obtainedAt,
        pet: {
          id: pets.id,
          name: pets.name,
          createdAt: pets.createdAt,
          image: pets.image,
          rarity: pets.rarity,
          limited: pets.limited,
          demand: pets.demand,
          value: pets.value,
          status: pets.status,
        },
      })
      .from(userPets)
      .innerJoin(pets, eq(userPets.petId, pets.id))
      .where(eq(userPets.userId, userId))
      .orderBy(desc(pets.value));
  }

  // Marketplace operations
  async createMarketplaceListing(listing: InsertMarketplaceListing): Promise<MarketplaceListing> {
    const [newListing] = await db.insert(marketplaceListings).values(listing).returning();
    return newListing;
  }

  async getMarketplaceListings(status: string = "active"): Promise<MarketplaceListingWithDetails[]> {
    const listings = await db
      .select()
      .from(marketplaceListings)
      .leftJoin(users, eq(marketplaceListings.sellerId, users.id))
      .leftJoin(pets, eq(marketplaceListings.petId, pets.id))
      .where(eq(marketplaceListings.status, status))
      .orderBy(desc(marketplaceListings.createdAt));

    return listings.map(row => ({
      ...row.marketplace_listings,
      seller: row.users!,
      buyer: undefined,
      pet: row.pets!,
    }));
  }

  async getMarketplaceListing(id: number): Promise<MarketplaceListingWithDetails | undefined> {
    const [listing] = await db
      .select()
      .from(marketplaceListings)
      .leftJoin(users, eq(marketplaceListings.sellerId, users.id))
      .leftJoin(pets, eq(marketplaceListings.petId, pets.id))
      .where(eq(marketplaceListings.id, id));

    if (!listing) return undefined;

    return {
      ...listing.marketplace_listings,
      seller: listing.users!,
      buyer: undefined,
      pet: listing.pets!,
    };
  }

  async updateMarketplaceListing(id: number, updates: Partial<MarketplaceListing>): Promise<MarketplaceListing | undefined> {
    const [updated] = await db
      .update(marketplaceListings)
      .set(updates)
      .where(eq(marketplaceListings.id, id))
      .returning();
    return updated;
  }

  async purchaseMarketplaceListing(listingId: number, buyerId: string): Promise<{ listing: MarketplaceListing; transaction: MarketplaceTransaction }> {
    const listing = await this.getMarketplaceListing(listingId);
    if (!listing || listing.status !== "active") {
      throw new Error("Listing not available for purchase");
    }

    const buyer = await this.getUser(buyerId);
    if (!buyer) {
      throw new Error("Buyer not found");
    }

    const price = parseFloat(listing.price);
    const buyerBalance = parseFloat(buyer.balance);

    if (buyerBalance < price) {
      throw new Error("Insufficient balance");
    }

    const platformFee = price * 0.05; // 5% platform fee
    const sellerAmount = price - platformFee;

    // Start transaction
    const [updatedListing] = await db
      .update(marketplaceListings)
      .set({ 
        status: "sold", 
        buyerId: buyerId, 
        soldAt: new Date() 
      })
      .where(eq(marketplaceListings.id, listingId))
      .returning();

    // Transfer pet to buyer
    await this.addPetToUser({
      userId: buyerId,
      petId: listing.petId,
      quantity: 1,
    });

    // Update buyer balance
    await this.updateUserBalance(buyerId, (buyerBalance - price).toString());

    // Update seller balance
    const seller = await this.getUser(listing.sellerId);
    if (seller) {
      const sellerBalance = parseFloat(seller.balance);
      await this.updateUserBalance(listing.sellerId, (sellerBalance + sellerAmount).toString());
    }

    // Create transaction record
    const transaction = await this.createMarketplaceTransaction({
      listingId: listingId,
      buyerId: buyerId,
      sellerId: listing.sellerId,
      petId: listing.petId,
      price: listing.price,
      fee: platformFee.toString(),
      sellerAmount: sellerAmount.toString(),
    });

    return { listing: updatedListing, transaction };
  }

  // Crypto deposits operations
  async createCryptoDeposit(deposit: InsertCryptoDeposit): Promise<CryptoDeposit> {
    const [newDeposit] = await db.insert(cryptoDeposits).values(deposit).returning();
    return newDeposit;
  }

  async getCryptoDeposits(userId: string): Promise<CryptoDeposit[]> {
    return await db
      .select()
      .from(cryptoDeposits)
      .where(eq(cryptoDeposits.userId, userId))
      .orderBy(desc(cryptoDeposits.createdAt));
  }

  async updateCryptoDeposit(id: number, updates: Partial<CryptoDeposit>): Promise<CryptoDeposit | undefined> {
    const [updated] = await db
      .update(cryptoDeposits)
      .set(updates)
      .where(eq(cryptoDeposits.id, id))
      .returning();
    return updated;
  }

  async confirmCryptoDeposit(id: number): Promise<CryptoDeposit | undefined> {
    const deposit = await db.select().from(cryptoDeposits).where(eq(cryptoDeposits.id, id));
    if (!deposit[0]) return undefined;

    const [confirmed] = await db
      .update(cryptoDeposits)
      .set({ 
        status: "confirmed", 
        confirmedAt: new Date() 
      })
      .where(eq(cryptoDeposits.id, id))
      .returning();

    // Add balance to user
    const usdValue = parseFloat(confirmed.usdValue);
    await this.updateUserBalance(confirmed.userId, usdValue.toString());

    return confirmed;
  }

  // Marketplace transactions
  async getMarketplaceTransactions(userId?: string): Promise<MarketplaceTransactionWithDetails[]> {
    let query = db
      .select()
      .from(marketplaceTransactions)
      .leftJoin(marketplaceListings, eq(marketplaceTransactions.listingId, marketplaceListings.id))
      .leftJoin(users, eq(marketplaceTransactions.buyerId, users.id))
      .leftJoin(pets, eq(marketplaceTransactions.petId, pets.id));

    if (userId) {
      query = query.where(
        or(
          eq(marketplaceTransactions.buyerId, userId),
          eq(marketplaceTransactions.sellerId, userId)
        )
      );
    }

    const transactions = await query.orderBy(desc(marketplaceTransactions.createdAt));

    return transactions.map(row => ({
      ...row.marketplace_transactions,
      listing: row.marketplace_listings!,
      buyer: row.users!,
      seller: row.users!, // This would need a second join for seller info
      pet: row.pets!,
    }));
  }

  async createMarketplaceTransaction(transaction: InsertMarketplaceTransaction): Promise<MarketplaceTransaction> {
    const [newTransaction] = await db.insert(marketplaceTransactions).values(transaction).returning();
    return newTransaction;
  }

  // Giveaway operations
  async createGiveaway(giveaway: InsertGiveaway): Promise<Giveaway> {
    const [newGiveaway] = await db.insert(giveaways).values(giveaway).returning();
    
    // Get giveaway details for webhook
    const giveawayDetails = await this.getGiveaway(newGiveaway.id);
    const hostUser = await this.getUser(giveaway.hostId);
    
    // Send Discord webhook for new giveaway
    const durationMinutes = Math.round((new Date(giveaway.endsAt).getTime() - Date.now()) / (1000 * 60));
    const petValue = giveawayDetails?.pet?.value || 0;
    const petName = giveawayDetails?.pet?.name || 'Unknown Pet';
    const hostUsername = hostUser?.username || 'Unknown User';
    
    await this.sendDiscordWebhook({
      embeds: [{
        title: "🎁 New Giveaway Created!",
        description: `**${giveaway.title || petName}**\n\nA new giveaway has been started on RbxScythe!`,
        color: 0x00D4AA, // Cyan color matching the theme
        fields: [
          {
            name: "🎯 Prize",
            value: `${petName}\n💎 **${petValue.toLocaleString()}** value`,
            inline: true
          },
          {
            name: "👤 Host",
            value: hostUsername,
            inline: true
          },
          {
            name: "⏰ Duration",
            value: `${durationMinutes} minutes`,
            inline: true
          },
          {
            name: "🆔 Giveaway ID",
            value: `#${newGiveaway.id}`,
            inline: true
          },
          {
            name: "📊 Entries",
            value: "0 participants",
            inline: true
          },
          {
            name: "🔗 Join Now",
            value: "[Join the Giveaway](https://rbxscythe.com)",
            inline: true
          }
        ],
        footer: {
          text: "RbxScythe • Pet Trading Platform"
        },
        timestamp: new Date().toISOString()
      }],
      username: "RbxScythe Giveaway Bot",
      avatar_url: "https://storage.googleapis.com/grow-a-garden/assets/giveaway-bot-avatar.png"
    });
    
    return newGiveaway;
  }

  async getActiveGiveaways(): Promise<GiveawayWithDetails[]> {
    const activeGiveaways = await db
      .select({
        giveaway: giveaways,
        host: users,
        pet: pets,
        winner: sql<User | null>`(SELECT row_to_json(winner_user.*) FROM users winner_user WHERE winner_user.id = ${giveaways.winnerId})`.as('winner'),
        entryCount: sql<number>`(SELECT COUNT(*)::int FROM giveaway_entries WHERE giveaway_id = ${giveaways.id})`.as('entry_count')
      })
      .from(giveaways)
      .leftJoin(users, eq(giveaways.hostId, users.id))
      .leftJoin(pets, eq(giveaways.petId, pets.id))
      .where(or(
        eq(giveaways.status, "active"),
        and(
          eq(giveaways.status, "completed"),
          sql`${giveaways.completedAt} > NOW() - INTERVAL '5 minutes'`
        )
      ))
      .orderBy(desc(giveaways.createdAt));

    return activeGiveaways.map(row => ({
      ...row.giveaway,
      host: row.host!,
      pet: row.pet!,
      winner: row.winner || undefined,
      entryCount: row.entryCount,
    })) as GiveawayWithDetails[];
  }

  async getGiveaway(id: number): Promise<GiveawayWithDetails | undefined> {
    const [giveaway] = await db
      .select()
      .from(giveaways)
      .leftJoin(users, eq(giveaways.hostId, users.id))
      .leftJoin(pets, eq(giveaways.petId, pets.id))
      .where(eq(giveaways.id, id));

    if (!giveaway) return undefined;

    // Get winner info if exists
    let winner = undefined;
    if (giveaway.giveaways.winnerId) {
      winner = await this.getUser(giveaway.giveaways.winnerId);
    }

    return {
      ...giveaway.giveaways,
      host: giveaway.users!,
      winner,
      pet: giveaway.pets!,
    } as GiveawayWithDetails;
  }

  async enterGiveaway(giveawayId: number, userId: string): Promise<GiveawayEntry> {
    // Check if user already entered
    const existing = await db
      .select()
      .from(giveawayEntries)
      .where(and(eq(giveawayEntries.giveawayId, giveawayId), eq(giveawayEntries.userId, userId)));

    if (existing.length > 0) {
      throw new Error("User already entered this giveaway");
    }

    // Add entry
    const [entry] = await db
      .insert(giveawayEntries)
      .values({ giveawayId, userId })
      .returning();

    // Entry count is calculated dynamically, no need to update

    return entry;
  }

  async completeGiveaway(giveawayId: number, winnerId: string): Promise<Giveaway> {
    const [updated] = await db
      .update(giveaways)
      .set({
        status: "completed",
        winnerId,
        completedAt: new Date(),
      })
      .where(eq(giveaways.id, giveawayId))
      .returning();

    if (!updated) {
      throw new Error("Giveaway not found");
    }

    // Transfer pet to winner
    const giveaway = await this.getGiveaway(giveawayId);
    if (giveaway) {
      await this.addPetToUser({
        userId: winnerId,
        petId: giveaway.petId,
      });
    }

    return updated;
  }

  async getGiveawayEntries(giveawayId: number): Promise<GiveawayEntry[]> {
    return await db
      .select()
      .from(giveawayEntries)
      .where(eq(giveawayEntries.giveawayId, giveawayId))
      .orderBy(giveawayEntries.createdAt);
  }

  async hasUserEnteredGiveaway(giveawayId: number, userId: string): Promise<boolean> {
    const entries = await db
      .select()
      .from(giveawayEntries)
      .where(and(eq(giveawayEntries.giveawayId, giveawayId), eq(giveawayEntries.userId, userId)));

    return entries.length > 0;
  }

  async getUserGiveawayEntries(userId: string): Promise<{giveawayId: number}[]> {
    const entries = await db
      .select({ giveawayId: giveawayEntries.giveawayId })
      .from(giveawayEntries)
      .where(eq(giveawayEntries.userId, userId));

    return entries;
  }

  async sendDiscordWebhook(payload: any): Promise<void> {
    const webhookUrl = "https://discord.com/api/webhooks/1405283206374096916/tUmyZ4ab2YSvqbAxfVrw4dCQegz6c6AsZsD1YHRbheuWBMfrHIch7TrRkYwyo_bBMq-X";
    
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      
      if (!response.ok) {
        console.error(`Discord webhook failed with status: ${response.status}`);
      }
    } catch (error) {
      console.error('Failed to send Discord webhook:', error);
    }
  }

  async processExpiredGiveaways(): Promise<void> {
    // Find all active giveaways that have expired
    const expiredGiveaways = await db
      .select()
      .from(giveaways)
      .where(and(
        eq(giveaways.status, "active"),
        sql`${giveaways.endsAt} < NOW()`
      ));

    for (const giveaway of expiredGiveaways) {
      try {
        // Get all entries for this giveaway
        const entries = await this.getGiveawayEntries(giveaway.id);
        
        // Get giveaway details for webhook
        const giveawayDetails = await this.getGiveaway(giveaway.id);
        const hostUser = await this.getUser(giveaway.hostId);
        
        if (entries.length === 0) {
          // No entries, just mark as cancelled
          await db
            .update(giveaways)
            .set({ status: "cancelled", completedAt: new Date() })
            .where(eq(giveaways.id, giveaway.id));
          
          // Send Discord webhook for cancelled giveaway
          await this.sendDiscordWebhook({
            embeds: [{
              title: "❌ Giveaway Cancelled",
              description: `**${giveaway.title || giveawayDetails?.pet?.name}**\n\nGiveaway ended with no participants.`,
              color: 0xFF6B6B, // Red color for cancelled
              fields: [
                {
                  name: "🎯 Prize",
                  value: `${giveawayDetails?.pet?.name || 'Unknown Pet'}\n💎 **${(giveawayDetails?.pet?.value || 0).toLocaleString()}** value`,
                  inline: true
                },
                {
                  name: "👤 Host",
                  value: hostUser?.username || 'Unknown User',
                  inline: true
                },
                {
                  name: "📊 Final Entries",
                  value: "0 participants",
                  inline: true
                },
                {
                  name: "🆔 Giveaway ID",
                  value: `#${giveaway.id}`,
                  inline: true
                },
                {
                  name: "⏱️ Ended",
                  value: `<t:${Math.floor(Date.now() / 1000)}:R>`,
                  inline: true
                },
                {
                  name: "📝 Status",
                  value: "Cancelled (No entries)",
                  inline: true
                }
              ],
              footer: {
                text: "RbxScythe • Pet Trading Platform"
              },
              timestamp: new Date().toISOString()
            }],
            username: "RbxScythe Giveaway Bot",
            avatar_url: "https://storage.googleapis.com/grow-a-garden/assets/cancelled-bot-avatar.png"
          });
          
          console.log(`Giveaway ${giveaway.id} cancelled - no entries`);
        } else {
          // Select a random winner
          const randomIndex = Math.floor(Math.random() * entries.length);
          const winner = entries[randomIndex];
          
          // Complete the giveaway with the selected winner
          await this.completeGiveaway(giveaway.id, winner.userId);
          
          // Get winner details for webhook
          const winnerUser = await this.getUser(winner.userId);
          
          // Send Discord webhook for giveaway completion
          await this.sendDiscordWebhook({
            embeds: [{
              title: "🎉 Giveaway Completed!",
              description: `**${giveaway.title || giveawayDetails?.pet?.name}**\n\nWe have a winner!`,
              color: 0xFFD700, // Gold color for winner
              fields: [
                {
                  name: "🏆 Winner",
                  value: `${winnerUser?.username || 'Unknown User'}`,
                  inline: true
                },
                {
                  name: "🎯 Prize Won",
                  value: `${giveawayDetails?.pet?.name || 'Unknown Pet'}\n💎 **${(giveawayDetails?.pet?.value || 0).toLocaleString()}** value`,
                  inline: true
                },
                {
                  name: "📊 Total Entries",
                  value: `${entries.length} participants`,
                  inline: true
                },
                {
                  name: "👤 Host",
                  value: hostUser?.username || 'Unknown User',
                  inline: true
                },
                {
                  name: "🆔 Giveaway ID",
                  value: `#${giveaway.id}`,
                  inline: true
                },
                {
                  name: "⏱️ Ended",
                  value: `<t:${Math.floor(Date.now() / 1000)}:R>`,
                  inline: true
                }
              ],
              footer: {
                text: "RbxScythe • Pet Trading Platform"
              },
              timestamp: new Date().toISOString()
            }],
            username: "RbxScythe Giveaway Bot",
            avatar_url: "https://storage.googleapis.com/grow-a-garden/assets/winner-bot-avatar.png"
          });
          
          console.log(`Giveaway ${giveaway.id} completed - winner: ${winner.userId}`);
        }
      } catch (error) {
        console.error(`Error processing expired giveaway ${giveaway.id}:`, error);
        // Mark as failed
        await db
          .update(giveaways)
          .set({ status: "failed", completedAt: new Date() })
          .where(eq(giveaways.id, giveaway.id));
      }
    }
  }
}

export const storage = new DatabaseStorage();
