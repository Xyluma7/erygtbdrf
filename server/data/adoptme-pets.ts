import type { InsertPet } from "@shared/schema";

// Comprehensive Adopt Me pets database based on elvebredd.com and official game data
// Values are in Ride Potion (RP) equivalent - standard trading currency
export const petData: InsertPet[] = [
  // LEGENDARY PETS (Highest Value)
  {
    name: "Shadow Dragon",
    image: "https://static.wikia.nocookie.net/adoptme/images/1/1f/ShadowDragon.png",
    rarity: "Legendary",
    limited: true,
    demand: 10,
    value: "150.00",
    status: "rising"
  },
  {
    name: "Bat Dragon",
    image: "https://static.wikia.nocookie.net/adoptme/images/7/7c/BatDragon.png",
    rarity: "Legendary",
    limited: true,
    demand: 10,
    value: "135.00",
    status: "stable"
  },
  {
    name: "Giraffe",
    image: "https://static.wikia.nocookie.net/adoptme/images/6/6c/Giraffe.png",
    rarity: "Legendary",
    limited: true,
    demand: 9,
    value: "120.00",
    status: "stable"
  },
  {
    name: "Frost Dragon",
    image: "https://static.wikia.nocookie.net/adoptme/images/8/88/FrostDragon.png",
    rarity: "Legendary",
    limited: true,
    demand: 10,
    value: "100.00",
    status: "stable"
  },
  {
    name: "Owl",
    image: "https://static.wikia.nocookie.net/adoptme/images/c/c2/Owl.png",
    rarity: "Legendary",
    limited: true,
    demand: 9,
    value: "85.00",
    status: "stable"
  },
  {
    name: "Parrot",
    image: "https://static.wikia.nocookie.net/adoptme/images/9/9c/Parrot.png",
    rarity: "Legendary",
    limited: true,
    demand: 9,
    value: "75.00",
    status: "stable"
  },
  {
    name: "Evil Unicorn",
    image: "https://static.wikia.nocookie.net/adoptme/images/5/5a/EvilUnicorn.png",
    rarity: "Legendary",
    limited: true,
    demand: 9,
    value: "65.00",
    status: "stable"
  },
  {
    name: "Crow",
    image: "https://static.wikia.nocookie.net/adoptme/images/4/48/Crow.png",
    rarity: "Legendary",
    limited: true,
    demand: 8,
    value: "50.00",
    status: "stable"
  },
  {
    name: "Hedgehog",
    image: "https://static.wikia.nocookie.net/adoptme/images/e/e8/Hedgehog.png",
    rarity: "Legendary",
    limited: true,
    demand: 8,
    value: "45.00",
    status: "rising"
  },
  {
    name: "Diamond Ladybug",
    image: "https://static.wikia.nocookie.net/adoptme/images/d/d1/DiamondLadybug.png",
    rarity: "Legendary",
    limited: false,
    demand: 7,
    value: "2.50",
    status: "falling"
  },
  {
    name: "Golden Ladybug",
    image: "https://static.wikia.nocookie.net/adoptme/images/a/a4/GoldenLadybug.png",
    rarity: "Legendary",
    limited: false,
    demand: 6,
    value: "2.25",
    status: "falling"
  },
  {
    name: "Unicorn",
    image: "https://static.wikia.nocookie.net/adoptme/images/2/24/Unicorn.png",
    rarity: "Legendary",
    limited: false,
    demand: 6,
    value: "2.00",
    status: "stable"
  },
  {
    name: "Dragon",
    image: "https://static.wikia.nocookie.net/adoptme/images/f/f1/Dragon.png",
    rarity: "Legendary",
    limited: false,
    demand: 5,
    value: "1.75",
    status: "stable"
  },
  {
    name: "Griffin",
    image: "https://static.wikia.nocookie.net/adoptme/images/1/16/Griffin.png",
    rarity: "Legendary",
    limited: false,
    demand: 5,
    value: "1.50",
    status: "stable"
  },
  {
    name: "Kitsune",
    image: "https://static.wikia.nocookie.net/adoptme/images/d/da/Kitsune.png",
    rarity: "Legendary",
    limited: false,
    demand: 5,
    value: "1.25",
    status: "stable"
  },
  {
    name: "Robo Dog",
    image: "https://static.wikia.nocookie.net/adoptme/images/8/8f/RoboDog.png",
    rarity: "Legendary",
    limited: false,
    demand: 4,
    value: "1.00",
    status: "falling"
  },

  // ULTRA RARE PETS
  {
    name: "Dalmatian",
    image: "https://static.wikia.nocookie.net/adoptme/images/b/b1/Dalmatian.png",
    rarity: "Ultra Rare",
    limited: true,
    demand: 8,
    value: "20.00",
    status: "stable"
  },
  {
    name: "Flamingo",
    image: "https://static.wikia.nocookie.net/adoptme/images/3/3c/Flamingo.png",
    rarity: "Ultra Rare",
    limited: true,
    demand: 8,
    value: "18.00",
    status: "stable"
  },
  {
    name: "Lion",
    image: "https://static.wikia.nocookie.net/adoptme/images/e/e5/Lion.png",
    rarity: "Ultra Rare",
    limited: true,
    demand: 7,
    value: "15.00",
    status: "stable"
  },
  {
    name: "Blue Dog",
    image: "https://static.wikia.nocookie.net/adoptme/images/5/58/BlueDog.png",
    rarity: "Ultra Rare",
    limited: true,
    demand: 9,
    value: "12.00",
    status: "stable"
  },
  {
    name: "Pink Cat",
    image: "https://static.wikia.nocookie.net/adoptme/images/4/4e/PinkCat.png",
    rarity: "Ultra Rare",
    limited: true,
    demand: 8,
    value: "10.00",
    status: "stable"
  },
  {
    name: "Turtle",
    image: "https://static.wikia.nocookie.net/adoptme/images/0/0a/Turtle.png",
    rarity: "Ultra Rare",
    limited: true,
    demand: 8,
    value: "8.50",
    status: "stable"
  },
  {
    name: "Kangaroo",
    image: "https://static.wikia.nocookie.net/adoptme/images/1/1d/Kangaroo.png",
    rarity: "Ultra Rare",
    limited: true,
    demand: 7,
    value: "7.00",
    status: "stable"
  },
  {
    name: "Arctic Reindeer",
    image: "https://static.wikia.nocookie.net/adoptme/images/7/7d/ArcticReindeer.png",
    rarity: "Ultra Rare",
    limited: true,
    demand: 7,
    value: "6.50",
    status: "stable"
  },
  {
    name: "King Bee",
    image: "https://static.wikia.nocookie.net/adoptme/images/2/27/KingBee.png",
    rarity: "Ultra Rare",
    limited: false,
    demand: 5,
    value: "3.00",
    status: "stable"
  },
  {
    name: "Queen Bee",
    image: "https://static.wikia.nocookie.net/adoptme/images/9/99/QueenBee.png",
    rarity: "Ultra Rare",
    limited: false,
    demand: 6,
    value: "3.50",
    status: "stable"
  },
  {
    name: "Albino Monkey",
    image: "https://static.wikia.nocookie.net/adoptme/images/7/78/AlbinoMonkey.png",
    rarity: "Ultra Rare",
    limited: true,
    demand: 6,
    value: "5.00",
    status: "stable"
  },
  {
    name: "Skele Rex",
    image: "https://static.wikia.nocookie.net/adoptme/images/4/4f/SkeleRex.png",
    rarity: "Ultra Rare",
    limited: true,
    demand: 6,
    value: "4.50",
    status: "stable"
  },
  {
    name: "T-Rex",
    image: "https://static.wikia.nocookie.net/adoptme/images/e/e0/TRex.png",
    rarity: "Ultra Rare",
    limited: true,
    demand: 5,
    value: "2.75",
    status: "stable"
  },
  {
    name: "Dodo",
    image: "https://static.wikia.nocookie.net/adoptme/images/a/aa/Dodo.png",
    rarity: "Ultra Rare",
    limited: true,
    demand: 5,
    value: "2.50",
    status: "stable"
  },
  {
    name: "Snow Owl",
    image: "https://static.wikia.nocookie.net/adoptme/images/3/3b/SnowOwl.png",
    rarity: "Ultra Rare",
    limited: true,
    demand: 5,
    value: "2.25",
    status: "stable"
  },

  // RARE PETS
  {
    name: "Elephant",
    image: "https://static.wikia.nocookie.net/adoptme/images/b/ba/Elephant.png",
    rarity: "Rare",
    limited: true,
    demand: 7,
    value: "4.00",
    status: "stable"
  },
  {
    name: "Cow",
    image: "https://static.wikia.nocookie.net/adoptme/images/2/2c/Cow.png",
    rarity: "Rare",
    limited: true,
    demand: 8,
    value: "3.50",
    status: "rising"
  },
  {
    name: "Pig",
    image: "https://static.wikia.nocookie.net/adoptme/images/f/f5/Pig.png",
    rarity: "Rare",
    limited: true,
    demand: 6,
    value: "2.00",
    status: "stable"
  },
  {
    name: "Swan",
    image: "https://static.wikia.nocookie.net/adoptme/images/8/8a/Swan.png",
    rarity: "Rare",
    limited: true,
    demand: 5,
    value: "1.75",
    status: "stable"
  },
  {
    name: "Rhino",
    image: "https://static.wikia.nocookie.net/adoptme/images/d/d7/Rhino.png",
    rarity: "Rare",
    limited: true,
    demand: 5,
    value: "1.50",
    status: "stable"
  },
  {
    name: "Zombie Buffalo",
    image: "https://static.wikia.nocookie.net/adoptme/images/3/3e/ZombieBuffalo.png",
    rarity: "Rare",
    limited: true,
    demand: 4,
    value: "1.25",
    status: "stable"
  },
  {
    name: "Llama",
    image: "https://static.wikia.nocookie.net/adoptme/images/6/60/Llama.png",
    rarity: "Rare",
    limited: true,
    demand: 4,
    value: "1.00",
    status: "stable"
  },
  {
    name: "Turkey",
    image: "https://static.wikia.nocookie.net/adoptme/images/a/a5/Turkey.png",
    rarity: "Rare",
    limited: true,
    demand: 4,
    value: "0.90",
    status: "stable"
  },
  {
    name: "Chicken",
    image: "https://static.wikia.nocookie.net/adoptme/images/c/c6/Chicken.png",
    rarity: "Rare",
    limited: true,
    demand: 4,
    value: "0.85",
    status: "stable"
  },
  {
    name: "Hyena",
    image: "https://static.wikia.nocookie.net/adoptme/images/a/a1/Hyena.png",
    rarity: "Rare",
    limited: true,
    demand: 4,
    value: "0.80",
    status: "stable"
  },
  {
    name: "Wild Boar",
    image: "https://static.wikia.nocookie.net/adoptme/images/2/28/WildBoar.png",
    rarity: "Rare",
    limited: true,
    demand: 3,
    value: "0.70",
    status: "stable"
  },
  {
    name: "Polar Bear",
    image: "https://static.wikia.nocookie.net/adoptme/images/8/8e/PolarBear.png",
    rarity: "Rare",
    limited: true,
    demand: 3,
    value: "0.65",
    status: "stable"
  },
  {
    name: "Capybara",
    image: "https://static.wikia.nocookie.net/adoptme/images/4/40/Capybara.png",
    rarity: "Rare",
    limited: true,
    demand: 3,
    value: "0.60",
    status: "stable"
  },
  {
    name: "Reindeer",
    image: "https://static.wikia.nocookie.net/adoptme/images/9/9b/Reindeer.png",
    rarity: "Rare",
    limited: true,
    demand: 3,
    value: "0.55",
    status: "stable"
  },
  {
    name: "Shrew",
    image: "https://static.wikia.nocookie.net/adoptme/images/c/c9/Shrew.png",
    rarity: "Rare",
    limited: true,
    demand: 3,
    value: "0.50",
    status: "stable"
  },

  // UNCOMMON PETS
  {
    name: "Black Panther",
    image: "https://static.wikia.nocookie.net/adoptme/images/5/5f/BlackPanther.png",
    rarity: "Uncommon",
    limited: true,
    demand: 4,
    value: "0.45",
    status: "stable"
  },
  {
    name: "Drake",
    image: "https://static.wikia.nocookie.net/adoptme/images/8/86/Drake.png",
    rarity: "Uncommon",
    limited: true,
    demand: 3,
    value: "0.40",
    status: "stable"
  },
  {
    name: "Silly Duck",
    image: "https://static.wikia.nocookie.net/adoptme/images/1/1c/SillyDuck.png",
    rarity: "Uncommon",
    limited: true,
    demand: 3,
    value: "0.35",
    status: "stable"
  },
  {
    name: "Wolf",
    image: "https://static.wikia.nocookie.net/adoptme/images/b/b7/Wolf.png",
    rarity: "Uncommon",
    limited: true,
    demand: 2,
    value: "0.30",
    status: "stable"
  },
  {
    name: "Meerkat",
    image: "https://static.wikia.nocookie.net/adoptme/images/2/26/Meerkat.png",
    rarity: "Uncommon",
    limited: true,
    demand: 2,
    value: "0.25",
    status: "stable"
  },
  {
    name: "Fennec Fox",
    image: "https://static.wikia.nocookie.net/adoptme/images/7/7a/FennecFox.png",
    rarity: "Uncommon",
    limited: true,
    demand: 2,
    value: "0.20",
    status: "stable"
  },
  {
    name: "Puma",
    image: "https://static.wikia.nocookie.net/adoptme/images/c/ce/Puma.png",
    rarity: "Uncommon",
    limited: true,
    demand: 2,
    value: "0.15",
    status: "stable"
  },
  {
    name: "Snow Cat",
    image: "https://static.wikia.nocookie.net/adoptme/images/7/77/SnowCat.png",
    rarity: "Uncommon",
    limited: true,
    demand: 1,
    value: "0.10",
    status: "stable"
  },

  // COMMON PETS
  {
    name: "Blue Cat",
    image: "https://static.wikia.nocookie.net/adoptme/images/9/9b/BlueCat.png",
    rarity: "Common",
    limited: true,
    demand: 2,
    value: "0.25",
    status: "stable"
  },
  {
    name: "Pink Egg",
    image: "https://static.wikia.nocookie.net/adoptme/images/d/d2/PinkEgg.png",
    rarity: "Common",
    limited: true,
    demand: 3,
    value: "0.30",
    status: "stable"
  },
  {
    name: "Blue Egg",
    image: "https://static.wikia.nocookie.net/adoptme/images/9/97/BlueEgg.png",
    rarity: "Common",
    limited: true,
    demand: 2,
    value: "0.20",
    status: "stable"
  },
  {
    name: "Dog",
    image: "https://static.wikia.nocookie.net/adoptme/images/4/4c/Dog.png",
    rarity: "Common",
    limited: false,
    demand: 1,
    value: "0.05",
    status: "stable"
  },
  {
    name: "Cat",
    image: "https://static.wikia.nocookie.net/adoptme/images/5/55/Cat.png",
    rarity: "Common",
    limited: false,
    demand: 1,
    value: "0.05",
    status: "stable"
  },
  {
    name: "Otter",
    image: "https://static.wikia.nocookie.net/adoptme/images/8/86/Otter.png",
    rarity: "Common",
    limited: false,
    demand: 1,
    value: "0.05",
    status: "stable"
  },
  {
    name: "Buffalo",
    image: "https://static.wikia.nocookie.net/adoptme/images/e/e3/Buffalo.png",
    rarity: "Common",
    limited: false,
    demand: 1,
    value: "0.05",
    status: "stable"
  },

  // RECENT/NEWER PETS
  {
    name: "Phoenix",
    image: "https://static.wikia.nocookie.net/adoptme/images/5/5a/Phoenix.png",
    rarity: "Legendary",
    limited: true,
    demand: 6,
    value: "4.00",
    status: "stable"
  },
  {
    name: "Goldhorn",
    image: "https://static.wikia.nocookie.net/adoptme/images/1/15/Goldhorn.png",
    rarity: "Legendary",
    limited: true,
    demand: 5,
    value: "3.50",
    status: "stable"
  },
  {
    name: "Axolotl",
    image: "https://static.wikia.nocookie.net/adoptme/images/c/c7/Axolotl.png",
    rarity: "Ultra Rare",
    limited: true,
    demand: 5,
    value: "2.00",
    status: "stable"
  },
  {
    name: "Shark",
    image: "https://static.wikia.nocookie.net/adoptme/images/3/3e/Shark.png",
    rarity: "Ultra Rare",
    limited: true,
    demand: 5,
    value: "2.25",
    status: "stable"
  },
  {
    name: "Octopus",
    image: "https://static.wikia.nocookie.net/adoptme/images/6/60/Octopus.png",
    rarity: "Ultra Rare",
    limited: true,
    demand: 5,
    value: "2.00",
    status: "stable"
  },
  {
    name: "Wyvern",
    image: "https://static.wikia.nocookie.net/adoptme/images/2/2d/Wyvern.png",
    rarity: "Rare",
    limited: true,
    demand: 3,
    value: "0.75",
    status: "stable"
  },
  {
    name: "Hydra",
    image: "https://static.wikia.nocookie.net/adoptme/images/f/f4/Hydra.png",
    rarity: "Rare",
    limited: true,
    demand: 3,
    value: "0.70",
    status: "stable"
  },
  {
    name: "Kelpie",
    image: "https://static.wikia.nocookie.net/adoptme/images/9/9a/Kelpie.png",
    rarity: "Rare",
    limited: true,
    demand: 3,
    value: "0.65",
    status: "stable"
  },
  {
    name: "Sasquatch",
    image: "https://static.wikia.nocookie.net/adoptme/images/e/ed/Sasquatch.png",
    rarity: "Rare",
    limited: true,
    demand: 3,
    value: "0.60",
    status: "stable"
  }
];