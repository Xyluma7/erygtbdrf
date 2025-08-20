import fs from 'fs';
import { Pool } from '@neondatabase/serverless';

// Read the pet data
const data = fs.readFileSync('./attached_assets/New Values_1754706491513.txt', 'utf8');

// Parse JSON data
let jsonData = data.trim();
if (jsonData.startsWith('[')) {
  jsonData = jsonData.substring(1);
}

const pets = [];
const petStrings = jsonData.split('},').filter(s => s.trim());

petStrings.forEach((petStr, index) => {
  try {
    // Add closing brace if not last item
    if (index < petStrings.length - 1) {
      petStr += '}';
    }
    
    // Clean up any trailing commas or brackets
    petStr = petStr.replace(/,\s*\]/g, '').trim();
    
    if (petStr.startsWith('{')) {
      const pet = JSON.parse(petStr);
      
      // Use a simple placeholder image URL
      let imageName = pet.name.toLowerCase().replace(/\s+/g, '-');
      
      pets.push({
        name: pet.name,
        rarity: pet.rarity || 'Common',
        value: pet.value || 1000,
        imageUrl: `https://storage.googleapis.com/grow-a-garden/pets/${imageName}.webp`
      });
    }
  } catch (e) {
    console.error('Error parsing pet:', petStr.substring(0, 50), e.message);
  }
});

async function insertPets() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  
  console.log(`Inserting ${pets.length} pets...`);
  
  for (const pet of pets) {
    try {
      await pool.query(
        'INSERT INTO pets (name, rarity, value, image_url) VALUES ($1, $2, $3, $4)',
        [pet.name, pet.rarity, pet.value, pet.imageUrl]
      );
      console.log(`Inserted: ${pet.name} (${pet.rarity}) - $${pet.value}`);
    } catch (error) {
      console.error(`Error inserting ${pet.name}:`, error.message);
    }
  }
  
  await pool.end();
  console.log('Done inserting pets!');
}

insertPets().catch(console.error);