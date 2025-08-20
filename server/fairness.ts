import { createHash, randomBytes } from 'crypto';

export interface FairnessData {
  gameId: string;
  serverSeed: string;
  serverSeedHash: string;
  clientSeed?: string;
  randomSeed?: string;
}

/**
 * Generate a unique game ID based on current timestamp and random data
 */
export function generateGameId(): string {
  const timestamp = Date.now().toString(16);
  const random = randomBytes(8).toString('hex');
  return `${timestamp}${random}`;
}

/**
 * Generate a random server seed
 */
export function generateServerSeed(): string {
  return randomBytes(32).toString('hex');
}

/**
 * Generate SHA-256 hash of the server seed
 */
export function generateServerSeedHash(serverSeed: string): string {
  return createHash('sha256').update(serverSeed).digest('hex');
}

/**
 * Generate a random client seed (fallback if client doesn't provide one)
 */
export function generateClientSeed(): string {
  return randomBytes(16).toString('hex');
}

/**
 * Generate the final random seed by combining server and client seeds
 */
export function generateRandomSeed(serverSeed: string, clientSeed: string, gameId: string): string {
  const combined = `${serverSeed}:${clientSeed}:${gameId}`;
  return createHash('sha256').update(combined).digest('hex');
}

/**
 * Determine the coinflip result based on the random seed
 * Uses the first 8 characters of the hash as a hex number
 * Even = heads, Odd = tails
 */
export function getCoinflipResult(randomSeed: string): 'heads' | 'tails' {
  // Take first 8 characters and convert to integer
  const hexValue = randomSeed.substring(0, 8);
  const intValue = parseInt(hexValue, 16);
  
  // Even numbers = heads, odd numbers = tails
  return intValue % 2 === 0 ? 'heads' : 'tails';
}

/**
 * Create initial fairness data for a new game
 */
export function createFairnessData(): FairnessData {
  const gameId = generateGameId();
  const serverSeed = generateServerSeed();
  const serverSeedHash = generateServerSeedHash(serverSeed);
  
  return {
    gameId,
    serverSeed,
    serverSeedHash,
  };
}

/**
 * Complete the fairness calculation when game is resolved
 */
export function completeFairnessData(
  fairnessData: FairnessData, 
  clientSeed?: string
): FairnessData & { result: 'heads' | 'tails' } {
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

/**
 * Verify the fairness of a completed game
 */
export function verifyFairness(fairnessData: FairnessData): boolean {
  if (!fairnessData.serverSeed || !fairnessData.clientSeed || !fairnessData.randomSeed) {
    return false;
  }
  
  // Verify server seed hash
  const expectedHash = generateServerSeedHash(fairnessData.serverSeed);
  if (expectedHash !== fairnessData.serverSeedHash) {
    return false;
  }
  
  // Verify random seed generation
  const expectedRandomSeed = generateRandomSeed(
    fairnessData.serverSeed, 
    fairnessData.clientSeed, 
    fairnessData.gameId
  );
  
  return expectedRandomSeed === fairnessData.randomSeed;
}