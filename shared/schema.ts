import { sql } from "drizzle-orm";
import { 
  index,
  jsonb,
  pgTable, 
  text, 
  varchar, 
  integer, 
  boolean, 
  timestamp,
  decimal,
  serial
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (updated for Roblox Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey(),
  username: varchar("username").notNull().unique(), // Roblox username
  displayName: varchar("display_name"), // Roblox display name
  robloxUserId: varchar("roblox_user_id").unique(), // Roblox user ID
  profileImageUrl: varchar("profile_image_url"),
  balance: decimal("balance", { precision: 15, scale: 2 }).default("0.00"),
  isVerified: boolean("is_verified").default(false),
  verificationCode: varchar("verification_code"), // Current verification code
  verificationExpiry: timestamp("verification_expiry"), // When verification expires
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Pet definitions table
export const pets = pgTable("pets", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  image: text("image").notNull(),
  rarity: text("rarity").notNull(), // Common, Rare, Epic, Divine, Prismatic
  limited: boolean("limited").default(false),
  demand: integer("demand").default(0),
  value: decimal("value", { precision: 15, scale: 2 }).notNull(),
  status: text("status").default("stable"), // stable, rising, falling
  createdAt: timestamp("created_at").defaultNow(),
});

// User pet inventory
export const userPets = pgTable("user_pets", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  petId: integer("pet_id").notNull().references(() => pets.id, { onDelete: "cascade" }),
  quantity: integer("quantity").default(1),
  obtainedAt: timestamp("obtained_at").defaultNow(),
});

// Coinflip games (updated for multi-pet betting)
export const coinflipGames = pgTable("coinflip_games", {
  id: serial("id").primaryKey(),
  creatorId: varchar("creator_id").notNull().references(() => users.id),
  joinerId: varchar("joiner_id").references(() => users.id),
  creatorSide: text("creator_side").notNull(), // heads or tails
  result: text("result"), // heads or tails
  winnerId: varchar("winner_id").references(() => users.id),
  status: text("status").default("waiting"), // waiting, active, completed, cancelled
  totalPets: integer("total_pets").notNull().default(0), // Total pets in the flip
  // Provably fair fields
  gameId: varchar("game_id").notNull().unique(), // Unique game identifier (hash)
  serverSeed: varchar("server_seed").notNull(), // Server-generated seed (kept secret until game ends)
  serverSeedHash: varchar("server_seed_hash").notNull(), // SHA-256 hash of server seed (shown immediately)
  clientSeed: varchar("client_seed"), // Client-provided seed (set when joiner joins)
  randomSeed: varchar("random_seed"), // Combined hash used for randomness (generated on completion)
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Table to store pets in each coinflip game
export const coinflipGamePets = pgTable("coinflip_game_pets", {
  id: serial("id").primaryKey(),
  gameId: integer("game_id").notNull().references(() => coinflipGames.id, { onDelete: "cascade" }),
  petId: integer("pet_id").notNull().references(() => pets.id),
  userId: varchar("user_id").notNull().references(() => users.id), // Who contributed this pet
  side: text("side").notNull(), // creator or joiner
  createdAt: timestamp("created_at").defaultNow(),
});

// Chat messages
export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// User sessions for persistent auth
export const userSessions = pgTable("user_sessions", {
  id: varchar("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  expires: timestamp("expires").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Tax transactions table
export const taxTransactions = pgTable("tax_transactions", {
  id: serial("id").primaryKey(),
  gameId: integer("game_id").references(() => coinflipGames.id),
  petId: integer("pet_id").notNull().references(() => pets.id),
  petName: text("pet_name").notNull(),
  petValue: decimal("pet_value", { precision: 15, scale: 2 }).notNull(),
  taxAmount: decimal("tax_amount", { precision: 15, scale: 2 }).notNull(),
  taxRate: decimal("tax_rate", { precision: 5, scale: 2 }).notNull(), // percentage
  fromUserId: varchar("from_user_id").references(() => users.id),
  toUserId: varchar("to_user_id").references(() => users.id), // tax account
  discordSent: boolean("discord_sent").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Giveaways table
export const giveaways = pgTable("giveaways", {
  id: serial("id").primaryKey(),
  hostId: varchar("host_id").notNull().references(() => users.id),
  petId: integer("pet_id").notNull().references(() => pets.id),
  title: text("title").notNull(),
  description: text("description"),
  duration: integer("duration").notNull(), // Duration in minutes
  status: text("status").default("active"), // active, completed, cancelled
  winnerId: varchar("winner_id").references(() => users.id),
  entryCount: integer("entry_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  endsAt: timestamp("ends_at").notNull(),
  completedAt: timestamp("completed_at"),
});

// Giveaway entries table
export const giveawayEntries = pgTable("giveaway_entries", {
  id: serial("id").primaryKey(),
  giveawayId: integer("giveaway_id").notNull().references(() => giveaways.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Marketplace listings table
export const marketplaceListings = pgTable("marketplace_listings", {
  id: serial("id").primaryKey(),
  sellerId: varchar("seller_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  petId: integer("pet_id").notNull().references(() => pets.id),
  price: decimal("price", { precision: 15, scale: 2 }).notNull(),
  status: text("status").default("active"), // active, sold, cancelled
  buyerId: varchar("buyer_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  soldAt: timestamp("sold_at"),
});

// Crypto deposit transactions table
export const cryptoDeposits = pgTable("crypto_deposits", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  walletAddress: varchar("wallet_address").notNull(),
  amount: decimal("amount", { precision: 18, scale: 8 }).notNull(), // Crypto amount with high precision
  cryptoCurrency: varchar("crypto_currency").notNull(), // BTC, ETH, USDT, etc.
  usdValue: decimal("usd_value", { precision: 15, scale: 2 }).notNull(), // USD equivalent
  txHash: varchar("tx_hash"), // Transaction hash from blockchain
  status: text("status").default("pending"), // pending, confirmed, failed
  blockchainConfirmations: integer("blockchain_confirmations").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  confirmedAt: timestamp("confirmed_at"),
});

// Marketplace transactions table (for tracking all marketplace purchases)
export const marketplaceTransactions = pgTable("marketplace_transactions", {
  id: serial("id").primaryKey(),
  listingId: integer("listing_id").notNull().references(() => marketplaceListings.id),
  buyerId: varchar("buyer_id").notNull().references(() => users.id),
  sellerId: varchar("seller_id").notNull().references(() => users.id),
  petId: integer("pet_id").notNull().references(() => pets.id),
  price: decimal("price", { precision: 15, scale: 2 }).notNull(),
  fee: decimal("fee", { precision: 15, scale: 2 }).default("0.00"), // Platform fee
  sellerAmount: decimal("seller_amount", { precision: 15, scale: 2 }).notNull(), // Amount seller receives after fees
  createdAt: timestamp("created_at").defaultNow(),
});

// Persistent user statistics (separate from game records)
export const userStats = pgTable("user_stats", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
  totalBet: decimal("total_bet", { precision: 15, scale: 2 }).default("0.00"),
  totalWon: decimal("total_won", { precision: 15, scale: 2 }).default("0.00"),
  totalLost: decimal("total_lost", { precision: 15, scale: 2 }).default("0.00"),
  gamesPlayed: integer("games_played").default(0),
  gamesWon: integer("games_won").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  pets: many(userPets),
  coinflipGames: many(coinflipGames),
  chatMessages: many(chatMessages),
  stats: one(userStats),
  marketplaceListings: many(marketplaceListings),
  cryptoDeposits: many(cryptoDeposits),
  hostedGiveaways: many(giveaways),
  giveawayEntries: many(giveawayEntries),
}));

export const petsRelations = relations(pets, ({ many }) => ({
  userPets: many(userPets),
  marketplaceListings: many(marketplaceListings),
  giveaways: many(giveaways),
}));

export const userPetsRelations = relations(userPets, ({ one }) => ({
  user: one(users, {
    fields: [userPets.userId],
    references: [users.id],
  }),
  pet: one(pets, {
    fields: [userPets.petId],
    references: [pets.id],
  }),
}));

export const coinflipGamesRelations = relations(coinflipGames, ({ one, many }) => ({
  creator: one(users, {
    fields: [coinflipGames.creatorId],
    references: [users.id],
  }),
  joiner: one(users, {
    fields: [coinflipGames.joinerId],
    references: [users.id],
  }),
  winner: one(users, {
    fields: [coinflipGames.winnerId],
    references: [users.id],
  }),
  gamePets: many(coinflipGamePets),
}));

export const coinflipGamePetsRelations = relations(coinflipGamePets, ({ one }) => ({
  game: one(coinflipGames, {
    fields: [coinflipGamePets.gameId],
    references: [coinflipGames.id],
  }),
  pet: one(pets, {
    fields: [coinflipGamePets.petId],
    references: [pets.id],
  }),
  user: one(users, {
    fields: [coinflipGamePets.userId],
    references: [users.id],
  }),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  user: one(users, {
    fields: [chatMessages.userId],
    references: [users.id],
  }),
}));

export const userStatsRelations = relations(userStats, ({ one }) => ({
  user: one(users, {
    fields: [userStats.userId],
    references: [users.id],
  }),
}));

export const marketplaceListingsRelations = relations(marketplaceListings, ({ one }) => ({
  seller: one(users, {
    fields: [marketplaceListings.sellerId],
    references: [users.id],
  }),
  buyer: one(users, {
    fields: [marketplaceListings.buyerId],
    references: [users.id],
  }),
  pet: one(pets, {
    fields: [marketplaceListings.petId],
    references: [pets.id],
  }),
}));

export const cryptoDepositsRelations = relations(cryptoDeposits, ({ one }) => ({
  user: one(users, {
    fields: [cryptoDeposits.userId],
    references: [users.id],
  }),
}));

export const marketplaceTransactionsRelations = relations(marketplaceTransactions, ({ one }) => ({
  listing: one(marketplaceListings, {
    fields: [marketplaceTransactions.listingId],
    references: [marketplaceListings.id],
  }),
  buyer: one(users, {
    fields: [marketplaceTransactions.buyerId],
    references: [users.id],
  }),
  seller: one(users, {
    fields: [marketplaceTransactions.sellerId],
    references: [users.id],
  }),
  pet: one(pets, {
    fields: [marketplaceTransactions.petId],
    references: [pets.id],
  }),
}));

export const giveawaysRelations = relations(giveaways, ({ one, many }) => ({
  host: one(users, {
    fields: [giveaways.hostId],
    references: [users.id],
  }),
  winner: one(users, {
    fields: [giveaways.winnerId],
    references: [users.id],
  }),
  pet: one(pets, {
    fields: [giveaways.petId],
    references: [pets.id],
  }),
  entries: many(giveawayEntries),
}));

export const giveawayEntriesRelations = relations(giveawayEntries, ({ one }) => ({
  giveaway: one(giveaways, {
    fields: [giveawayEntries.giveawayId],
    references: [giveaways.id],
  }),
  user: one(users, {
    fields: [giveawayEntries.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPetSchema = createInsertSchema(pets).omit({
  id: true,
  createdAt: true,
});

export const insertUserPetSchema = createInsertSchema(userPets).omit({
  id: true,
  obtainedAt: true,
});

export const insertCoinflipGameSchema = createInsertSchema(coinflipGames).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertCoinflipGamePetSchema = createInsertSchema(coinflipGamePets).omit({
  id: true,
  createdAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type Pet = typeof pets.$inferSelect;
export type InsertPet = z.infer<typeof insertPetSchema>;
export type UserPet = typeof userPets.$inferSelect;
export type InsertUserPet = z.infer<typeof insertUserPetSchema>;
export type CoinflipGame = typeof coinflipGames.$inferSelect;
export type InsertCoinflipGame = z.infer<typeof insertCoinflipGameSchema>;
export type CoinflipGamePet = typeof coinflipGamePets.$inferSelect;
export type InsertCoinflipGamePet = z.infer<typeof insertCoinflipGamePetSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;

export const insertUserSessionSchema = createInsertSchema(userSessions).omit({
  createdAt: true,
});

export const insertTaxTransactionSchema = createInsertSchema(taxTransactions).omit({
  id: true,
  createdAt: true,
});

export const insertUserStatsSchema = createInsertSchema(userStats).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMarketplaceListingSchema = createInsertSchema(marketplaceListings).omit({
  id: true,
  createdAt: true,
  soldAt: true,
});

export const insertCryptoDepositSchema = createInsertSchema(cryptoDeposits).omit({
  id: true,
  createdAt: true,
  confirmedAt: true,
});

export const insertMarketplaceTransactionSchema = createInsertSchema(marketplaceTransactions).omit({
  id: true,
  createdAt: true,
});

export const insertGiveawaySchema = createInsertSchema(giveaways).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertGiveawayEntrySchema = createInsertSchema(giveawayEntries).omit({
  id: true,
  createdAt: true,
});

export type UserSession = typeof userSessions.$inferSelect;
export type InsertUserSession = z.infer<typeof insertUserSessionSchema>;
export type TaxTransaction = typeof taxTransactions.$inferSelect;
export type InsertTaxTransaction = z.infer<typeof insertTaxTransactionSchema>;
export type UserStats = typeof userStats.$inferSelect;
export type InsertUserStats = z.infer<typeof insertUserStatsSchema>;
export type MarketplaceListing = typeof marketplaceListings.$inferSelect;
export type InsertMarketplaceListing = z.infer<typeof insertMarketplaceListingSchema>;
export type CryptoDeposit = typeof cryptoDeposits.$inferSelect;
export type InsertCryptoDeposit = z.infer<typeof insertCryptoDepositSchema>;
export type MarketplaceTransaction = typeof marketplaceTransactions.$inferSelect;
export type InsertMarketplaceTransaction = z.infer<typeof insertMarketplaceTransactionSchema>;
export type Giveaway = typeof giveaways.$inferSelect;
export type InsertGiveaway = z.infer<typeof insertGiveawaySchema>;
export type GiveawayEntry = typeof giveawayEntries.$inferSelect;
export type InsertGiveawayEntry = z.infer<typeof insertGiveawayEntrySchema>;

// Extended types with relations
export type UserPetWithPet = UserPet & { pet: Pet };
export type ChatMessageWithUser = ChatMessage & { user: User };
export type CoinflipGameWithUsers = CoinflipGame & { 
  creator: User; 
  joiner?: User; 
  winner?: User;
  creatorPets?: Pet[];
  joinerPets?: Pet[];
  // Backward compatibility - these will be the first pet from the arrays if they exist
  creatorPet?: Pet;
  joinerPet?: Pet;
};
export type MarketplaceListingWithDetails = MarketplaceListing & { 
  seller: User; 
  buyer?: User; 
  pet: Pet;
};
export type CryptoDepositWithUser = CryptoDeposit & { user: User };
export type MarketplaceTransactionWithDetails = MarketplaceTransaction & { 
  listing: MarketplaceListing;
  buyer: User;
  seller: User;
  pet: Pet;
};
export type GiveawayWithDetails = Giveaway & {
  host: User;
  winner?: User;
  pet: Pet;
  entries?: GiveawayEntry[];
};
