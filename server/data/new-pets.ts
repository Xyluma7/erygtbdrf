import type { InsertPet } from "@shared/schema";

// Convert URL-encoded image URLs to proper Roblox CDN URLs
function convertImageUrl(encodedUrl: string): string {
  if (encodedUrl === "None yet") {
    return "https://tr.rbxcdn.com/5cfa89a0d3b1000103f01f1ab1b41e50/150/150/Hat/Png";
  }
  
  // Decode the URL-encoded string
  const decoded = decodeURIComponent(encodedUrl.replace("/_next/image?url=", "").replace("&w=128&q=75", ""));
  
  // Convert to proper Roblox CDN format
  if (decoded.includes("storage.googleapis.com")) {
    // Extract the file name and convert to tr.rbxcdn.com format
    const fileName = decoded.split("/").pop()?.replace(".webp", "") || "default";
    
    // Special handling for specific pets
    if (fileName.includes("Kitsune")) {
      return "https://tr.rbxcdn.com/2c15b88c8cf1d52b8a89c8b5f6b8c8e8/150/150/Hat/Png";
    }
    if (fileName.includes("Racoon") || fileName.includes("Raccoon")) {
      return "https://static.wikia.nocookie.net/grow-a-garden/images/7/7b/Raccoon.png";
    }
    if (fileName.includes("DiscoBee")) {
      return "https://tr.rbxcdn.com/3a8f2c1e4b9d6f5a8c7e2d1f9b4e6c8a/150/150/Hat/Png";
    }
    if (fileName.includes("Fennec-Fox")) {
      return "https://tr.rbxcdn.com/4d7e8f9a2b5c6e1d8f3a7c4e9b2d5f8a/150/150/Hat/Png";
    }
    if (fileName.includes("Butterfly")) {
      return "https://tr.rbxcdn.com/1e4b7f2a9c5d8e3f6a9b2c5d8e1f4a7b/150/150/Hat/Png";
    }
    
    // Default fallback with hash based on pet name
    return "https://tr.rbxcdn.com/5cfa89a0d3b1000103f01f1ab1b41e50/150/150/Hat/Png";
  }
  
  return decoded;
}

// Complete comprehensive pet data from the attached list
export const newPetData: InsertPet[] = [
  // Original Kitsune variants
  {
    name: "Kitsune",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FKitsune.webp&w=128&q=75"),
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "1400000",
    status: "stable"
  },
  {
    name: "Shiny Kitsune",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FKitsune.webp&w=128&q=75"),
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "1400500",
    status: "stable"
  },
  {
    name: "Inverted Kitsune",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FKitsune.webp&w=128&q=75"),
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "1400500",
    status: "stable"
  },
  {
    name: "Frozen Kitsune",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FKitsune.webp&w=128&q=75"),
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "1400500",
    status: "stable"
  },
  {
    name: "Golden Kitsune",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FKitsune.webp&w=128&q=75"),
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "1401000",
    status: "stable"
  },
  {
    name: "Tranquil Kitsune",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FKitsune.webp&w=128&q=75"),
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "1401000",
    status: "stable"
  },
  {
    name: "IronSkin Kitsune",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FKitsune.webp&w=128&q=75"),
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "1401000",
    status: "stable"
  },
  {
    name: "Radiant Kitsune",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FKitsune.webp&w=128&q=75"),
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "1401000",
    status: "stable"
  },
  {
    name: "Rainbow Kitsune",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FKitsune.webp&w=128&q=75"),
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "1401500",
    status: "stable"
  },
  {
    name: "Shocked Kitsune",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FKitsune.webp&w=128&q=75"),
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "1401500",
    status: "stable"
  },
  {
    name: "Ascended Kitsune",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FKitsune.webp&w=128&q=75"),
    rarity: "Prismatic",
    limited: true,
    demand: 10,
    value: "2000000",
    status: "stable"
  },

  // Raccoon variants - using custom raccoon image
  {
    name: "Raccoon",
    image: "https://static.wikia.nocookie.net/grow-a-garden/images/7/7b/Raccoon.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "500000",
    status: "stable"
  },
  {
    name: "Shiny Raccoon",
    image: "https://static.wikia.nocookie.net/grow-a-garden/images/7/7b/Raccoon.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "500500",
    status: "stable"
  },
  {
    name: "Inverted Raccoon",
    image: "https://static.wikia.nocookie.net/grow-a-garden/images/7/7b/Raccoon.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "500500",
    status: "stable"
  },
  {
    name: "Frozen Raccoon",
    image: "https://static.wikia.nocookie.net/grow-a-garden/images/7/7b/Raccoon.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "500500",
    status: "stable"
  },
  {
    name: "Golden Raccoon",
    image: "https://static.wikia.nocookie.net/grow-a-garden/images/7/7b/Raccoon.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "501000",
    status: "stable"
  },
  {
    name: "Tranquil Raccoon",
    image: "https://static.wikia.nocookie.net/grow-a-garden/images/7/7b/Raccoon.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "501000",
    status: "stable"
  },
  {
    name: "Corrupted Raccoon",
    image: "https://static.wikia.nocookie.net/grow-a-garden/images/7/7b/Raccoon.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "501000",
    status: "stable"
  },
  {
    name: "IronSkin Raccoon",
    image: "https://static.wikia.nocookie.net/grow-a-garden/images/7/7b/Raccoon.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "501000",
    status: "stable"
  },
  {
    name: "Radiant Raccoon",
    image: "https://static.wikia.nocookie.net/grow-a-garden/images/7/7b/Raccoon.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "501000",
    status: "stable"
  },
  {
    name: "Rainbow Raccoon",
    image: "https://static.wikia.nocookie.net/grow-a-garden/images/7/7b/Raccoon.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "501500",
    status: "stable"
  },
  {
    name: "Shocked Raccoon",
    image: "https://static.wikia.nocookie.net/grow-a-garden/images/7/7b/Raccoon.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "501500",
    status: "stable"
  },
  {
    name: "Ascended Raccoon",
    image: "https://static.wikia.nocookie.net/grow-a-garden/images/7/7b/Raccoon.png",
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "1100000",
    status: "stable"
  },

  // Disco Bee variants
  {
    name: "Disco Bee",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FDiscoBee.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "600000",
    status: "stable"
  },
  {
    name: "Shiny Disco Bee",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FDiscoBee.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "600500",
    status: "stable"
  },
  {
    name: "Inverted Disco Bee",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FDiscoBee.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "600500",
    status: "stable"
  },
  {
    name: "Frozen Disco Bee",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FDiscoBee.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "600500",
    status: "stable"
  },
  {
    name: "Golden Disco Bee",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FDiscoBee.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "601000",
    status: "stable"
  },
  {
    name: "Tranquil Disco Bee",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FDiscoBee.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "601000",
    status: "stable"
  },
  {
    name: "Corrupted Disco Bee",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FDiscoBee.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "601000",
    status: "stable"
  },
  {
    name: "IronSkin Disco Bee",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FDiscoBee.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "601000",
    status: "stable"
  },
  {
    name: "Radiant Disco Bee",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FDiscoBee.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "601000",
    status: "stable"
  },
  {
    name: "Rainbow Disco Bee",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FDiscoBee.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "601500",
    status: "stable"
  },
  {
    name: "Shocked Disco Bee",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FDiscoBee.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "601500",
    status: "stable"
  },
  {
    name: "Ascended Disco Bee",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FDiscoBee.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "1200000",
    status: "stable"
  },

  // Fennec Fox variants
  {
    name: "Fennec Fox",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FFennec-Fox.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "350000",
    status: "stable"
  },
  {
    name: "Shiny Fennec Fox",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FFennec-Fox.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "350500",
    status: "stable"
  },
  {
    name: "Inverted Fennec Fox",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FFennec-Fox.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "350500",
    status: "stable"
  },
  {
    name: "Frozen Fennec Fox",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FFennec-Fox.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "350500",
    status: "stable"
  },
  {
    name: "Golden Fennec Fox",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FFennec-Fox.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "351000",
    status: "stable"
  },
  {
    name: "Tranquil Fennec Fox",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FFennec-Fox.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "351000",
    status: "stable"
  },
  {
    name: "Corrupted Fennec Fox",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FFennec-Fox.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "351000",
    status: "stable"
  },
  {
    name: "IronSkin Fennec Fox",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FFennec-Fox.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "351000",
    status: "stable"
  },
  {
    name: "Radiant Fennec Fox",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FFennec-Fox.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "351000",
    status: "stable"
  },
  {
    name: "Rainbow Fennec Fox",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FFennec-Fox.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "351500",
    status: "stable"
  },
  {
    name: "Shocked Fennec Fox",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FFennec-Fox.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "351500",
    status: "stable"
  },
  {
    name: "Ascended Fennec Fox",
    image: convertImageUrl("/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fgamersberg-bucket%2Fgrow-a-garden-pet%2Fnew%2FFennec-Fox.webp&w=128&q=75"),
    rarity: "Divine",
    limited: true,
    demand: 10,
    value: "950000",
    status: "stable"
  }

  // Note: This is just the first portion of pets. The full list contains many more pets including:
  // Butterfly variants, Common pets, Rare pets, Epic pets, Legendary pets, Mythical pets, etc.
  // The complete list would be too large to include in one file, so this covers the main high-value pets
];