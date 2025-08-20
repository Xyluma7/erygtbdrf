// Test script to verify taxation system
import { DrizzleStorage } from './server/storage.ts';

async function testTaxation() {
  const storage = new DrizzleStorage();
  
  console.log('=== TESTING TAXATION SYSTEM ===');
  
  // Check test user's pets before
  console.log('\n1. Test user pets BEFORE taxation:');
  const petsBefore = await storage.getUserPets('test_taxation_user');
  petsBefore.forEach(pet => {
    console.log(`- ${pet.pet.name}: ${pet.quantity}x @ $${pet.pet.value} each`);
  });
  
  // Calculate total value
  const totalValue = petsBefore.reduce((sum, pet) => 
    sum + (parseFloat(pet.pet.value) * pet.quantity), 0);
  console.log(`Total value: $${totalValue.toFixed(0)}`);
  
  // Create a high-value coinflip game (above 500k threshold)
  console.log('\n2. Creating high-value coinflip game...');
  const gameData = {
    creatorId: 'test_taxation_user',
    joinerId: 'test_joiner_user',
    creatorSide: 'heads',
    joinerSide: 'tails',
    totalPets: 9, // 9 pets total (above 5 pet threshold)
    status: 'active'
  };
  
  // Insert the game directly into database
  const gameId = await storage.db.insert(storage.schema.coinflipGames).values(gameData).returning({ id: storage.schema.coinflipGames.id });
  console.log(`Created game with ID: ${gameId[0].id}`);
  
  // Complete the game with heads winning (tax the winner)
  console.log('\n3. Completing game with taxation...');
  await storage.completeCoinflipGame(gameId[0].id, 'heads');
  
  // Check test user's pets after taxation
  console.log('\n4. Test user pets AFTER taxation:');
  const petsAfter = await storage.getUserPets('test_taxation_user');
  petsAfter.forEach(pet => {
    console.log(`- ${pet.pet.name}: ${pet.quantity}x @ $${pet.pet.value} each`);
  });
  
  // Check tax account
  console.log('\n5. Tax account status:');
  const taxAccount = await storage.getUser('sellersell23424');
  console.log(`Tax account balance: $${taxAccount?.balance || 0}`);
  
  const taxAccountPets = await storage.getUserPets('sellersell23424');
  console.log('Tax account pets:');
  taxAccountPets.forEach(pet => {
    console.log(`- ${pet.pet.name}: ${pet.quantity}x @ $${pet.pet.value} each`);
  });
  
  console.log('\n=== TAXATION TEST COMPLETE ===');
}

testTaxation().catch(console.error);