var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server/fairness.ts
var fairness_exports = {};
__export(fairness_exports, {
  completeFairnessData: () => completeFairnessData,
  createFairnessData: () => createFairnessData,
  generateClientSeed: () => generateClientSeed,
  generateGameId: () => generateGameId,
  generateRandomSeed: () => generateRandomSeed,
  generateServerSeed: () => generateServerSeed,
  generateServerSeedHash: () => generateServerSeedHash,
  getCoinflipResult: () => getCoinflipResult,
  verifyFairness: () => verifyFairness
});
import { createHash, randomBytes } from "crypto";
function generateGameId() {
  const timestamp2 = Date.now().toString(16);
  const random = randomBytes(8).toString("hex");
  return `${timestamp2}${random}`;
}
function generateServerSeed() {
  return randomBytes(32).toString("hex");
}
function generateServerSeedHash(serverSeed) {
  return createHash("sha256").update(serverSeed).digest("hex");
}
function generateClientSeed() {
  return randomBytes(16).toString("hex");
}
function generateRandomSeed(serverSeed, clientSeed, gameId) {
  const combined = `${serverSeed}:${clientSeed}:${gameId}`;
  return createHash("sha256").update(combined).digest("hex");
}
function getCoinflipResult(randomSeed) {
  const hexValue = randomSeed.substring(0, 8);
  const intValue = parseInt(hexValue, 16);
  return intValue % 2 === 0 ? "heads" : "tails";
}
function createFairnessData() {
  const gameId = generateGameId();
  const serverSeed = generateServerSeed();
  const serverSeedHash = generateServerSeedHash(serverSeed);
  return {
    gameId,
    serverSeed,
    serverSeedHash
  };
}
function completeFairnessData(fairnessData, clientSeed) {
  const finalClientSeed = clientSeed || generateClientSeed();
  const randomSeed = generateRandomSeed(fairnessData.serverSeed, finalClientSeed, fairnessData.gameId);
  const result = getCoinflipResult(randomSeed);
  return {
    ...fairnessData,
    clientSeed: finalClientSeed,
    randomSeed,
    result
  };
}
function verifyFairness(fairnessData) {
  if (!fairnessData.serverSeed || !fairnessData.clientSeed || !fairnessData.randomSeed) {
    return false;
  }
  const expectedHash = generateServerSeedHash(fairnessData.serverSeed);
  if (expectedHash !== fairnessData.serverSeedHash) {
    return false;
  }
  const expectedRandomSeed = generateRandomSeed(
    fairnessData.serverSeed,
    fairnessData.clientSeed,
    fairnessData.gameId
  );
  return expectedRandomSeed === fairnessData.randomSeed;
}
var init_fairness = __esm({
  "server/fairness.ts"() {
    "use strict";
  }
});

// server/discordWebhook.ts
var discordWebhook_exports = {};
__export(discordWebhook_exports, {
  sendCoinflipCompletedNotification: () => sendCoinflipCompletedNotification,
  sendCoinflipStartNotification: () => sendCoinflipStartNotification,
  sendDepositNotificationToDiscord: () => sendDepositNotificationToDiscord,
  sendTaxNotificationToDiscord: () => sendTaxNotificationToDiscord
});
async function sendDepositNotificationToDiscord(data) {
  const webhookUrl = "https://discord.com/api/webhooks/1404868783281017005/cbc4w-qh4Iwe_wPhB0zQNndqhddKw1e6xd7N7GtC-8pPCuRDNe2Vz52YcWh2IvxqjcVp";
  const embed = {
    title: "\u{1F4E6} Pet Deposit",
    description: `User has deposited pets through admin panel!`,
    color: 65280,
    // Green color
    fields: [
      {
        name: "\u{1F464} User",
        value: data.username,
        inline: true
      },
      {
        name: "\u{1F43E} Pet",
        value: data.petName,
        inline: true
      },
      {
        name: "\u{1F4CA} Quantity",
        value: data.quantity.toString(),
        inline: true
      },
      {
        name: "\u{1F4B0} Pet Value",
        value: `$${data.petValue}`,
        inline: true
      },
      {
        name: "\u{1F4B8} Total Value",
        value: `$${data.totalValue.toLocaleString()}`,
        inline: true
      },
      {
        name: "\u{1F511} Admin",
        value: data.adminUser,
        inline: true
      }
    ],
    footer: {
      text: "RbxScythe Admin System",
      icon_url: "https://storage.googleapis.com/grow-a-garden/assets/rbxscythe-logo.png"
    },
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  };
  const payload = {
    embeds: [embed],
    username: "RbxScythe Admin Bot",
    avatar_url: "https://storage.googleapis.com/grow-a-garden/assets/admin-bot-avatar.png"
  };
  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      console.error("Discord deposit webhook failed:", response.status, response.statusText);
      return false;
    }
    console.log("Deposit notification sent to Discord successfully");
    return true;
  } catch (error) {
    console.error("Error sending Discord deposit webhook:", error);
    return false;
  }
}
async function sendTaxNotificationToDiscord(data) {
  const webhookUrl = "https://discord.com/api/webhooks/1403567215999062108/-f7Wl65GFNEoU-AZX-0GNjq7w5D9Z7Bwq8g5BK2O8RyFJo7uMIMA-0sHw60pToOMkMdm";
  const embed = {
    title: "\u{1F3E6} Winner Tax Collected",
    description: `Tax collected from coinflip winner with 5+ pets!`,
    color: 16766720,
    // Gold color
    fields: [
      {
        name: "\u{1F3B2} Game ID",
        value: `#${data.gameId}`,
        inline: true
      },
      {
        name: "\u{1F43E} Pets Won",
        value: data.petName,
        inline: true
      },
      {
        name: "\u{1F4B0} Total Value",
        value: `$${data.petValue}`,
        inline: true
      },
      {
        name: "\u{1F4B8} Tax Amount",
        value: `$${data.taxAmount}`,
        inline: true
      },
      {
        name: "\u{1F4CA} Tax Rate",
        value: `${data.taxRate}%`,
        inline: true
      },
      {
        name: "\u{1F464} Winner (Taxed)",
        value: data.fromUser,
        inline: true
      }
    ],
    footer: {
      text: "RbxScythe Tax System",
      icon_url: "https://storage.googleapis.com/grow-a-garden/assets/rbxscythe-logo.png"
    },
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  };
  const payload = {
    embeds: [embed],
    username: "RbxScythe Tax Bot",
    avatar_url: "https://storage.googleapis.com/grow-a-garden/assets/tax-bot-avatar.png"
  };
  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      console.error("Discord webhook failed:", response.status, response.statusText);
      return false;
    }
    console.log("Tax notification sent to Discord successfully");
    return true;
  } catch (error) {
    console.error("Error sending Discord webhook:", error);
    return false;
  }
}
async function sendCoinflipStartNotification(data) {
  const webhookUrl = "https://discord.com/api/webhooks/1404645342552789145/FUmisQfCqN9z4-0DoqO8G3Rm1s3rfdNV1GFqYQ-EheNPsL9-xHugsq7BthPILHbF-ikn";
  console.log(`[Discord] Attempting to send game start notification for game ${data.gameId}`);
  const embed = {
    title: "\u{1F3AE} New Coinflip Game Created",
    description: `A new coinflip game has been created and is waiting for a challenger!`,
    color: 65280,
    // Green color
    fields: [
      {
        name: "\u{1F3B2} Game ID",
        value: `#${data.gameId}`,
        inline: true
      },
      {
        name: "\u{1F464} Creator",
        value: data.creator,
        inline: true
      },
      {
        name: "\u{1F43E} Total Pets",
        value: `${data.totalPets}`,
        inline: true
      },
      {
        name: "\u{1F4B0} Total Value",
        value: `$${data.totalValue}`,
        inline: true
      },
      {
        name: "\u{1F4C5} Created",
        value: `<t:${Math.floor(new Date(data.createdAt).getTime() / 1e3)}:R>`,
        inline: true
      },
      {
        name: "\u23F3 Status",
        value: "Waiting for opponent",
        inline: true
      }
    ],
    footer: {
      text: "RbxScythe Game System",
      icon_url: "https://storage.googleapis.com/grow-a-garden/assets/rbxscythe-logo.png"
    },
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  };
  const payload = {
    embeds: [embed],
    username: "RbxScythe Game Bot",
    avatar_url: "https://storage.googleapis.com/grow-a-garden/assets/game-bot-avatar.png"
  };
  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      console.error("Discord coinflip start webhook failed:", response.status, response.statusText);
      return false;
    }
    console.log("Coinflip start notification sent to Discord successfully");
    return true;
  } catch (error) {
    console.error("Error sending coinflip start Discord webhook:", error);
    return false;
  }
}
async function sendCoinflipCompletedNotification(data) {
  const webhookUrl = "https://discord.com/api/webhooks/1404645342552789145/FUmisQfCqN9z4-0DoqO8G3Rm1s3rfdNV1GFqYQ-EheNPsL9-xHugsq7BthPILHbF-ikn";
  const embed = {
    title: "\u{1F3C6} Coinflip Game Completed",
    description: `A coinflip game has been completed with a ${data.result} result!`,
    color: 16739125,
    // Orange color
    fields: [
      {
        name: "\u{1F3B2} Game ID",
        value: `#${data.gameId}`,
        inline: true
      },
      {
        name: "\u{1F3C6} Winner",
        value: data.winner,
        inline: true
      },
      {
        name: "\u{1F614} Loser",
        value: data.loser,
        inline: true
      },
      {
        name: "\u{1F43E} Total Pets",
        value: `${data.totalPets}`,
        inline: true
      },
      {
        name: "\u{1F4B0} Total Value",
        value: `$${data.totalValue}`,
        inline: true
      },
      {
        name: "\u{1F3AF} Result",
        value: data.result.toUpperCase(),
        inline: true
      },
      {
        name: "\u{1F4C5} Completed",
        value: `<t:${Math.floor(new Date(data.completedAt).getTime() / 1e3)}:R>`,
        inline: false
      }
    ],
    footer: {
      text: "RbxScythe Game System",
      icon_url: "https://storage.googleapis.com/grow-a-garden/assets/rbxscythe-logo.png"
    },
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  };
  const payload = {
    embeds: [embed],
    username: "RbxScythe Game Bot",
    avatar_url: "https://storage.googleapis.com/grow-a-garden/assets/game-bot-avatar.png"
  };
  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      console.error("Discord coinflip completed webhook failed:", response.status, response.statusText);
      return false;
    }
    console.log("Coinflip completed notification sent to Discord successfully");
    return true;
  } catch (error) {
    console.error("Error sending coinflip completed Discord webhook:", error);
    return false;
  }
}
var init_discordWebhook = __esm({
  "server/discordWebhook.ts"() {
    "use strict";
  }
});

// server/index.ts
import express2 from "express";

// server/routes.ts
import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import cookieParser from "cookie-parser";

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  chatMessages: () => chatMessages,
  chatMessagesRelations: () => chatMessagesRelations,
  coinflipGamePets: () => coinflipGamePets,
  coinflipGamePetsRelations: () => coinflipGamePetsRelations,
  coinflipGames: () => coinflipGames,
  coinflipGamesRelations: () => coinflipGamesRelations,
  cryptoDeposits: () => cryptoDeposits,
  cryptoDepositsRelations: () => cryptoDepositsRelations,
  giveawayEntries: () => giveawayEntries,
  giveawayEntriesRelations: () => giveawayEntriesRelations,
  giveaways: () => giveaways,
  giveawaysRelations: () => giveawaysRelations,
  insertChatMessageSchema: () => insertChatMessageSchema,
  insertCoinflipGamePetSchema: () => insertCoinflipGamePetSchema,
  insertCoinflipGameSchema: () => insertCoinflipGameSchema,
  insertCryptoDepositSchema: () => insertCryptoDepositSchema,
  insertGiveawayEntrySchema: () => insertGiveawayEntrySchema,
  insertGiveawaySchema: () => insertGiveawaySchema,
  insertMarketplaceListingSchema: () => insertMarketplaceListingSchema,
  insertMarketplaceTransactionSchema: () => insertMarketplaceTransactionSchema,
  insertPetSchema: () => insertPetSchema,
  insertTaxTransactionSchema: () => insertTaxTransactionSchema,
  insertUserPetSchema: () => insertUserPetSchema,
  insertUserSchema: () => insertUserSchema,
  insertUserSessionSchema: () => insertUserSessionSchema,
  insertUserStatsSchema: () => insertUserStatsSchema,
  marketplaceListings: () => marketplaceListings,
  marketplaceListingsRelations: () => marketplaceListingsRelations,
  marketplaceTransactions: () => marketplaceTransactions,
  marketplaceTransactionsRelations: () => marketplaceTransactionsRelations,
  pets: () => pets,
  petsRelations: () => petsRelations,
  sessions: () => sessions,
  taxTransactions: () => taxTransactions,
  userPets: () => userPets,
  userPetsRelations: () => userPetsRelations,
  userSessions: () => userSessions,
  userStats: () => userStats,
  userStatsRelations: () => userStatsRelations,
  users: () => users,
  usersRelations: () => usersRelations
});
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
import { relations } from "drizzle-orm";
var sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull()
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);
var users = pgTable("users", {
  id: varchar("id").primaryKey(),
  username: varchar("username").notNull().unique(),
  // Roblox username
  displayName: varchar("display_name"),
  // Roblox display name
  robloxUserId: varchar("roblox_user_id").unique(),
  // Roblox user ID
  profileImageUrl: varchar("profile_image_url"),
  balance: decimal("balance", { precision: 15, scale: 2 }).default("0.00"),
  isVerified: boolean("is_verified").default(false),
  verificationCode: varchar("verification_code"),
  // Current verification code
  verificationExpiry: timestamp("verification_expiry"),
  // When verification expires
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var pets = pgTable("pets", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  image: text("image").notNull(),
  rarity: text("rarity").notNull(),
  // Common, Rare, Epic, Divine, Prismatic
  limited: boolean("limited").default(false),
  demand: integer("demand").default(0),
  value: decimal("value", { precision: 15, scale: 2 }).notNull(),
  status: text("status").default("stable"),
  // stable, rising, falling
  createdAt: timestamp("created_at").defaultNow()
});
var userPets = pgTable("user_pets", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  petId: integer("pet_id").notNull().references(() => pets.id, { onDelete: "cascade" }),
  quantity: integer("quantity").default(1),
  obtainedAt: timestamp("obtained_at").defaultNow()
});
var coinflipGames = pgTable("coinflip_games", {
  id: serial("id").primaryKey(),
  creatorId: varchar("creator_id").notNull().references(() => users.id),
  joinerId: varchar("joiner_id").references(() => users.id),
  creatorSide: text("creator_side").notNull(),
  // heads or tails
  result: text("result"),
  // heads or tails
  winnerId: varchar("winner_id").references(() => users.id),
  status: text("status").default("waiting"),
  // waiting, active, completed, cancelled
  totalPets: integer("total_pets").notNull().default(0),
  // Total pets in the flip
  // Provably fair fields
  gameId: varchar("game_id").notNull().unique(),
  // Unique game identifier (hash)
  serverSeed: varchar("server_seed").notNull(),
  // Server-generated seed (kept secret until game ends)
  serverSeedHash: varchar("server_seed_hash").notNull(),
  // SHA-256 hash of server seed (shown immediately)
  clientSeed: varchar("client_seed"),
  // Client-provided seed (set when joiner joins)
  randomSeed: varchar("random_seed"),
  // Combined hash used for randomness (generated on completion)
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at")
});
var coinflipGamePets = pgTable("coinflip_game_pets", {
  id: serial("id").primaryKey(),
  gameId: integer("game_id").notNull().references(() => coinflipGames.id, { onDelete: "cascade" }),
  petId: integer("pet_id").notNull().references(() => pets.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  // Who contributed this pet
  side: text("side").notNull(),
  // creator or joiner
  createdAt: timestamp("created_at").defaultNow()
});
var chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow()
});
var userSessions = pgTable("user_sessions", {
  id: varchar("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  expires: timestamp("expires").notNull(),
  createdAt: timestamp("created_at").defaultNow()
});
var taxTransactions = pgTable("tax_transactions", {
  id: serial("id").primaryKey(),
  gameId: integer("game_id").references(() => coinflipGames.id),
  petId: integer("pet_id").notNull().references(() => pets.id),
  petName: text("pet_name").notNull(),
  petValue: decimal("pet_value", { precision: 15, scale: 2 }).notNull(),
  taxAmount: decimal("tax_amount", { precision: 15, scale: 2 }).notNull(),
  taxRate: decimal("tax_rate", { precision: 5, scale: 2 }).notNull(),
  // percentage
  fromUserId: varchar("from_user_id").references(() => users.id),
  toUserId: varchar("to_user_id").references(() => users.id),
  // tax account
  discordSent: boolean("discord_sent").default(false),
  createdAt: timestamp("created_at").defaultNow()
});
var giveaways = pgTable("giveaways", {
  id: serial("id").primaryKey(),
  hostId: varchar("host_id").notNull().references(() => users.id),
  petId: integer("pet_id").notNull().references(() => pets.id),
  title: text("title").notNull(),
  description: text("description"),
  duration: integer("duration").notNull(),
  // Duration in minutes
  status: text("status").default("active"),
  // active, completed, cancelled
  winnerId: varchar("winner_id").references(() => users.id),
  entryCount: integer("entry_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  endsAt: timestamp("ends_at").notNull(),
  completedAt: timestamp("completed_at")
});
var giveawayEntries = pgTable("giveaway_entries", {
  id: serial("id").primaryKey(),
  giveawayId: integer("giveaway_id").notNull().references(() => giveaways.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow()
});
var marketplaceListings = pgTable("marketplace_listings", {
  id: serial("id").primaryKey(),
  sellerId: varchar("seller_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  petId: integer("pet_id").notNull().references(() => pets.id),
  price: decimal("price", { precision: 15, scale: 2 }).notNull(),
  status: text("status").default("active"),
  // active, sold, cancelled
  buyerId: varchar("buyer_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  soldAt: timestamp("sold_at")
});
var cryptoDeposits = pgTable("crypto_deposits", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  walletAddress: varchar("wallet_address").notNull(),
  amount: decimal("amount", { precision: 18, scale: 8 }).notNull(),
  // Crypto amount with high precision
  cryptoCurrency: varchar("crypto_currency").notNull(),
  // BTC, ETH, USDT, etc.
  usdValue: decimal("usd_value", { precision: 15, scale: 2 }).notNull(),
  // USD equivalent
  txHash: varchar("tx_hash"),
  // Transaction hash from blockchain
  status: text("status").default("pending"),
  // pending, confirmed, failed
  blockchainConfirmations: integer("blockchain_confirmations").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  confirmedAt: timestamp("confirmed_at")
});
var marketplaceTransactions = pgTable("marketplace_transactions", {
  id: serial("id").primaryKey(),
  listingId: integer("listing_id").notNull().references(() => marketplaceListings.id),
  buyerId: varchar("buyer_id").notNull().references(() => users.id),
  sellerId: varchar("seller_id").notNull().references(() => users.id),
  petId: integer("pet_id").notNull().references(() => pets.id),
  price: decimal("price", { precision: 15, scale: 2 }).notNull(),
  fee: decimal("fee", { precision: 15, scale: 2 }).default("0.00"),
  // Platform fee
  sellerAmount: decimal("seller_amount", { precision: 15, scale: 2 }).notNull(),
  // Amount seller receives after fees
  createdAt: timestamp("created_at").defaultNow()
});
var userStats = pgTable("user_stats", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
  totalBet: decimal("total_bet", { precision: 15, scale: 2 }).default("0.00"),
  totalWon: decimal("total_won", { precision: 15, scale: 2 }).default("0.00"),
  totalLost: decimal("total_lost", { precision: 15, scale: 2 }).default("0.00"),
  gamesPlayed: integer("games_played").default(0),
  gamesWon: integer("games_won").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var usersRelations = relations(users, ({ one, many }) => ({
  pets: many(userPets),
  coinflipGames: many(coinflipGames),
  chatMessages: many(chatMessages),
  stats: one(userStats),
  marketplaceListings: many(marketplaceListings),
  cryptoDeposits: many(cryptoDeposits),
  hostedGiveaways: many(giveaways),
  giveawayEntries: many(giveawayEntries)
}));
var petsRelations = relations(pets, ({ many }) => ({
  userPets: many(userPets),
  marketplaceListings: many(marketplaceListings),
  giveaways: many(giveaways)
}));
var userPetsRelations = relations(userPets, ({ one }) => ({
  user: one(users, {
    fields: [userPets.userId],
    references: [users.id]
  }),
  pet: one(pets, {
    fields: [userPets.petId],
    references: [pets.id]
  })
}));
var coinflipGamesRelations = relations(coinflipGames, ({ one, many }) => ({
  creator: one(users, {
    fields: [coinflipGames.creatorId],
    references: [users.id]
  }),
  joiner: one(users, {
    fields: [coinflipGames.joinerId],
    references: [users.id]
  }),
  winner: one(users, {
    fields: [coinflipGames.winnerId],
    references: [users.id]
  }),
  gamePets: many(coinflipGamePets)
}));
var coinflipGamePetsRelations = relations(coinflipGamePets, ({ one }) => ({
  game: one(coinflipGames, {
    fields: [coinflipGamePets.gameId],
    references: [coinflipGames.id]
  }),
  pet: one(pets, {
    fields: [coinflipGamePets.petId],
    references: [pets.id]
  }),
  user: one(users, {
    fields: [coinflipGamePets.userId],
    references: [users.id]
  })
}));
var chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  user: one(users, {
    fields: [chatMessages.userId],
    references: [users.id]
  })
}));
var userStatsRelations = relations(userStats, ({ one }) => ({
  user: one(users, {
    fields: [userStats.userId],
    references: [users.id]
  })
}));
var marketplaceListingsRelations = relations(marketplaceListings, ({ one }) => ({
  seller: one(users, {
    fields: [marketplaceListings.sellerId],
    references: [users.id]
  }),
  buyer: one(users, {
    fields: [marketplaceListings.buyerId],
    references: [users.id]
  }),
  pet: one(pets, {
    fields: [marketplaceListings.petId],
    references: [pets.id]
  })
}));
var cryptoDepositsRelations = relations(cryptoDeposits, ({ one }) => ({
  user: one(users, {
    fields: [cryptoDeposits.userId],
    references: [users.id]
  })
}));
var marketplaceTransactionsRelations = relations(marketplaceTransactions, ({ one }) => ({
  listing: one(marketplaceListings, {
    fields: [marketplaceTransactions.listingId],
    references: [marketplaceListings.id]
  }),
  buyer: one(users, {
    fields: [marketplaceTransactions.buyerId],
    references: [users.id]
  }),
  seller: one(users, {
    fields: [marketplaceTransactions.sellerId],
    references: [users.id]
  }),
  pet: one(pets, {
    fields: [marketplaceTransactions.petId],
    references: [pets.id]
  })
}));
var giveawaysRelations = relations(giveaways, ({ one, many }) => ({
  host: one(users, {
    fields: [giveaways.hostId],
    references: [users.id]
  }),
  winner: one(users, {
    fields: [giveaways.winnerId],
    references: [users.id]
  }),
  pet: one(pets, {
    fields: [giveaways.petId],
    references: [pets.id]
  }),
  entries: many(giveawayEntries)
}));
var giveawayEntriesRelations = relations(giveawayEntries, ({ one }) => ({
  giveaway: one(giveaways, {
    fields: [giveawayEntries.giveawayId],
    references: [giveaways.id]
  }),
  user: one(users, {
    fields: [giveawayEntries.userId],
    references: [users.id]
  })
}));
var insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});
var insertPetSchema = createInsertSchema(pets).omit({
  id: true,
  createdAt: true
});
var insertUserPetSchema = createInsertSchema(userPets).omit({
  id: true,
  obtainedAt: true
});
var insertCoinflipGameSchema = createInsertSchema(coinflipGames).omit({
  id: true,
  createdAt: true,
  completedAt: true
});
var insertCoinflipGamePetSchema = createInsertSchema(coinflipGamePets).omit({
  id: true,
  createdAt: true
});
var insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true
});
var insertUserSessionSchema = createInsertSchema(userSessions).omit({
  createdAt: true
});
var insertTaxTransactionSchema = createInsertSchema(taxTransactions).omit({
  id: true,
  createdAt: true
});
var insertUserStatsSchema = createInsertSchema(userStats).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});
var insertMarketplaceListingSchema = createInsertSchema(marketplaceListings).omit({
  id: true,
  createdAt: true,
  soldAt: true
});
var insertCryptoDepositSchema = createInsertSchema(cryptoDeposits).omit({
  id: true,
  createdAt: true,
  confirmedAt: true
});
var insertMarketplaceTransactionSchema = createInsertSchema(marketplaceTransactions).omit({
  id: true,
  createdAt: true
});
var insertGiveawaySchema = createInsertSchema(giveaways).omit({
  id: true,
  createdAt: true,
  completedAt: true
});
var insertGiveawayEntrySchema = createInsertSchema(giveawayEntries).omit({
  id: true,
  createdAt: true
});

// server/db.ts
import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
neonConfig.webSocketConstructor = ws;
if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?"
  );
}
var pool = new Pool({ connectionString: process.env.DATABASE_URL });
var db = drizzle({ client: pool, schema: schema_exports });

// server/storage.ts
import { eq, desc, and, or, ilike, sql } from "drizzle-orm";
var DatabaseStorage = class {
  // User operations
  async getUser(id) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  async getUserByUsername(username) {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }
  async getUserByRobloxId(robloxUserId) {
    const [user] = await db.select().from(users).where(eq(users.robloxUserId, robloxUserId));
    return user;
  }
  async createUser(userData) {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }
  async updateUser(id, updates) {
    const [user] = await db.update(users).set({ ...updates, updatedAt: /* @__PURE__ */ new Date() }).where(eq(users.id, id)).returning();
    return user;
  }
  async upsertUser(userData) {
    const [user] = await db.insert(users).values(userData).onConflictDoUpdate({
      target: users.id,
      set: {
        ...userData,
        updatedAt: /* @__PURE__ */ new Date()
      }
    }).returning();
    return user;
  }
  async setUserBalance(userId, newBalance) {
    const [updated] = await db.update(users).set({ balance: newBalance }).where(eq(users.id, userId)).returning();
    return updated;
  }
  // Pet operations
  async getAllPets() {
    return await db.select().from(pets).orderBy(desc(pets.value));
  }
  async getPet(id) {
    const [pet] = await db.select().from(pets).where(eq(pets.id, id));
    return pet;
  }
  async getPetsByRarity(rarity) {
    return await db.select().from(pets).where(eq(pets.rarity, rarity)).orderBy(desc(pets.value));
  }
  async searchPets(query) {
    return await db.select().from(pets).where(ilike(pets.name, `%${query}%`)).orderBy(desc(pets.value));
  }
  async createPet(pet) {
    const [created] = await db.insert(pets).values(pet).returning();
    return created;
  }
  async bulkCreatePets(petsData) {
    return await db.insert(pets).values(petsData).returning();
  }
  // User pet operations - returns individual pets instead of quantities
  async getUserPets(userId) {
    const userPetsData = await db.select({
      id: userPets.id,
      userId: userPets.userId,
      petId: userPets.petId,
      quantity: userPets.quantity,
      obtainedAt: userPets.obtainedAt,
      pet: pets
    }).from(userPets).innerJoin(pets, eq(userPets.petId, pets.id)).where(eq(userPets.userId, userId)).orderBy(desc(pets.value));
    const expandedPets = [];
    for (const userPet of userPetsData) {
      for (let i = 0; i < (userPet.quantity || 1); i++) {
        expandedPets.push({
          ...userPet,
          id: userPet.id + i * 1e6,
          // Create unique IDs for each individual pet
          quantity: 1
          // Each entry represents 1 pet
        });
      }
    }
    return expandedPets;
  }
  async addPetToUser(data) {
    const [existing] = await db.select().from(userPets).where(and(eq(userPets.userId, data.userId), eq(userPets.petId, data.petId)));
    if (existing) {
      const [updated] = await db.update(userPets).set({ quantity: sql`${userPets.quantity} + ${data.quantity || 1}` }).where(eq(userPets.id, existing.id)).returning();
      return updated;
    } else {
      const [created] = await db.insert(userPets).values(data).returning();
      return created;
    }
  }
  async removePetFromUser(userId, petId) {
    const [existing] = await db.select().from(userPets).where(and(eq(userPets.userId, userId), eq(userPets.petId, petId)));
    if (existing) {
      if (existing.quantity && existing.quantity > 1) {
        await db.update(userPets).set({ quantity: sql`${userPets.quantity} - 1` }).where(eq(userPets.id, existing.id));
      } else {
        await db.delete(userPets).where(eq(userPets.id, existing.id));
      }
    }
  }
  async removeUserPetById(userPetId) {
    console.log(`[removeUserPetById] Attempting to remove UserPet with ID: ${userPetId} (type: ${typeof userPetId})`);
    const realPetId = userPetId % 1e6;
    console.log(`[removeUserPetById] Extracted real database ID: ${realPetId} from expanded ID: ${userPetId}`);
    if (isNaN(realPetId)) {
      console.log(`[removeUserPetById] Invalid pet ID: ${userPetId}`);
      throw new Error(`Invalid pet ID: ${userPetId}`);
    }
    const [existing] = await db.select().from(userPets).where(eq(userPets.id, realPetId));
    console.log(`[removeUserPetById] Query executed for real ID ${realPetId}, found:`, existing ? "YES" : "NO");
    if (!existing) {
      console.log(`[removeUserPetById] No UserPet found with ID: ${realPetId}`);
      throw new Error(`UserPet with ID ${realPetId} not found`);
    }
    console.log(`[removeUserPetById] Found UserPet: ${JSON.stringify(existing)}`);
    if (existing.quantity && existing.quantity > 1) {
      console.log(`[removeUserPetById] Decreasing quantity from ${existing.quantity} to ${existing.quantity - 1}`);
      await db.update(userPets).set({ quantity: sql`${userPets.quantity} - 1` }).where(eq(userPets.id, realPetId));
    } else {
      console.log(`[removeUserPetById] Deleting UserPet record completely`);
      await db.delete(userPets).where(eq(userPets.id, realPetId));
    }
    console.log(`[removeUserPetById] Successfully processed UserPet with ID: ${realPetId}`);
  }
  // Coinflip operations  
  async createCoinflipGame(game, petIds) {
    const { createFairnessData: createFairnessData2 } = await Promise.resolve().then(() => (init_fairness(), fairness_exports));
    for (const petId of petIds) {
      await this.removePetFromUser(game.creatorId, petId);
    }
    const fairnessData = createFairnessData2();
    const gameData = {
      ...game,
      totalPets: petIds.length,
      gameId: fairnessData.gameId,
      serverSeed: fairnessData.serverSeed,
      serverSeedHash: fairnessData.serverSeedHash
    };
    const [created] = await db.insert(coinflipGames).values(gameData).returning();
    for (const petId of petIds) {
      await this.addPetToCoinflipGame({
        gameId: created.id,
        petId,
        userId: game.creatorId,
        side: "creator"
      });
    }
    try {
      console.log(`[createCoinflipGame] Sending Discord notification for new game ${created.id}`);
      let totalValue = 0;
      for (const petId of petIds) {
        const pet = await this.getPet(petId);
        if (pet) {
          totalValue += parseFloat(pet.value);
        }
      }
      const creator = await this.getUser(game.creatorId);
      const { sendCoinflipStartNotification: sendCoinflipStartNotification2 } = await Promise.resolve().then(() => (init_discordWebhook(), discordWebhook_exports));
      console.log(`[createCoinflipGame] Game ${created.id} details - Creator: ${creator?.username || game.creatorId}, Total Value: ${totalValue}, Pets: ${petIds.length}`);
      await sendCoinflipStartNotification2({
        gameId: created.id,
        creator: creator?.username || game.creatorId,
        totalValue: totalValue.toFixed(2),
        totalPets: petIds.length,
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      });
      console.log(`[createCoinflipGame] Discord notification sent successfully for game ${created.id}`);
    } catch (error) {
      console.error("[createCoinflipGame] Failed to send coinflip start notification:", error);
    }
    return created;
  }
  async createCoinflipGameWithoutRemoval(game, petIds) {
    const { generateServerSeed: generateServerSeed2, generateGameId: generateGameId2, generateServerSeedHash: generateServerSeedHash2 } = await Promise.resolve().then(() => (init_fairness(), fairness_exports));
    const gameId = generateGameId2();
    const serverSeed = generateServerSeed2();
    const serverSeedHash = generateServerSeedHash2(serverSeed);
    const gameData = {
      ...game,
      totalPets: petIds.length,
      gameId,
      serverSeed,
      serverSeedHash
    };
    const [created] = await db.insert(coinflipGames).values(gameData).returning();
    for (const petId of petIds) {
      await this.addPetToCoinflipGame({
        gameId: created.id,
        petId,
        userId: game.creatorId,
        side: "creator"
      });
    }
    try {
      console.log(`Sending Discord notification for new game ${created.id}`);
      let totalValue = 0;
      for (const petId of petIds) {
        const pet = await this.getPet(petId);
        if (pet) {
          totalValue += parseFloat(pet.value);
        }
      }
      const creator = await this.getUser(game.creatorId);
      const { sendCoinflipStartNotification: sendCoinflipStartNotification2 } = await Promise.resolve().then(() => (init_discordWebhook(), discordWebhook_exports));
      console.log(`Game ${created.id} details - Creator: ${creator?.username || game.creatorId}, Total Value: ${totalValue}, Pets: ${petIds.length}`);
      await sendCoinflipStartNotification2({
        gameId: created.id,
        creator: creator?.username || game.creatorId,
        totalValue: totalValue.toFixed(2),
        totalPets: petIds.length,
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      });
      console.log(`Discord notification sent successfully for game ${created.id}`);
    } catch (error) {
      console.error("Failed to send coinflip start notification:", error);
    }
    return created;
  }
  async joinCoinflipGame(gameId, joinerId, petIds, clientSeed) {
    const { generateClientSeed: generateClientSeed2 } = await Promise.resolve().then(() => (init_fairness(), fairness_exports));
    for (const petId of petIds) {
      await this.removePetFromUser(joinerId, petId);
    }
    const game = await db.select().from(coinflipGames).where(eq(coinflipGames.id, gameId)).then((rows) => rows[0]);
    if (!game) throw new Error("Game not found");
    const newTotalPets = game.totalPets + petIds.length;
    const finalClientSeed = clientSeed || generateClientSeed2();
    const [updated] = await db.update(coinflipGames).set({
      joinerId,
      status: "active",
      totalPets: newTotalPets,
      clientSeed: finalClientSeed
    }).where(eq(coinflipGames.id, gameId)).returning();
    for (const petId of petIds) {
      await this.addPetToCoinflipGame({
        gameId,
        petId,
        userId: joinerId,
        side: "joiner"
      });
    }
    return updated;
  }
  async joinCoinflipGameWithoutRemoval(gameId, joinerId, petIds, clientSeed) {
    const { generateClientSeed: generateClientSeed2 } = await Promise.resolve().then(() => (init_fairness(), fairness_exports));
    const game = await db.select().from(coinflipGames).where(eq(coinflipGames.id, gameId)).then((rows) => rows[0]);
    if (!game) throw new Error("Game not found");
    const newTotalPets = game.totalPets + petIds.length;
    const finalClientSeed = clientSeed || generateClientSeed2();
    const [updated] = await db.update(coinflipGames).set({
      joinerId,
      status: "active",
      totalPets: newTotalPets,
      clientSeed: finalClientSeed
    }).where(eq(coinflipGames.id, gameId)).returning();
    for (const petId of petIds) {
      await this.addPetToCoinflipGame({
        gameId,
        petId,
        userId: joinerId,
        side: "joiner"
      });
    }
    return updated;
  }
  async completeCoinflipGame(gameId) {
    const { completeFairnessData: completeFairnessData2, getCoinflipResult: getCoinflipResult2 } = await Promise.resolve().then(() => (init_fairness(), fairness_exports));
    const game = await this.getCoinflipGame(gameId);
    if (!game) throw new Error("Game not found");
    const fairnessData = {
      gameId: game.gameId,
      serverSeed: game.serverSeed,
      serverSeedHash: game.serverSeedHash,
      clientSeed: game.clientSeed
    };
    const completedFairness = completeFairnessData2(fairnessData, game.clientSeed);
    const result = completedFairness.result;
    const winnerId = result === game.creatorSide ? game.creatorId : game.joinerId;
    const gamePets = await this.getCoinflipGamePets(gameId);
    for (const gamePet of gamePets) {
      await this.addPetToUser({
        userId: winnerId,
        petId: gamePet.petId,
        quantity: 1
      });
    }
    let totalGameValue = 0;
    for (const gamePet of gamePets) {
      const pet = await this.getPet(gamePet.petId);
      if (pet) {
        totalGameValue += parseFloat(pet.value);
      }
    }
    let shouldTax = false;
    let targetTaxValue = 0;
    let taxRate = 0;
    let taxMessage = "";
    if (game.totalPets >= 5) {
      shouldTax = true;
      taxRate = 0.1;
      targetTaxValue = totalGameValue * 0.1;
      taxMessage = `flip with ${game.totalPets} pets ($${totalGameValue.toFixed(0)})`;
    }
    if (shouldTax && targetTaxValue > 0) {
      const gameWonPets = [];
      for (const gamePet of gamePets) {
        const pet = await this.getPet(gamePet.petId);
        if (pet) {
          gameWonPets.push({
            petId: gamePet.petId,
            pet
          });
        }
      }
      const sortedPets = gameWonPets.sort((a, b) => parseFloat(a.pet.value) - parseFloat(b.pet.value));
      const taxedPets = [];
      let currentTaxValue = 0;
      for (let i = 0; i < sortedPets.length && currentTaxValue < targetTaxValue; i++) {
        const petToTax = sortedPets[i];
        const petValue = parseFloat(petToTax.pet.value);
        currentTaxValue += petValue;
        await this.removePetFromUser(winnerId, petToTax.petId);
        await this.addPetToUser({
          userId: "test_1754530395721",
          petId: petToTax.petId,
          quantity: 1
        });
        await this.createTaxTransaction({
          gameId,
          petId: petToTax.petId,
          petName: petToTax.pet.name,
          petValue: petToTax.pet.value,
          taxAmount: petToTax.pet.value,
          // Full pet value since we're taking the whole pet
          taxRate: (taxRate * 100).toString(),
          fromUserId: winnerId,
          toUserId: "test_1754530395721",
          discordSent: false
        });
        taxedPets.push(petToTax);
      }
      if (taxedPets.length > 0) {
        const { sendTaxNotificationToDiscord: sendTaxNotificationToDiscord2 } = await Promise.resolve().then(() => (init_discordWebhook(), discordWebhook_exports));
        const winnerUser = await this.getUser(winnerId);
        const totalTaxValue = taxedPets.reduce((sum, pet) => sum + parseFloat(pet.pet.value), 0);
        await sendTaxNotificationToDiscord2({
          petName: `${taxedPets.length} pets (${taxMessage})`,
          petValue: totalGameValue.toFixed(2),
          taxAmount: totalTaxValue.toFixed(2),
          taxRate: Math.round(taxRate * 100),
          fromUser: winnerUser?.username || winnerId,
          gameId
        });
      }
    }
    const [updated] = await db.update(coinflipGames).set({
      result,
      winnerId,
      status: "completed",
      completedAt: /* @__PURE__ */ new Date(),
      clientSeed: completedFairness.clientSeed,
      randomSeed: completedFairness.randomSeed
    }).where(eq(coinflipGames.id, gameId)).returning();
    try {
      const loserId = winnerId === game.creatorId ? game.joinerId : game.creatorId;
      const playerBetValue = totalGameValue / 2;
      await this.incrementUserStats(winnerId, {
        bet: playerBetValue,
        won: totalGameValue,
        // Winner gets the full pot
        gamesPlayed: 1,
        gamesWon: 1
      });
      await this.incrementUserStats(loserId, {
        bet: playerBetValue,
        lost: playerBetValue,
        // Loser loses their bet
        gamesPlayed: 1
      });
      console.log(`Updated persistent stats: Winner ${winnerId} won \u20B5${totalGameValue}, Loser ${loserId} lost \u20B5${playerBetValue}`);
    } catch (error) {
      console.error("Failed to update persistent user stats:", error);
    }
    try {
      const winnerUser = await this.getUser(winnerId);
      const loserUser = await this.getUser(winnerId === game.creatorId ? game.joinerId : game.creatorId);
      const { sendCoinflipCompletedNotification: sendCoinflipCompletedNotification2 } = await Promise.resolve().then(() => (init_discordWebhook(), discordWebhook_exports));
      await sendCoinflipCompletedNotification2({
        gameId,
        winner: winnerUser?.username || winnerId,
        loser: loserUser?.username || "Unknown",
        totalValue: totalGameValue.toFixed(2),
        totalPets: game.totalPets,
        result,
        completedAt: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (error) {
      console.error("Failed to send coinflip completion notification:", error);
    }
    return updated;
  }
  async getCoinflipGames() {
    const games = await db.select().from(coinflipGames).orderBy(desc(coinflipGames.createdAt));
    const gamesWithUsers = [];
    for (const game of games) {
      const creator = await this.getUser(game.creatorId);
      const joiner = game.joinerId ? await this.getUser(game.joinerId) : void 0;
      const winner = game.winnerId ? await this.getUser(game.winnerId) : void 0;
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
          joinerPets
        });
      }
    }
    return gamesWithUsers;
  }
  async getActiveCoinflipGames() {
    const games = await db.select().from(coinflipGames).where(or(eq(coinflipGames.status, "waiting"), eq(coinflipGames.status, "active"))).orderBy(desc(coinflipGames.createdAt));
    const gamesWithUsers = [];
    for (const game of games) {
      const creator = await this.getUser(game.creatorId);
      const joiner = game.joinerId ? await this.getUser(game.joinerId) : void 0;
      const winner = game.winnerId ? await this.getUser(game.winnerId) : void 0;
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
          joinerPets
        });
      }
    }
    return gamesWithUsers;
  }
  async addPetToCoinflipGame(gamePet) {
    const [newGamePet] = await db.insert(coinflipGamePets).values(gamePet).returning();
    return newGamePet;
  }
  async getCoinflipGamePets(gameId) {
    return await db.select().from(coinflipGamePets).where(eq(coinflipGamePets.gameId, gameId));
  }
  async getCoinflipGame(gameId) {
    const [game] = await db.select().from(coinflipGames).where(eq(coinflipGames.id, gameId));
    if (!game) return void 0;
    const creator = await this.getUser(game.creatorId);
    const joiner = game.joinerId ? await this.getUser(game.joinerId) : void 0;
    const winner = game.winnerId ? await this.getUser(game.winnerId) : void 0;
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
    if (!creator) return void 0;
    return {
      ...game,
      creator,
      joiner,
      winner,
      creatorPets,
      joinerPets
    };
  }
  async deleteCoinflipGame(gameId) {
    await db.delete(coinflipGames).where(eq(coinflipGames.id, gameId));
  }
  async clearCompletedCoinflipGames() {
    const completedGames = await db.select({ id: coinflipGames.id }).from(coinflipGames).where(eq(coinflipGames.status, "completed"));
    for (const game of completedGames) {
      await db.delete(taxTransactions).where(eq(taxTransactions.gameId, game.id));
      await db.delete(coinflipGamePets).where(eq(coinflipGamePets.gameId, game.id));
    }
    await db.delete(coinflipGames).where(eq(coinflipGames.status, "completed"));
  }
  // Chat operations
  async createChatMessage(message) {
    const [created] = await db.insert(chatMessages).values(message).returning();
    return created;
  }
  async getRecentChatMessages(limit = 50) {
    return await db.select({
      id: chatMessages.id,
      userId: chatMessages.userId,
      message: chatMessages.message,
      createdAt: chatMessages.createdAt,
      user: users
    }).from(chatMessages).innerJoin(users, eq(chatMessages.userId, users.id)).orderBy(desc(chatMessages.createdAt)).limit(limit);
  }
  // Admin operations
  async getAllUsers() {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }
  async wipeAllPlayerPets() {
    await db.delete(userPets);
  }
  // Session operations
  async createSession(session) {
    const [created] = await db.insert(userSessions).values(session).returning();
    return created;
  }
  async getSession(sessionId) {
    const [session] = await db.select().from(userSessions).where(eq(userSessions.id, sessionId));
    return session;
  }
  async deleteSession(sessionId) {
    await db.delete(userSessions).where(eq(userSessions.id, sessionId));
  }
  // User stats operations
  async getUserCoinflipStats(userId) {
    try {
      const userGames = await db.select().from(coinflipGames).where(
        and(
          or(
            eq(coinflipGames.creatorId, userId),
            eq(coinflipGames.joinerId, userId)
          ),
          eq(coinflipGames.status, "completed")
        )
      );
      let totalBet = 0;
      let totalWon = 0;
      let totalLost = 0;
      let gamesWon = 0;
      for (const game of userGames) {
        const gamePets = await this.getCoinflipGamePets(game.id);
        let gameValue = 0;
        for (const gamePet of gamePets) {
          const pet = await this.getPet(gamePet.petId);
          if (pet) {
            gameValue += parseFloat(pet.value);
          }
        }
        const userBet = gameValue / 2;
        totalBet += userBet;
        if (game.winnerId === userId) {
          totalWon += gameValue;
          gamesWon++;
        } else {
          totalLost += userBet;
        }
      }
      const gamesPlayed = userGames.length;
      const winRate = gamesPlayed > 0 ? gamesWon / gamesPlayed * 100 : 0;
      const totalProfit = totalWon - totalLost;
      return {
        totalBet: Math.round(totalBet),
        totalProfit: Math.round(totalProfit),
        totalWon: Math.round(totalWon),
        totalLost: Math.round(totalLost),
        gamesPlayed,
        winRate: Math.round(winRate * 10) / 10
        // Round to 1 decimal
      };
    } catch (error) {
      console.error("Error in getUserCoinflipStats:", error);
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
  async getUserStats(userId) {
    const [stats] = await db.select().from(userStats).where(eq(userStats.userId, userId));
    if (!stats) {
      return await this.createUserStats({ userId });
    }
    return stats;
  }
  async createUserStats(stats) {
    const [newStats] = await db.insert(userStats).values(stats).returning();
    return newStats;
  }
  async updateUserStats(userId, updates) {
    await db.update(userStats).set({ ...updates, updatedAt: /* @__PURE__ */ new Date() }).where(eq(userStats.userId, userId));
  }
  async incrementUserStats(userId, data) {
    const currentStats = await this.getUserStats(userId);
    const newTotalBet = parseFloat(currentStats.totalBet) + (data.bet || 0);
    const newTotalWon = parseFloat(currentStats.totalWon) + (data.won || 0);
    const newTotalLost = parseFloat(currentStats.totalLost) + (data.lost || 0);
    const newGamesPlayed = currentStats.gamesPlayed + (data.gamesPlayed || 0);
    const newGamesWon = currentStats.gamesWon + (data.gamesWon || 0);
    await this.updateUserStats(userId, {
      totalBet: newTotalBet.toString(),
      totalWon: newTotalWon.toString(),
      totalLost: newTotalLost.toString(),
      gamesPlayed: newGamesPlayed,
      gamesWon: newGamesWon
    });
  }
  // Leaderboard operations - uses persistent userStats table to survive coinflip cleanup
  async getLeaderboardStats() {
    try {
      const usersWithStats = await db.select({
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        robloxUserId: users.robloxUserId,
        balance: users.balance
      }).from(users);
      const leaderboardData = [];
      for (const user of usersWithStats) {
        const stats = await this.getUserStats(user.id);
        const totalBet = parseFloat(stats.totalBet);
        const totalWon = parseFloat(stats.totalWon);
        const totalLost = parseFloat(stats.totalLost);
        const totalProfit = totalWon - totalLost;
        const winRate = stats.gamesPlayed > 0 ? stats.gamesWon / stats.gamesPlayed * 100 : 0;
        leaderboardData.push({
          rank: 0,
          // Will be set after sorting
          username: user.username,
          displayName: user.displayName,
          robloxUserId: user.robloxUserId,
          balance: user.balance || "0.00",
          gamesPlayed: stats.gamesPlayed,
          gamesWon: stats.gamesWon,
          winRate: Math.round(winRate * 10) / 10,
          // Round to 1 decimal
          totalProfit: Math.round(totalProfit),
          totalWager: Math.round(totalBet)
        });
      }
      leaderboardData.sort((a, b) => b.totalProfit - a.totalProfit);
      leaderboardData.forEach((user, index2) => {
        user.rank = index2 + 1;
      });
      return leaderboardData;
    } catch (error) {
      console.error("Error in getLeaderboardStats:", error);
      return [];
    }
  }
  async resetUserStats() {
    try {
      await db.delete(coinflipGames).where(eq(coinflipGames.status, "completed"));
      await db.delete(taxTransactions);
      await db.delete(userStats);
      await db.update(users).set({ balance: "1000.00" });
      console.log("User stats and leaderboard have been reset");
    } catch (error) {
      console.error("Error resetting user stats:", error);
      throw error;
    }
  }
  async cancelCoinflipGame(gameId, userId) {
    const game = await db.select().from(coinflipGames).where(and(eq(coinflipGames.id, gameId), eq(coinflipGames.creatorId, userId))).then((rows) => rows[0]);
    if (!game) {
      throw new Error("Game not found or you are not the creator");
    }
    if (game.status !== "waiting") {
      throw new Error("Cannot cancel game that is not waiting");
    }
    const gamePets = await db.select({
      petId: coinflipGamePets.petId
    }).from(coinflipGamePets).where(eq(coinflipGamePets.gameId, gameId));
    for (const gamePet of gamePets) {
      await this.addPetToUser({
        userId,
        petId: gamePet.petId,
        quantity: 1
      });
    }
    await db.delete(coinflipGamePets).where(eq(coinflipGamePets.gameId, gameId));
    await db.delete(coinflipGames).where(eq(coinflipGames.id, gameId));
    return { success: true };
  }
  // Tax operations
  async createTaxTransaction(transaction) {
    const [taxTransaction] = await db.insert(taxTransactions).values(transaction).returning();
    return taxTransaction;
  }
  async getTaxTransactions(limit = 50) {
    return await db.select().from(taxTransactions).orderBy(desc(taxTransactions.createdAt)).limit(limit);
  }
  async addTaxToAccount(amount) {
    return await this.updateUserBalance("test_1754530395721", amount);
  }
  async updateUserBalance(userId, amount) {
    const [user] = await db.update(users).set({ balance: sql`${users.balance} + ${amount}` }).where(eq(users.id, userId)).returning();
    return user;
  }
  // Admin inventory operations
  async resetUserInventory(userId) {
    await db.delete(userPets).where(eq(userPets.userId, userId));
  }
  async getUserInventory(userId) {
    return await db.select({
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
        status: pets.status
      }
    }).from(userPets).innerJoin(pets, eq(userPets.petId, pets.id)).where(eq(userPets.userId, userId)).orderBy(desc(pets.value));
  }
  // Marketplace operations
  async createMarketplaceListing(listing) {
    const [newListing] = await db.insert(marketplaceListings).values(listing).returning();
    return newListing;
  }
  async getMarketplaceListings(status = "active") {
    const listings = await db.select().from(marketplaceListings).leftJoin(users, eq(marketplaceListings.sellerId, users.id)).leftJoin(pets, eq(marketplaceListings.petId, pets.id)).where(eq(marketplaceListings.status, status)).orderBy(desc(marketplaceListings.createdAt));
    return listings.map((row) => ({
      ...row.marketplace_listings,
      seller: row.users,
      buyer: void 0,
      pet: row.pets
    }));
  }
  async getMarketplaceListing(id) {
    const [listing] = await db.select().from(marketplaceListings).leftJoin(users, eq(marketplaceListings.sellerId, users.id)).leftJoin(pets, eq(marketplaceListings.petId, pets.id)).where(eq(marketplaceListings.id, id));
    if (!listing) return void 0;
    return {
      ...listing.marketplace_listings,
      seller: listing.users,
      buyer: void 0,
      pet: listing.pets
    };
  }
  async updateMarketplaceListing(id, updates) {
    const [updated] = await db.update(marketplaceListings).set(updates).where(eq(marketplaceListings.id, id)).returning();
    return updated;
  }
  async purchaseMarketplaceListing(listingId, buyerId) {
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
    const platformFee = price * 0.05;
    const sellerAmount = price - platformFee;
    const [updatedListing] = await db.update(marketplaceListings).set({
      status: "sold",
      buyerId,
      soldAt: /* @__PURE__ */ new Date()
    }).where(eq(marketplaceListings.id, listingId)).returning();
    await this.addPetToUser({
      userId: buyerId,
      petId: listing.petId,
      quantity: 1
    });
    await this.updateUserBalance(buyerId, (buyerBalance - price).toString());
    const seller = await this.getUser(listing.sellerId);
    if (seller) {
      const sellerBalance = parseFloat(seller.balance);
      await this.updateUserBalance(listing.sellerId, (sellerBalance + sellerAmount).toString());
    }
    const transaction = await this.createMarketplaceTransaction({
      listingId,
      buyerId,
      sellerId: listing.sellerId,
      petId: listing.petId,
      price: listing.price,
      fee: platformFee.toString(),
      sellerAmount: sellerAmount.toString()
    });
    return { listing: updatedListing, transaction };
  }
  // Crypto deposits operations
  async createCryptoDeposit(deposit) {
    const [newDeposit] = await db.insert(cryptoDeposits).values(deposit).returning();
    return newDeposit;
  }
  async getCryptoDeposits(userId) {
    return await db.select().from(cryptoDeposits).where(eq(cryptoDeposits.userId, userId)).orderBy(desc(cryptoDeposits.createdAt));
  }
  async updateCryptoDeposit(id, updates) {
    const [updated] = await db.update(cryptoDeposits).set(updates).where(eq(cryptoDeposits.id, id)).returning();
    return updated;
  }
  async confirmCryptoDeposit(id) {
    const deposit = await db.select().from(cryptoDeposits).where(eq(cryptoDeposits.id, id));
    if (!deposit[0]) return void 0;
    const [confirmed] = await db.update(cryptoDeposits).set({
      status: "confirmed",
      confirmedAt: /* @__PURE__ */ new Date()
    }).where(eq(cryptoDeposits.id, id)).returning();
    const usdValue = parseFloat(confirmed.usdValue);
    await this.updateUserBalance(confirmed.userId, usdValue.toString());
    return confirmed;
  }
  // Marketplace transactions
  async getMarketplaceTransactions(userId) {
    let query = db.select().from(marketplaceTransactions).leftJoin(marketplaceListings, eq(marketplaceTransactions.listingId, marketplaceListings.id)).leftJoin(users, eq(marketplaceTransactions.buyerId, users.id)).leftJoin(pets, eq(marketplaceTransactions.petId, pets.id));
    if (userId) {
      query = query.where(
        or(
          eq(marketplaceTransactions.buyerId, userId),
          eq(marketplaceTransactions.sellerId, userId)
        )
      );
    }
    const transactions = await query.orderBy(desc(marketplaceTransactions.createdAt));
    return transactions.map((row) => ({
      ...row.marketplace_transactions,
      listing: row.marketplace_listings,
      buyer: row.users,
      seller: row.users,
      // This would need a second join for seller info
      pet: row.pets
    }));
  }
  async createMarketplaceTransaction(transaction) {
    const [newTransaction] = await db.insert(marketplaceTransactions).values(transaction).returning();
    return newTransaction;
  }
  // Giveaway operations
  async createGiveaway(giveaway) {
    const [newGiveaway] = await db.insert(giveaways).values(giveaway).returning();
    return newGiveaway;
  }
  async getActiveGiveaways() {
    const activeGiveaways = await db.select({
      giveaway: giveaways,
      host: users,
      pet: pets,
      entryCount: sql`(SELECT COUNT(*)::int FROM giveaway_entries WHERE giveaway_id = ${giveaways.id})`.as("entry_count")
    }).from(giveaways).leftJoin(users, eq(giveaways.hostId, users.id)).leftJoin(pets, eq(giveaways.petId, pets.id)).where(eq(giveaways.status, "active")).orderBy(desc(giveaways.createdAt));
    return activeGiveaways.map((row) => ({
      ...row.giveaway,
      host: row.host,
      pet: row.pet,
      entryCount: row.entryCount
    }));
  }
  async getGiveaway(id) {
    const [giveaway] = await db.select().from(giveaways).leftJoin(users, eq(giveaways.hostId, users.id)).leftJoin(pets, eq(giveaways.petId, pets.id)).where(eq(giveaways.id, id));
    if (!giveaway) return void 0;
    let winner = void 0;
    if (giveaway.giveaways.winnerId) {
      winner = await this.getUser(giveaway.giveaways.winnerId);
    }
    return {
      ...giveaway.giveaways,
      host: giveaway.users,
      winner,
      pet: giveaway.pets
    };
  }
  async enterGiveaway(giveawayId, userId) {
    const existing = await db.select().from(giveawayEntries).where(and(eq(giveawayEntries.giveawayId, giveawayId), eq(giveawayEntries.userId, userId)));
    if (existing.length > 0) {
      throw new Error("User already entered this giveaway");
    }
    const [entry] = await db.insert(giveawayEntries).values({ giveawayId, userId }).returning();
    return entry;
  }
  async completeGiveaway(giveawayId, winnerId) {
    const [updated] = await db.update(giveaways).set({
      status: "completed",
      winnerId
    }).where(eq(giveaways.id, giveawayId)).returning();
    if (!updated) {
      throw new Error("Giveaway not found");
    }
    const giveaway = await this.getGiveaway(giveawayId);
    if (giveaway) {
      await this.addPetToUser({
        userId: winnerId,
        petId: giveaway.petId
      });
    }
    return updated;
  }
  async getGiveawayEntries(giveawayId) {
    return await db.select().from(giveawayEntries).where(eq(giveawayEntries.giveawayId, giveawayId)).orderBy(giveawayEntries.createdAt);
  }
  async hasUserEnteredGiveaway(giveawayId, userId) {
    const entries = await db.select().from(giveawayEntries).where(and(eq(giveawayEntries.giveawayId, giveawayId), eq(giveawayEntries.userId, userId)));
    return entries.length > 0;
  }
};
var storage = new DatabaseStorage();

// server/robloxAuth.ts
import { randomBytes as randomBytes2 } from "crypto";
function generateVerificationCode() {
  return randomBytes2(16).toString("hex").slice(0, 8).toUpperCase();
}
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
async function getRobloxUserByUsername(username) {
  try {
    console.log(`Searching for Roblox user: ${username}`);
    const searchUrl = `https://users.roblox.com/v1/usernames/users`;
    console.log(`Search URL: ${searchUrl}`);
    const searchResponse = await fetch(searchUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "RobloxStudio/WinINet"
      },
      body: JSON.stringify({
        usernames: [username],
        excludeBannedUsers: true
      })
    });
    if (!searchResponse.ok) {
      console.log(`Search response not ok: ${searchResponse.status} ${searchResponse.statusText}`);
      const errorText = await searchResponse.text();
      console.log(`Error response text: ${errorText}`);
      if (searchResponse.status === 429) {
        console.log("Rate limited, waiting 2 seconds and retrying...");
        await delay(2e3);
        const retryResponse = await fetch(searchUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "User-Agent": "RobloxStudio/WinINet"
          },
          body: JSON.stringify({
            usernames: [username],
            excludeBannedUsers: true
          })
        });
        if (!retryResponse.ok) {
          console.log(`Retry also failed: ${retryResponse.status} ${retryResponse.statusText}`);
          return null;
        }
        const retryData = await retryResponse.json();
        const retryUser = retryData.data?.[0];
        if (retryUser) {
          return {
            id: retryUser.id,
            username: retryUser.name,
            displayName: retryUser.displayName
          };
        }
      }
      return null;
    }
    const searchData = await searchResponse.json();
    console.log(`Search data:`, searchData);
    const user = searchData.data?.[0];
    console.log(`Found user:`, user);
    if (!user) {
      console.log(`No user found for username: ${username}`);
      return null;
    }
    return {
      id: user.id,
      username: user.name,
      displayName: user.displayName
    };
  } catch (error) {
    console.error("Error fetching Roblox user:", error);
    return null;
  }
}
async function getRobloxUserDetails(userId) {
  try {
    console.log(`Fetching Roblox user details for userId: ${userId}`);
    const url = `https://users.roblox.com/v1/users/${userId}`;
    console.log(`User details URL: ${url}`);
    const response = await fetch(url, {
      headers: {
        "User-Agent": "RobloxStudio/WinINet"
      }
    });
    console.log(`User details response status: ${response.status} ${response.statusText}`);
    if (!response.ok) {
      const errorText = await response.text();
      console.log(`User details error response: ${errorText}`);
      return null;
    }
    const responseText = await response.text();
    console.log(`Raw response text: ${responseText}`);
    if (!responseText.trim().startsWith("{")) {
      console.log("Response is not JSON, might be HTML or other format");
      return null;
    }
    const userData = JSON.parse(responseText);
    console.log(`User details data:`, userData);
    return {
      id: userData.id,
      username: userData.name,
      displayName: userData.displayName,
      description: userData.description || ""
    };
  } catch (error) {
    console.error("Error fetching Roblox user details:", error);
    return null;
  }
}
function verifyCodeInBio(bio, verificationCode) {
  return bio.includes(verificationCode);
}
async function getRobloxAvatarUrl(userId, size = 180) {
  try {
    const response = await fetch(`https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${userId}&size=${size}x${size}&format=Png&isCircular=false`, {
      headers: {
        "User-Agent": "RobloxStudio/WinINet"
      }
    });
    if (!response.ok) {
      return null;
    }
    const data = await response.json();
    return data.data?.[0]?.imageUrl || null;
  } catch (error) {
    console.error("Error fetching Roblox avatar:", error);
    return null;
  }
}

// server/routes.ts
init_discordWebhook();

// server/data/pets.ts
var petData = [
  // Prismatic Tier - Highest Value
  {
    name: "Mega T Rex",
    image: "@assets/OIP-fotor-bg-remover-2025080915636_1754719009596.png",
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "200000",
    status: "stable"
  },
  {
    name: "Ascended Kitsune",
    image: "https://tr.rbxcdn.com/2c15b88c8cf1d52b8a89c8b5f6b8c8e8/150/150/Hat/Png",
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "2000000",
    status: "stable"
  },
  {
    name: "Rainbow Kitsune",
    image: "https://tr.rbxcdn.com/2c15b88c8cf1d52b8a89c8b5f6b8c8e8/150/150/Hat/Png",
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "1401500",
    status: "stable"
  },
  {
    name: "Shocked Kitsune",
    image: "https://tr.rbxcdn.com/2c15b88c8cf1d52b8a89c8b5f6b8c8e8/150/150/Hat/Png",
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "1401500",
    status: "stable"
  },
  {
    name: "Golden Kitsune",
    image: "https://tr.rbxcdn.com/2c15b88c8cf1d52b8a89c8b5f6b8c8e8/150/150/Hat/Png",
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "1401000",
    status: "stable"
  },
  {
    name: "Tranquil Kitsune",
    image: "https://tr.rbxcdn.com/2c15b88c8cf1d52b8a89c8b5f6b8c8e8/150/150/Hat/Png",
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "1401000",
    status: "stable"
  },
  {
    name: "IronSkin Kitsune",
    image: "https://tr.rbxcdn.com/2c15b88c8cf1d52b8a89c8b5f6b8c8e8/150/150/Hat/Png",
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "1401000",
    status: "stable"
  },
  {
    name: "Radiant Kitsune",
    image: "https://tr.rbxcdn.com/2c15b88c8cf1d52b8a89c8b5f6b8c8e8/150/150/Hat/Png",
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "1401000",
    status: "stable"
  },
  {
    name: "Shiny Kitsune",
    image: "https://tr.rbxcdn.com/2c15b88c8cf1d52b8a89c8b5f6b8c8e8/150/150/Hat/Png",
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "1400500",
    status: "stable"
  },
  {
    name: "Inverted Kitsune",
    image: "https://tr.rbxcdn.com/2c15b88c8cf1d52b8a89c8b5f6b8c8e8/150/150/Hat/Png",
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "1400500",
    status: "stable"
  },
  {
    name: "Frozen Kitsune",
    image: "https://tr.rbxcdn.com/2c15b88c8cf1d52b8a89c8b5f6b8c8e8/150/150/Hat/Png",
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "1400500",
    status: "stable"
  },
  {
    name: "Kitsune",
    image: "https://tr.rbxcdn.com/2c15b88c8cf1d52b8a89c8b5f6b8c8e8/150/150/Hat/Png",
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "1400000",
    status: "stable"
  },
  // Divine Tier - High Value
  {
    name: "Ascended Disco Bee",
    image: "https://tr.rbxcdn.com/3a8f2c1e4b9d6f5a8c7e2d1f9b4e6c8a/150/150/Hat/Png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "1200000",
    status: "stable"
  },
  {
    name: "Ascended Raccoon",
    image: "@assets/image_1754716385611.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "1100000",
    status: "stable"
  },
  {
    name: "Ascended Fennec Fox",
    image: "https://tr.rbxcdn.com/4d7e8f9a2b5c6e1d8f3a7c4e9b2d5f8a/150/150/Hat/Png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "950000",
    status: "stable"
  },
  {
    name: "Rainbow Disco Bee",
    image: "https://tr.rbxcdn.com/3a8f2c1e4b9d6f5a8c7e2d1f9b4e6c8a/150/150/Hat/Png",
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "1400000",
    status: "stable"
  },
  {
    name: "Shocked Disco Bee",
    image: "https://tr.rbxcdn.com/3a8f2c1e4b9d6f5a8c7e2d1f9b4e6c8a/150/150/Hat/Png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "601500",
    status: "stable"
  },
  {
    name: "Golden Disco Bee",
    image: "https://tr.rbxcdn.com/3a8f2c1e4b9d6f5a8c7e2d1f9b4e6c8a/150/150/Hat/Png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "601000",
    status: "stable"
  },
  {
    name: "Tranquil Disco Bee",
    image: "https://tr.rbxcdn.com/3a8f2c1e4b9d6f5a8c7e2d1f9b4e6c8a/150/150/Hat/Png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "601000",
    status: "stable"
  },
  {
    name: "Corrupted Disco Bee",
    image: "https://tr.rbxcdn.com/3a8f2c1e4b9d6f5a8c7e2d1f9b4e6c8a/150/150/Hat/Png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "601000",
    status: "stable"
  },
  {
    name: "IronSkin Disco Bee",
    image: "https://tr.rbxcdn.com/3a8f2c1e4b9d6f5a8c7e2d1f9b4e6c8a/150/150/Hat/Png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "601000",
    status: "stable"
  },
  {
    name: "Radiant Disco Bee",
    image: "https://tr.rbxcdn.com/3a8f2c1e4b9d6f5a8c7e2d1f9b4e6c8a/150/150/Hat/Png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "601000",
    status: "stable"
  },
  {
    name: "Shiny Disco Bee",
    image: "https://tr.rbxcdn.com/3a8f2c1e4b9d6f5a8c7e2d1f9b4e6c8a/150/150/Hat/Png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "600500",
    status: "stable"
  },
  {
    name: "Inverted Disco Bee",
    image: "https://tr.rbxcdn.com/3a8f2c1e4b9d6f5a8c7e2d1f9b4e6c8a/150/150/Hat/Png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "600500",
    status: "stable"
  },
  {
    name: "Frozen Disco Bee",
    image: "https://tr.rbxcdn.com/3a8f2c1e4b9d6f5a8c7e2d1f9b4e6c8a/150/150/Hat/Png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "600500",
    status: "stable"
  },
  {
    name: "Disco Bee",
    image: "https://tr.rbxcdn.com/3a8f2c1e4b9d6f5a8c7e2d1f9b4e6c8a/150/150/Hat/Png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "600000",
    status: "stable"
  },
  // Raccoon variants (all use custom raccoon image)
  {
    name: "Rainbow Raccoon",
    image: "@assets/image_1754716385611.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "501500",
    status: "stable"
  },
  {
    name: "Shocked Raccoon",
    image: "@assets/image_1754716385611.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "501500",
    status: "stable"
  },
  {
    name: "Golden Raccoon",
    image: "@assets/image_1754716385611.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "501000",
    status: "stable"
  },
  {
    name: "Tranquil Raccoon",
    image: "@assets/image_1754716385611.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "501000",
    status: "stable"
  },
  {
    name: "Corrupted Raccoon",
    image: "@assets/image_1754716385611.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "501000",
    status: "stable"
  },
  {
    name: "IronSkin Raccoon",
    image: "@assets/image_1754716385611.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "501000",
    status: "stable"
  },
  {
    name: "Radiant Raccoon",
    image: "@assets/image_1754716385611.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "501000",
    status: "stable"
  },
  {
    name: "Shiny Raccoon",
    image: "@assets/image_1754716385611.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "500500",
    status: "stable"
  },
  {
    name: "Inverted Raccoon",
    image: "@assets/image_1754716385611.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "500500",
    status: "stable"
  },
  {
    name: "Frozen Raccoon",
    image: "@assets/image_1754716385611.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "500500",
    status: "stable"
  },
  {
    name: "Raccoon",
    image: "@assets/image_1754716385611.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "500000",
    status: "stable"
  },
  // Fennec Fox variants
  {
    name: "Rainbow Fennec Fox",
    image: "https://tr.rbxcdn.com/4d7e8f9a2b5c6e1d8f3a7c4e9b2d5f8a/150/150/Hat/Png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "351500",
    status: "stable"
  },
  {
    name: "Shocked Fennec Fox",
    image: "https://tr.rbxcdn.com/4d7e8f9a2b5c6e1d8f3a7c4e9b2d5f8a/150/150/Hat/Png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "351500",
    status: "stable"
  },
  {
    name: "Golden Fennec Fox",
    image: "https://tr.rbxcdn.com/4d7e8f9a2b5c6e1d8f3a7c4e9b2d5f8a/150/150/Hat/Png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "351000",
    status: "stable"
  },
  {
    name: "Tranquil Fennec Fox",
    image: "https://tr.rbxcdn.com/4d7e8f9a2b5c6e1d8f3a7c4e9b2d5f8a/150/150/Hat/Png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "351000",
    status: "stable"
  },
  {
    name: "Corrupted Fennec Fox",
    image: "https://tr.rbxcdn.com/4d7e8f9a2b5c6e1d8f3a7c4e9b2d5f8a/150/150/Hat/Png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "351000",
    status: "stable"
  },
  {
    name: "IronSkin Fennec Fox",
    image: "https://tr.rbxcdn.com/4d7e8f9a2b5c6e1d8f3a7c4e9b2d5f8a/150/150/Hat/Png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "351000",
    status: "stable"
  },
  {
    name: "Radiant Fennec Fox",
    image: "https://tr.rbxcdn.com/4d7e8f9a2b5c6e1d8f3a7c4e9b2d5f8a/150/150/Hat/Png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "351000",
    status: "stable"
  },
  {
    name: "Shiny Fennec Fox",
    image: "https://tr.rbxcdn.com/4d7e8f9a2b5c6e1d8f3a7c4e9b2d5f8a/150/150/Hat/Png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "350500",
    status: "stable"
  },
  {
    name: "Inverted Fennec Fox",
    image: "https://tr.rbxcdn.com/4d7e8f9a2b5c6e1d8f3a7c4e9b2d5f8a/150/150/Hat/Png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "350500",
    status: "stable"
  },
  {
    name: "Frozen Fennec Fox",
    image: "https://tr.rbxcdn.com/4d7e8f9a2b5c6e1d8f3a7c4e9b2d5f8a/150/150/Hat/Png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "350500",
    status: "stable"
  },
  {
    name: "Fennec Fox",
    image: "https://tr.rbxcdn.com/4d7e8f9a2b5c6e1d8f3a7c4e9b2d5f8a/150/150/Hat/Png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "350000",
    status: "stable"
  },
  // Mythical Tier
  {
    name: "Ascended Butterfly",
    image: "https://tr.rbxcdn.com/1e4b7f2a9c5d8e3f6a9b2c5d8e1f4a7b/150/150/Hat/Png",
    rarity: "Mythical",
    limited: true,
    demand: 10,
    value: "940000",
    status: "stable"
  },
  {
    name: "Rainbow Butterfly",
    image: "https://tr.rbxcdn.com/1e4b7f2a9c5d8e3f6a9b2c5d8e1f4a7b/150/150/Hat/Png",
    rarity: "Mythical",
    limited: true,
    demand: 10,
    value: "341500",
    status: "stable"
  },
  {
    name: "Shocked Butterfly",
    image: "https://tr.rbxcdn.com/1e4b7f2a9c5d8e3f6a9b2c5d8e1f4a7b/150/150/Hat/Png",
    rarity: "Mythical",
    limited: true,
    demand: 10,
    value: "341500",
    status: "stable"
  },
  {
    name: "Golden Butterfly",
    image: "https://tr.rbxcdn.com/1e4b7f2a9c5d8e3f6a9b2c5d8e1f4a7b/150/150/Hat/Png",
    rarity: "Mythical",
    limited: true,
    demand: 10,
    value: "341000",
    status: "stable"
  },
  {
    name: "Tranquil Butterfly",
    image: "https://tr.rbxcdn.com/1e4b7f2a9c5d8e3f6a9b2c5d8e1f4a7b/150/150/Hat/Png",
    rarity: "Mythical",
    limited: true,
    demand: 10,
    value: "341000",
    status: "stable"
  },
  {
    name: "Corrupted Butterfly",
    image: "https://tr.rbxcdn.com/1e4b7f2a9c5d8e3f6a9b2c5d8e1f4a7b/150/150/Hat/Png",
    rarity: "Mythical",
    limited: true,
    demand: 10,
    value: "341000",
    status: "stable"
  },
  {
    name: "IronSkin Butterfly",
    image: "https://tr.rbxcdn.com/1e4b7f2a9c5d8e3f6a9b2c5d8e1f4a7b/150/150/Hat/Png",
    rarity: "Mythical",
    limited: true,
    demand: 10,
    value: "341000",
    status: "stable"
  },
  {
    name: "Radiant Butterfly",
    image: "https://tr.rbxcdn.com/1e4b7f2a9c5d8e3f6a9b2c5d8e1f4a7b/150/150/Hat/Png",
    rarity: "Mythical",
    limited: true,
    demand: 10,
    value: "341000",
    status: "stable"
  },
  {
    name: "Shiny Butterfly",
    image: "https://tr.rbxcdn.com/1e4b7f2a9c5d8e3f6a9b2c5d8e1f4a7b/150/150/Hat/Png",
    rarity: "Mythical",
    limited: true,
    demand: 10,
    value: "340500",
    status: "stable"
  },
  {
    name: "Inverted Butterfly",
    image: "https://tr.rbxcdn.com/1e4b7f2a9c5d8e3f6a9b2c5d8e1f4a7b/150/150/Hat/Png",
    rarity: "Mythical",
    limited: true,
    demand: 10,
    value: "340500",
    status: "stable"
  },
  {
    name: "Frozen Butterfly",
    image: "https://tr.rbxcdn.com/1e4b7f2a9c5d8e3f6a9b2c5d8e1f4a7b/150/150/Hat/Png",
    rarity: "Mythical",
    limited: true,
    demand: 10,
    value: "340500",
    status: "stable"
  },
  {
    name: "Butterfly",
    image: "https://tr.rbxcdn.com/1e4b7f2a9c5d8e3f6a9b2c5d8e1f4a7b/150/150/Hat/Png",
    rarity: "Mythical",
    limited: true,
    demand: 10,
    value: "340000",
    status: "stable"
  },
  // Legendary Tier
  {
    name: "Ascended French Fry Ferret",
    image: "https://tr.rbxcdn.com/5cfa89a0d3b1000103f01f1ab1b41e50/150/150/Hat/Png",
    rarity: "Legendary",
    limited: true,
    demand: 8,
    value: "740000",
    status: "stable"
  },
  {
    name: "Rainbow French Fry Ferret",
    image: "https://tr.rbxcdn.com/5cfa89a0d3b1000103f01f1ab1b41e50/150/150/Hat/Png",
    rarity: "Legendary",
    limited: true,
    demand: 8,
    value: "141500",
    status: "stable"
  },
  {
    name: "Shocked French Fry Ferret",
    image: "https://tr.rbxcdn.com/5cfa89a0d3b1000103f01f1ab1b41e50/150/150/Hat/Png",
    rarity: "Legendary",
    limited: true,
    demand: 8,
    value: "141500",
    status: "stable"
  },
  {
    name: "Golden French Fry Ferret",
    image: "https://tr.rbxcdn.com/5cfa89a0d3b1000103f01f1ab1b41e50/150/150/Hat/Png",
    rarity: "Legendary",
    limited: true,
    demand: 8,
    value: "141000",
    status: "stable"
  },
  {
    name: "Tranquil French Fry Ferret",
    image: "https://tr.rbxcdn.com/5cfa89a0d3b1000103f01f1ab1b41e50/150/150/Hat/Png",
    rarity: "Legendary",
    limited: true,
    demand: 8,
    value: "141000",
    status: "stable"
  },
  {
    name: "Corrupted French Fry Ferret",
    image: "https://tr.rbxcdn.com/5cfa89a0d3b1000103f01f1ab1b41e50/150/150/Hat/Png",
    rarity: "Legendary",
    limited: true,
    demand: 8,
    value: "141000",
    status: "stable"
  },
  {
    name: "IronSkin French Fry Ferret",
    image: "https://tr.rbxcdn.com/5cfa89a0d3b1000103f01f1ab1b41e50/150/150/Hat/Png",
    rarity: "Legendary",
    limited: true,
    demand: 8,
    value: "141000",
    status: "stable"
  },
  {
    name: "Radiant French Fry Ferret",
    image: "https://tr.rbxcdn.com/5cfa89a0d3b1000103f01f1ab1b41e50/150/150/Hat/Png",
    rarity: "Legendary",
    limited: true,
    demand: 8,
    value: "141000",
    status: "stable"
  },
  {
    name: "Shiny French Fry Ferret",
    image: "https://tr.rbxcdn.com/5cfa89a0d3b1000103f01f1ab1b41e50/150/150/Hat/Png",
    rarity: "Legendary",
    limited: true,
    demand: 8,
    value: "140500",
    status: "stable"
  },
  {
    name: "Inverted French Fry Ferret",
    image: "https://tr.rbxcdn.com/5cfa89a0d3b1000103f01f1ab1b41e50/150/150/Hat/Png",
    rarity: "Legendary",
    limited: true,
    demand: 8,
    value: "140500",
    status: "stable"
  },
  {
    name: "Frozen French Fry Ferret",
    image: "https://tr.rbxcdn.com/5cfa89a0d3b1000103f01f1ab1b41e50/150/150/Hat/Png",
    rarity: "Legendary",
    limited: true,
    demand: 8,
    value: "140500",
    status: "stable"
  },
  {
    name: "French Fry Ferret",
    image: "https://tr.rbxcdn.com/5cfa89a0d3b1000103f01f1ab1b41e50/150/150/Hat/Png",
    rarity: "Legendary",
    limited: true,
    demand: 8,
    value: "140000",
    status: "stable"
  },
  {
    name: "Mimic",
    image: "@assets/IMG_0205_1754930413273.webp",
    rarity: "Legendary",
    limited: true,
    demand: 8,
    value: "120000",
    status: "stable"
  },
  // Epic Tier
  {
    name: "Golden Griffin",
    image: "https://tr.rbxcdn.com/8f2d1c9b4e7a3d6f8c5e2a9b4d7f1c8e/150/150/Hat/Png",
    rarity: "Epic",
    limited: false,
    demand: 6,
    value: "45000",
    status: "stable"
  },
  {
    name: "Phoenix",
    image: "https://tr.rbxcdn.com/6d9c4f2e8b1a7e3d9c6f2b8e1a4d7c9f/150/150/Hat/Png",
    rarity: "Epic",
    limited: false,
    demand: 6,
    value: "38000",
    status: "stable"
  },
  {
    name: "Dragonfly",
    image: "@assets/image_1754720074723.png",
    rarity: "Epic",
    limited: false,
    demand: 5,
    value: "120000",
    status: "stable"
  },
  {
    name: "Unicorn",
    image: "https://tr.rbxcdn.com/7b5e2f8c1d4a9e6b7c2f5e8a1d4b7c9e/150/150/Hat/Png",
    rarity: "Epic",
    limited: false,
    demand: 5,
    value: "28000",
    status: "stable"
  },
  // Rare Tier
  {
    name: "Tiger",
    image: "https://tr.rbxcdn.com/9d2f6e1b4c8a7e3d6f9c2b5e8a1d4f7c/150/150/Hat/Png",
    rarity: "Rare",
    limited: false,
    demand: 4,
    value: "15000",
    status: "stable"
  },
  {
    name: "Wolf",
    image: "https://tr.rbxcdn.com/7c4e9b2f6d1a8e3c6f9b2d5e8a1c4f7b/150/150/Hat/Png",
    rarity: "Rare",
    limited: false,
    demand: 4,
    value: "12000",
    status: "stable"
  },
  {
    name: "Spaghetti Sloths",
    image: "@assets/image_1754960575752.png",
    rarity: "Rare",
    limited: false,
    demand: 4,
    value: "10000",
    status: "stable"
  },
  {
    name: "Eagle",
    image: "https://tr.rbxcdn.com/2b8f4d7c1e9a6f3b8d1c4f7e9a2d5c8f/150/150/Hat/Png",
    rarity: "Rare",
    limited: false,
    demand: 3,
    value: "5000",
    status: "stable"
  },
  {
    name: "Lion",
    image: "https://tr.rbxcdn.com/5e3c8f1b6d9a2f5e8c1d4f7b9a2e5c8f/150/150/Hat/Png",
    rarity: "Rare",
    limited: false,
    demand: 3,
    value: "7500",
    status: "stable"
  },
  // Common Tier
  {
    name: "Cat",
    image: "https://tr.rbxcdn.com/1f7b4e9c2d6a8f3e7b1d4c9f2e6a8b1d/150/150/Hat/Png",
    rarity: "Common",
    limited: false,
    demand: 2,
    value: "5000",
    status: "stable"
  },
  {
    name: "Dog",
    image: "https://tr.rbxcdn.com/4c9f2e7b1d6a8f3c9f2d5e8b1c4f7b9d/150/150/Hat/Png",
    rarity: "Common",
    limited: false,
    demand: 2,
    value: "4500",
    status: "stable"
  },
  {
    name: "Rabbit",
    image: "https://tr.rbxcdn.com/6f3c9e2b7d1a4f8c3e9b2d6f8a1c4e7f/150/150/Hat/Png",
    rarity: "Common",
    limited: false,
    demand: 1,
    value: "3000",
    status: "stable"
  },
  {
    name: "Hamster",
    image: "https://tr.rbxcdn.com/8e1d4c7f9b2a6e3d8c1f4b7e9a2d6c8e/150/150/Hat/Png",
    rarity: "Common",
    limited: false,
    demand: 1,
    value: "2500",
    status: "stable"
  },
  {
    name: "Fish",
    image: "https://tr.rbxcdn.com/2d7f1c8e4b9a6d3f7c1e4b8d9a2f6c7d/150/150/Hat/Png",
    rarity: "Common",
    limited: false,
    demand: 1,
    value: "1500",
    status: "stable"
  },
  // Raiju variants (all use custom raiju image)
  {
    name: "Raiju",
    image: "@assets/image_1755013447951.png",
    rarity: "Epic",
    limited: true,
    demand: 6,
    value: "40000",
    status: "stable"
  },
  {
    name: "Shiny Raiju",
    image: "@assets/image_1755013447951.png",
    rarity: "Epic",
    limited: true,
    demand: 6,
    value: "40000",
    status: "stable"
  },
  {
    name: "Frozen Raiju",
    image: "@assets/image_1755013447951.png",
    rarity: "Epic",
    limited: true,
    demand: 6,
    value: "40000",
    status: "stable"
  },
  {
    name: "Inverted Raiju",
    image: "@assets/image_1755013447951.png",
    rarity: "Epic",
    limited: true,
    demand: 6,
    value: "40000",
    status: "stable"
  },
  {
    name: "Golden Raiju",
    image: "@assets/image_1755013447951.png",
    rarity: "Epic",
    limited: true,
    demand: 6,
    value: "40000",
    status: "stable"
  },
  {
    name: "Rainbow Raiju",
    image: "@assets/image_1755013447951.png",
    rarity: "Epic",
    limited: true,
    demand: 6,
    value: "40000",
    status: "stable"
  },
  {
    name: "Shocked Raiju",
    image: "@assets/image_1755013447951.png",
    rarity: "Epic",
    limited: true,
    demand: 6,
    value: "40000",
    status: "stable"
  },
  {
    name: "Tranquil Raiju",
    image: "@assets/image_1755013447951.png",
    rarity: "Epic",
    limited: true,
    demand: 6,
    value: "40000",
    status: "stable"
  },
  {
    name: "Radiant Raiju",
    image: "@assets/image_1755013447951.png",
    rarity: "Epic",
    limited: true,
    demand: 6,
    value: "40000",
    status: "stable"
  },
  {
    name: "IronSkin Raiju",
    image: "@assets/image_1755013447951.png",
    rarity: "Epic",
    limited: true,
    demand: 6,
    value: "40000",
    status: "stable"
  },
  {
    name: "Corrupted Raiju",
    image: "@assets/image_1755013447951.png",
    rarity: "Epic",
    limited: true,
    demand: 6,
    value: "40000",
    status: "stable"
  },
  {
    name: "Ascended Raiju",
    image: "@assets/image_1755013447951.png",
    rarity: "Divine",
    limited: true,
    demand: 8,
    value: "40000",
    status: "stable"
  }
];

// server/routes.ts
async function isAuthenticated(req, res, next) {
  const sessionId = req.cookies?.sessionId;
  if (!sessionId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  try {
    const session = await storage.getSession(sessionId);
    if (!session || new Date(session.expires) < /* @__PURE__ */ new Date()) {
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
async function isAdmin(req, res, next) {
  const ADMIN_ROBLOX_IDS = ["8276287993", "2273829968", "8708889696"];
  try {
    const userId = req.user.id;
    const user = await storage.getUser(userId);
    const userRobloxId = user?.robloxUserId || user?.["roblox_user_id"];
    if (!user || !userRobloxId || !ADMIN_ROBLOX_IDS.includes(userRobloxId)) {
      return res.status(403).json({ message: "Admin access required" });
    }
    next();
  } catch (error) {
    console.error("Error checking admin permissions:", error);
    return res.status(500).json({ message: "Failed to verify admin permissions" });
  }
}
async function registerRoutes(app2) {
  app2.use(cookieParser());
  app2.get("/health", (req, res) => {
    res.status(200).json({
      status: "healthy",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      uptime: process.uptime()
    });
  });
  app2.get("/healthz", (req, res) => {
    res.status(200).json({ status: "ok" });
  });
  app2.get("/_health", (req, res) => {
    res.status(200).json({ status: "ok" });
  });
  app2.get("/api/auth/request-verification", async (req, res) => {
    console.error("ERROR: GET request received instead of POST for /api/auth/request-verification");
    console.error("This indicates the frontend is navigating to the URL instead of making a fetch request");
    res.status(405).json({
      error: "Method Not Allowed",
      message: "This endpoint requires POST method",
      received: "GET"
    });
  });
  app2.post("/api/auth/request-verification", async (req, res) => {
    try {
      const { username } = req.body;
      if (!username || typeof username !== "string") {
        return res.status(400).json({ message: "Username is required" });
      }
      const robloxUser = await getRobloxUserByUsername(username);
      if (!robloxUser) {
        return res.status(404).json({ message: "Roblox user not found" });
      }
      const existingUser = await storage.getUserByUsername(username);
      const verificationCode = generateVerificationCode();
      const expiryTime = new Date(Date.now() + 30 * 60 * 1e3);
      if (existingUser) {
        await storage.updateUser(existingUser.id, {
          robloxUserId: robloxUser.id.toString(),
          verificationCode,
          verificationExpiry: expiryTime
        });
      } else {
        const userId = `roblox_${robloxUser.id}`;
        await storage.createUser({
          id: userId,
          username: robloxUser.username,
          displayName: robloxUser.displayName,
          robloxUserId: robloxUser.id.toString(),
          verificationCode,
          verificationExpiry: expiryTime,
          balance: "100.00"
          // Starting balance
        });
      }
      res.json({
        username: robloxUser.username,
        displayName: robloxUser.displayName,
        verificationCode,
        expiresAt: expiryTime.toISOString()
      });
    } catch (error) {
      console.error("Error requesting verification:", error);
      res.status(500).json({ message: "Failed to request verification" });
    }
  });
  app2.post("/api/auth/verify", async (req, res) => {
    try {
      const { username } = req.body;
      console.log(`Verification request for username: ${username}`);
      if (!username) {
        return res.status(400).json({ message: "Username is required" });
      }
      const user = await storage.getUserByUsername(username);
      console.log(`User from database:`, user);
      if (!user || !user.verificationCode || !user.verificationExpiry) {
        console.log(`No verification request found for user: ${username}`);
        return res.status(404).json({ message: "No verification request found" });
      }
      if (user.verificationExpiry < /* @__PURE__ */ new Date()) {
        console.log(`Verification code expired for user: ${username}`);
        return res.status(400).json({ message: "Verification code expired" });
      }
      console.log(`Getting Roblox user details for userId: ${user.robloxUserId}`);
      const robloxUser = await getRobloxUserDetails(parseInt(user.robloxUserId));
      if (!robloxUser) {
        console.log(`Failed to get Roblox user details for userId: ${user.robloxUserId}`);
        return res.status(404).json({ message: "Roblox user not found" });
      }
      if (!verifyCodeInBio(robloxUser.description, user.verificationCode)) {
        return res.status(400).json({ message: "Verification code not found in bio" });
      }
      const avatarUrl = await getRobloxAvatarUrl(parseInt(user.robloxUserId));
      const verifiedUser = await storage.updateUser(user.id, {
        isVerified: true,
        verificationCode: null,
        verificationExpiry: null,
        profileImageUrl: avatarUrl
      });
      const sessionId = generateVerificationCode();
      const sessionExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1e3);
      await storage.createSession({
        id: sessionId,
        userId: user.id,
        expires: sessionExpiry
      });
      res.cookie("sessionId", sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 7 * 24 * 60 * 60 * 1e3,
        // 7 days
        sameSite: "strict"
      });
      res.json({
        success: true,
        user: verifiedUser
      });
    } catch (error) {
      console.error("Error verifying user:", error);
      res.status(500).json({ message: "Failed to verify user" });
    }
  });
  app2.post("/api/auth/logout", async (req, res) => {
    const sessionId = req.cookies?.sessionId;
    if (sessionId) {
      await storage.deleteSession(sessionId);
      res.clearCookie("sessionId");
    }
    res.json({ success: true });
  });
  app2.post("/api/admin/init-pets", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const existingPets = await storage.getAllPets();
      if (existingPets.length > 0) {
        return res.json({ message: "Pets already initialized", count: existingPets.length });
      }
      const pets2 = await storage.bulkCreatePets(petData);
      res.json({ message: "Pets initialized successfully", count: pets2.length });
    } catch (error) {
      console.error("Error initializing pets:", error);
      res.status(500).json({ message: "Failed to initialize pets" });
    }
  });
  app2.get("/api/auth/user", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  app2.get("/api/user/:userId/stats", async (req, res) => {
    try {
      const { userId } = req.params;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      const userStats2 = await storage.getUserStats(userId);
      const totalProfit = parseFloat(userStats2.totalWon) - parseFloat(userStats2.totalLost);
      const winRate = userStats2.gamesPlayed > 0 ? userStats2.gamesWon / userStats2.gamesPlayed * 100 : 0;
      res.json({
        totalBet: Math.round(parseFloat(userStats2.totalBet)),
        totalProfit: Math.round(totalProfit),
        totalWon: Math.round(parseFloat(userStats2.totalWon)),
        totalLost: Math.round(parseFloat(userStats2.totalLost)),
        gamesPlayed: userStats2.gamesPlayed,
        winRate: Math.round(winRate * 10) / 10
      });
    } catch (error) {
      console.error("Error fetching user stats:", error);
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
  app2.post("/api/user/tip-pet", isAuthenticated, async (req, res) => {
    try {
      const { recipientId, userPetId } = req.body;
      const senderId = req.user.id;
      if (!recipientId || !userPetId) {
        return res.status(400).json({ message: "Invalid tip data" });
      }
      const senderPets = await storage.getUserPets(senderId);
      const userPet = senderPets.find((up) => up.id === userPetId);
      if (!userPet) {
        return res.status(400).json({ message: "You don't own this pet" });
      }
      const recipient = await storage.getUser(recipientId);
      if (!recipient) {
        return res.status(404).json({ message: "Recipient not found" });
      }
      const pet = await storage.getPet(userPet.petId);
      if (!pet) {
        return res.status(404).json({ message: "Pet not found" });
      }
      console.log(`[tip-pet] Attempting to remove UserPet ID: ${userPetId} (type: ${typeof userPetId}) from user ${senderId}`);
      console.log(`[tip-pet] UserPet details:`, JSON.stringify(userPet));
      console.log(`[tip-pet] UserPet.id: ${userPet.id} (type: ${typeof userPet.id})`);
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
  app2.get("/api/avatar/:userId", async (req, res) => {
    try {
      const userId = req.params.userId;
      console.log(`Fetching avatar for user ID: ${userId}`);
      const tryUrls = [
        `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${userId}&size=150x150&format=Png&isCircular=false`,
        `https://thumbnails.roblox.com/v1/users/avatar?userIds=${userId}&size=150x150&format=Png`,
        `https://www.roblox.com/headshot-thumbnail/image?userId=${userId}&width=150&height=150&format=png`
      ];
      for (const url of tryUrls) {
        try {
          const response = await fetch(url);
          if (url.includes("thumbnails.roblox.com")) {
            const data = await response.json();
            if (data.data && data.data.length > 0) {
              const avatarData = data.data[0];
              if (avatarData.imageUrl && (avatarData.state === "Completed" || avatarData.state === "InReview")) {
                console.log(`Avatar found for user ${userId} from ${url}: ${avatarData.imageUrl}`);
                return res.json({ avatarUrl: avatarData.imageUrl });
              }
            }
          } else {
            if (response.ok && response.headers.get("content-type")?.includes("image")) {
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
      res.status(404).json({ message: "Avatar not found" });
    } catch (error) {
      console.error("Error fetching avatar:", error);
      res.status(500).json({ message: "Failed to fetch avatar" });
    }
  });
  app2.get("/api/pets", async (req, res) => {
    try {
      const { rarity, search } = req.query;
      let pets2;
      if (search) {
        pets2 = await storage.searchPets(search);
      } else if (rarity && rarity !== "All Rarities") {
        pets2 = await storage.getPetsByRarity(rarity);
      } else {
        pets2 = await storage.getAllPets();
      }
      res.json(pets2);
    } catch (error) {
      console.error("Error fetching pets:", error);
      res.status(500).json({ message: "Failed to fetch pets" });
    }
  });
  app2.get("/api/user/pets", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.id;
      const pets2 = await storage.getUserPets(userId);
      res.json(pets2);
    } catch (error) {
      console.error("Error fetching user pets:", error);
      res.status(500).json({ message: "Failed to fetch user pets" });
    }
  });
  app2.post("/api/admin/add-pet-to-user", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const data = insertUserPetSchema.parse(req.body);
      const { userId, petId, quantity } = data;
      console.log("Fetching user, pet, and admin details...");
      const user = await storage.getUser(userId);
      const pet = await storage.getPet(petId);
      const adminUser = await storage.getUser(req.user.id);
      console.log("User:", user?.username);
      console.log("Pet:", pet?.name);
      console.log("Admin:", adminUser?.username);
      if (!user || !pet) {
        console.log("Missing user or pet data");
        return res.status(404).json({ error: "User or pet not found" });
      }
      const adminUsername = adminUser?.username || "System Admin";
      console.log("Adding pet to user inventory...");
      const userPet = await storage.addPetToUser(data);
      console.log("=== PREPARING DISCORD WEBHOOK ===");
      const totalValue = parseFloat(pet.value) * quantity;
      console.log("Total value calculated:", totalValue);
      try {
        console.log("Calling sendDepositNotificationToDiscord...");
        const webhookSuccess = await sendDepositNotificationToDiscord({
          username: user.username,
          petName: pet.name,
          quantity,
          petValue: pet.value,
          totalValue,
          adminUser: adminUsername
        });
        if (webhookSuccess) {
          console.log("\u2705 Discord deposit notification sent successfully");
        } else {
          console.log("\u274C Discord deposit notification failed to send");
        }
      } catch (webhookError) {
        console.log("\u{1F4A5} Error sending Discord deposit notification:", webhookError);
      }
      console.log("=== DEPOSIT COMPLETE ===");
      res.json(userPet);
    } catch (error) {
      console.error("Error adding pet to user:", error);
      res.status(500).json({ message: "Failed to add pet to user" });
    }
  });
  app2.post("/api/admin/add-sample-pets", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const userId = req.user.id;
      const pets2 = await storage.getAllPets();
      const samplePets = pets2.slice(0, 10);
      for (const pet of samplePets) {
        await storage.addPetToUser({
          userId,
          petId: pet.id,
          quantity: Math.floor(Math.random() * 3) + 1
          // 1-3 pets
        });
      }
      res.json({ message: `Added ${samplePets.length} sample pets to your inventory` });
    } catch (error) {
      console.error("Error adding sample pets:", error);
      res.status(500).json({ message: "Failed to add sample pets" });
    }
  });
  app2.get("/api/coinflip/games", async (req, res) => {
    try {
      const games = await storage.getCoinflipGames();
      res.json(games);
    } catch (error) {
      console.error("Error fetching coinflip games:", error);
      res.status(500).json({ message: "Failed to fetch coinflip games" });
    }
  });
  app2.post("/api/coinflip/create", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.id;
      const { petIds, creatorSide } = req.body;
      console.log(`[API] Creating coinflip game for user ${userId} with ${petIds?.length || 0} pets, side: ${creatorSide}`);
      if (!petIds || !Array.isArray(petIds) || petIds.length === 0) {
        console.log("[API] Error: Must select at least one pet");
        return res.status(400).json({ message: "Must select at least one pet" });
      }
      if (!creatorSide || creatorSide !== "heads" && creatorSide !== "tails") {
        console.log("[API] Error: Invalid creator side:", creatorSide);
        return res.status(400).json({ message: "Must select heads or tails" });
      }
      const userPets2 = await storage.getUserPets(userId);
      for (const userPetId of petIds) {
        const userPet = userPets2.find((up) => up.id === userPetId);
        if (!userPet) {
          return res.status(400).json({ message: "You don't own one or more of these pets" });
        }
      }
      for (const userPetId of petIds) {
        const userPet = userPets2.find((up) => up.id === userPetId);
        if (userPet) {
          await storage.removePetFromUser(userId, userPet.petId);
        }
      }
      const petTypeIds = [];
      for (const userPetId of petIds) {
        const userPet = userPets2.find((up) => up.id === userPetId);
        if (userPet) {
          petTypeIds.push(userPet.petId);
        }
      }
      const gameData = {
        creatorId: userId,
        creatorSide,
        status: "waiting"
      };
      const game = await storage.createCoinflipGameWithoutRemoval(gameData, petTypeIds);
      res.json(game);
    } catch (error) {
      console.error("Error creating coinflip game:", error);
      res.status(500).json({ message: "Failed to create coinflip game" });
    }
  });
  app2.post("/api/coinflip/join/:gameId", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.id;
      const gameId = parseInt(req.params.gameId);
      const { petIds, clientSeed } = req.body;
      if (!petIds || !Array.isArray(petIds) || petIds.length === 0) {
        return res.status(400).json({ message: "Must select at least one pet" });
      }
      const gameData = await storage.getCoinflipGame(gameId);
      if (!gameData) {
        return res.status(404).json({ message: "Game not found" });
      }
      if (gameData.status !== "waiting") {
        return res.status(400).json({ message: "Game is no longer available for joining" });
      }
      if (gameData.creatorId === userId) {
        return res.status(400).json({ message: "You cannot join your own game" });
      }
      const userPets2 = await storage.getUserPets(userId);
      for (const userPetId of petIds) {
        const userPet = userPets2.find((up) => up.id === userPetId);
        if (!userPet) {
          return res.status(400).json({ message: "You don't own one or more of these pets" });
        }
      }
      const creatorPets = gameData.creatorPets || [];
      let joinerTotalValue = 0;
      for (const userPetId of petIds) {
        const userPet = userPets2.find((up) => up.id === userPetId);
        if (userPet) {
          joinerTotalValue += parseFloat(userPet.pet.value);
        }
      }
      const creatorTotalValue = creatorPets.reduce((sum, pet) => sum + parseFloat(pet.value), 0);
      const valueDifference = Math.abs(creatorTotalValue - joinerTotalValue);
      const maxAllowedDifference = Math.max(creatorTotalValue, joinerTotalValue) * 0.1;
      if (valueDifference > maxAllowedDifference) {
        return res.status(400).json({
          message: `Pet values must be within 10% of each other. Your pets (\u20B5${joinerTotalValue.toFixed(2)}) vs Creator's pets (\u20B5${creatorTotalValue.toFixed(2)})`
        });
      }
      for (const userPetId of petIds) {
        const userPet = userPets2.find((up) => up.id === userPetId);
        if (userPet) {
          await storage.removePetFromUser(userId, userPet.petId);
        }
      }
      const petTypeIds = [];
      for (const userPetId of petIds) {
        const userPet = userPets2.find((up) => up.id === userPetId);
        if (userPet) {
          petTypeIds.push(userPet.petId);
        }
      }
      const game = await storage.joinCoinflipGameWithoutRemoval(gameId, userId, petTypeIds);
      setTimeout(async () => {
        try {
          await storage.completeCoinflipGame(gameId);
        } catch (error) {
          console.error("Error completing coinflip game:", error);
        }
      }, 500);
      res.json(game);
    } catch (error) {
      console.error("Error joining coinflip game:", error);
      res.status(500).json({ message: "Failed to join coinflip game" });
    }
  });
  app2.get("/api/coinflip/fairness/:gameId", async (req, res) => {
    try {
      const gameId = parseInt(req.params.gameId);
      const game = await storage.getCoinflipGame(gameId);
      if (!game) {
        return res.status(404).json({ message: "Game not found" });
      }
      const fairnessData = {
        gameId: game.gameId,
        serverSeedHash: game.serverSeedHash,
        clientSeed: game.clientSeed,
        randomSeed: game.randomSeed,
        serverSeed: game.status === "completed" ? game.serverSeed : null
        // Only reveal server seed after completion
      };
      res.json(fairnessData);
    } catch (error) {
      console.error("Error fetching fairness data:", error);
      res.status(500).json({ message: "Failed to fetch fairness data" });
    }
  });
  app2.delete("/api/coinflip/cancel/:gameId", isAuthenticated, async (req, res) => {
    try {
      const gameId = parseInt(req.params.gameId);
      const userId = req.user.id;
      const result = await storage.cancelCoinflipGame(gameId, userId);
      res.json(result);
    } catch (error) {
      console.error("Error cancelling coinflip game:", error);
      res.status(500).json({ message: "Failed to cancel game" });
    }
  });
  app2.get("/api/admin/tax-transactions", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const transactions = await storage.getTaxTransactions(100);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching tax transactions:", error);
      res.status(500).json({ message: "Failed to fetch tax transactions" });
    }
  });
  app2.get("/api/admin/tax-account-balance", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const taxAccount = await storage.getUser("sellersell23424");
      res.json({ balance: taxAccount?.balance || "0.00" });
    } catch (error) {
      console.error("Error fetching tax account balance:", error);
      res.status(500).json({ message: "Failed to fetch tax account balance" });
    }
  });
  app2.get("/api/chat/messages", async (req, res) => {
    try {
      console.log("Chat messages API called");
      const messages = await storage.getRecentChatMessages();
      console.log("Retrieved messages:", messages.length);
      console.log("Sample message:", messages[0]);
      res.json(messages.reverse());
    } catch (error) {
      console.error("Error fetching chat messages:", error);
      res.status(500).json({ message: "Failed to fetch chat messages" });
    }
  });
  app2.get("/api/admin/users", isAuthenticated, isAdmin, async (req, res) => {
    try {
      console.log("Admin users request - isAuthenticated:", req.isAuthenticated ? req.isAuthenticated() : false);
      console.log("Admin users request - user:", req.user);
      const users2 = await storage.getAllUsers();
      res.json(users2);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });
  app2.post("/api/test/create-bot", async (req, res) => {
    try {
      const config = req.body;
      res.json({
        success: true,
        message: "Bot simulation initialized",
        bot: { name: config.name, id: `bot_${Date.now()}` }
      });
    } catch (error) {
      console.error("Error creating bot:", error);
      res.status(400).json({ error: error.message || "Failed to create bot" });
    }
  });
  app2.post("/api/test/start-bot", async (req, res) => {
    try {
      const { botName } = req.body;
      setTimeout(async () => {
        try {
          const games = await storage.getActiveCoinflipGames();
          const waitingGames = games.filter((g) => g.status === "waiting" && !g.joiner);
          if (waitingGames.length > 0) {
            const gameToJoin = waitingGames[Math.floor(Math.random() * waitingGames.length)];
            const pets2 = await storage.getAllPets();
            if (pets2.length > 0) {
              const randomPet = pets2[Math.floor(Math.random() * pets2.length)];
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
              await storage.joinCoinflipGame(gameToJoin.id, botUser.id, [randomPet.id]);
            }
          }
        } catch (err) {
          console.log("Bot simulation error:", err);
        }
      }, 2e3);
      res.json({
        success: true,
        message: `Bot ${botName} will join an existing game shortly`,
        botName
      });
    } catch (error) {
      console.error("Error starting bot:", error);
      res.status(400).json({ error: error.message || "Failed to start bot" });
    }
  });
  app2.post("/api/test/stop-bot", async (req, res) => {
    try {
      const { botName } = req.body;
      res.json({
        success: true,
        message: `Bot ${botName} simulation stopped`,
        botName
      });
    } catch (error) {
      console.error("Error stopping bot:", error);
      res.status(400).json({ error: error.message || "Failed to stop bot" });
    }
  });
  app2.post("/api/test/create-chat", async (req, res) => {
    try {
      const { userId, message } = req.body;
      const chatMessage = await storage.createChatMessage({
        userId,
        message
      });
      res.json({ success: true, chatMessage });
    } catch (error) {
      console.error("Error creating test chat:", error);
      res.status(400).json({ error: error.message || "Failed to create chat" });
    }
  });
  app2.post("/api/admin/clear-chat", isAuthenticated, isAdmin, async (req, res) => {
    try {
      res.json({ success: true, message: "Chat cleared successfully" });
    } catch (error) {
      console.error("Error clearing chat:", error);
      res.status(500).json({ error: "Failed to clear chat" });
    }
  });
  app2.get("/api/marketplace/listings", async (req, res) => {
    try {
      const status = req.query.status || "active";
      const listings = await storage.getMarketplaceListings(status);
      res.json(listings);
    } catch (error) {
      console.error("Error fetching marketplace listings:", error);
      res.status(500).json({ message: "Failed to fetch marketplace listings" });
    }
  });
  app2.post("/api/marketplace/listings", isAuthenticated, async (req, res) => {
    try {
      const { petId, price } = req.body;
      const sellerId = req.user.id;
      const userPets2 = await storage.getUserPets(sellerId);
      const ownsPet = userPets2.some((up) => up.petId === petId);
      if (!ownsPet) {
        return res.status(400).json({ message: "You don't own this pet" });
      }
      await storage.removePetFromUser(sellerId, petId);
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
  app2.post("/api/marketplace/purchase/:listingId", isAuthenticated, async (req, res) => {
    try {
      const listingId = parseInt(req.params.listingId);
      const buyerId = req.user.id;
      const result = await storage.purchaseMarketplaceListing(listingId, buyerId);
      res.json(result);
    } catch (error) {
      console.error("Error purchasing listing:", error);
      res.status(400).json({ message: error.message || "Failed to purchase listing" });
    }
  });
  app2.get("/api/marketplace/transactions", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.id;
      const transactions = await storage.getMarketplaceTransactions(userId);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching marketplace transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });
  app2.post("/api/crypto/deposit", isAuthenticated, async (req, res) => {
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
  app2.get("/api/crypto/deposits", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.id;
      const deposits = await storage.getCryptoDeposits(userId);
      res.json(deposits);
    } catch (error) {
      console.error("Error fetching crypto deposits:", error);
      res.status(500).json({ message: "Failed to fetch deposits" });
    }
  });
  app2.post("/api/admin/crypto/confirm/:depositId", isAuthenticated, isAdmin, async (req, res) => {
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
  app2.post("/api/admin/disable-chat", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { duration } = req.body;
      res.json({ success: true, message: `Chat disabled for ${duration}` });
    } catch (error) {
      console.error("Error disabling chat:", error);
      res.status(500).json({ error: "Failed to disable chat" });
    }
  });
  app2.post("/api/admin/ban-user", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { username, reason, duration } = req.body;
      if (!username || !reason || !duration) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      res.json({ success: true, message: `User ${username} banned for ${duration}` });
    } catch (error) {
      console.error("Error banning user:", error);
      res.status(500).json({ error: "Failed to ban user" });
    }
  });
  app2.post("/api/admin/clear-completed-coinflips", isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.clearCompletedCoinflipGames();
      res.json({ success: true, message: "All completed coinflip games have been cleared" });
    } catch (error) {
      console.error("Error clearing completed coinflips:", error);
      res.status(500).json({ error: "Failed to clear completed coinflips" });
    }
  });
  app2.post("/api/admin/wipe-all-pets", isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.wipeAllPlayerPets();
      res.json({ success: true, message: "All player pets have been wiped successfully" });
    } catch (error) {
      console.error("Error wiping all pets:", error);
      res.status(500).json({ error: "Failed to wipe all pets" });
    }
  });
  app2.get("/api/leaderboard", async (req, res) => {
    try {
      const leaderboard = await storage.getLeaderboardStats();
      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });
  app2.post("/api/admin/reset-leaderboard", isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.resetUserStats();
      res.json({ success: true, message: "Leaderboard has been reset successfully" });
    } catch (error) {
      console.error("Error resetting leaderboard:", error);
      res.status(500).json({ error: "Failed to reset leaderboard" });
    }
  });
  app2.post("/api/admin/reset-user-inventory", isAuthenticated, isAdmin, async (req, res) => {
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
  app2.post("/api/giveaways", isAuthenticated, async (req, res) => {
    try {
      const { petId, title, description, duration } = req.body;
      const hostId = req.user.id;
      if (!petId || !title || !duration) {
        return res.status(400).json({ message: "Pet ID, title, and duration are required" });
      }
      const userPets2 = await storage.getUserPets(hostId);
      const userPet = userPets2.find((up) => up.petId === petId);
      if (!userPet) {
        return res.status(404).json({ message: "Pet not found in your inventory" });
      }
      await storage.removeUserPetById(userPet.id);
      const endsAt = new Date(Date.now() + duration * 60 * 1e3);
      const giveaway = await storage.createGiveaway({
        hostId,
        petId,
        title,
        description,
        duration,
        endsAt
      });
      res.json(giveaway);
    } catch (error) {
      console.error("Error creating giveaway:", error);
      res.status(500).json({ message: "Failed to create giveaway" });
    }
  });
  app2.get("/api/giveaways", async (req, res) => {
    try {
      const giveaways2 = await storage.getActiveGiveaways();
      res.json(giveaways2);
    } catch (error) {
      console.error("Error fetching giveaways:", error);
      res.status(500).json({ message: "Failed to fetch giveaways" });
    }
  });
  app2.get("/api/giveaways/:id", async (req, res) => {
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
  app2.post("/api/giveaways/:id/enter", isAuthenticated, async (req, res) => {
    try {
      const giveawayId = parseInt(req.params.id);
      const userId = req.user.id;
      const giveaway = await storage.getGiveaway(giveawayId);
      if (!giveaway) {
        return res.status(404).json({ message: "Giveaway not found" });
      }
      if (giveaway.status !== "active") {
        return res.status(400).json({ message: "Giveaway is not active" });
      }
      if (/* @__PURE__ */ new Date() > new Date(giveaway.endsAt)) {
        return res.status(400).json({ message: "Giveaway has ended" });
      }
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
  app2.get("/api/giveaways/:id/entries", async (req, res) => {
    try {
      const giveawayId = parseInt(req.params.id);
      const entries = await storage.getGiveawayEntries(giveawayId);
      res.json(entries);
    } catch (error) {
      console.error("Error fetching giveaway entries:", error);
      res.status(500).json({ message: "Failed to fetch giveaway entries" });
    }
  });
  app2.post("/api/giveaways/:id/complete", isAuthenticated, async (req, res) => {
    try {
      const giveawayId = parseInt(req.params.id);
      const userId = req.user.id;
      const giveaway = await storage.getGiveaway(giveawayId);
      if (!giveaway) {
        return res.status(404).json({ message: "Giveaway not found" });
      }
      if (giveaway.hostId !== userId) {
        return res.status(403).json({ message: "Not authorized to complete this giveaway" });
      }
      const entries = await storage.getGiveawayEntries(giveawayId);
      if (entries.length === 0) {
        return res.status(400).json({ message: "No entries found for this giveaway" });
      }
      const randomIndex = Math.floor(Math.random() * entries.length);
      const winner = entries[randomIndex];
      const completedGiveaway = await storage.completeGiveaway(giveawayId, winner.userId);
      res.json(completedGiveaway);
    } catch (error) {
      console.error("Error completing giveaway:", error);
      res.status(500).json({ message: "Failed to complete giveaway" });
    }
  });
  app2.get("/api/admin/user-inventory/:userId", isAuthenticated, isAdmin, async (req, res) => {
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
  const httpServer = createServer(app2);
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });
  wss.on("connection", (ws2) => {
    console.log("New WebSocket connection established");
    ws2.on("message", async (data) => {
      try {
        const message = JSON.parse(data.toString());
        if (message.type === "chat" && message.userId && message.text) {
          console.log("Received chat message:", message);
          const chatMessage = await storage.createChatMessage({
            userId: message.userId,
            message: message.text
          });
          const user = await storage.getUser(message.userId);
          console.log("User found for chat:", user);
          const userStats2 = await storage.getUserStats(message.userId);
          const isWhale = userStats2 && parseFloat(userStats2.totalBet) >= 5e6;
          const broadcastData = JSON.stringify({
            type: "chat",
            data: {
              ...chatMessage,
              user: user?.username || "Unknown",
              userId: user?.id,
              robloxUserId: user?.robloxUserId,
              isWhale
            }
          });
          console.log("Broadcasting chat data:", broadcastData);
          wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
              client.send(broadcastData);
            }
          });
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    });
    ws2.on("close", () => {
      console.log("WebSocket connection closed");
    });
  });
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs from "fs";
import path2 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path2.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
app.use(express2.json());
app.use(express2.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path3 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path3.startsWith("/api")) {
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  log("starting up user application");
  log(`initializing server on port ${port}`);
  server.listen(port, "0.0.0.0", () => {
    log(`serving on port ${port}`);
    log("server is ready to accept connections");
    log("health check available at /health, /healthz, /_health");
  });
})();
