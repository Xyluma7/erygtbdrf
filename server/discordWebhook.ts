interface DiscordWebhookData {
  petName: string;
  petValue: string;
  taxAmount: string;
  taxRate: number;
  fromUser: string;
  gameId: number;
}

interface CoinflipStartWebhookData {
  gameId: number;
  creator: string;
  totalValue: string;
  totalPets: number;
  createdAt: string;
}

interface CoinflipCompletedWebhookData {
  gameId: number;
  winner: string;
  loser: string;
  totalValue: string;
  totalPets: number;
  result: string;
  completedAt: string;
}

export interface DiscordDepositData {
  username: string;
  petName: string;
  quantity: number;
  petValue: string;
  totalValue: number;
  adminUser: string;
}

export async function sendDepositNotificationToDiscord(data: DiscordDepositData): Promise<boolean> {
  const webhookUrl = "https://discord.com/api/webhooks/1404868783281017005/cbc4w-qh4Iwe_wPhB0zQNndqhddKw1e6xd7N7GtC-8pPCuRDNe2Vz52YcWh2IvxqjcVp";
  
  const embed = {
    title: "📦 Pet Deposit",
    description: `User has deposited pets through admin panel!`,
    color: 0x00FF00, // Green color
    fields: [
      {
        name: "👤 User",
        value: data.username,
        inline: true
      },
      {
        name: "🐾 Pet",
        value: data.petName,
        inline: true
      },
      {
        name: "📊 Quantity",
        value: data.quantity.toString(),
        inline: true
      },
      {
        name: "💰 Pet Value",
        value: `$${data.petValue}`,
        inline: true
      },
      {
        name: "💸 Total Value",
        value: `$${data.totalValue.toLocaleString()}`,
        inline: true
      },
      {
        name: "🔑 Admin",
        value: data.adminUser,
        inline: true
      }
    ],
    footer: {
      text: "RbxScythe Admin System",
      icon_url: "https://storage.googleapis.com/grow-a-garden/assets/rbxscythe-logo.png"
    },
    timestamp: new Date().toISOString()
  };

  const payload = {
    embeds: [embed],
    username: "RbxScythe Admin Bot",
    avatar_url: "https://storage.googleapis.com/grow-a-garden/assets/admin-bot-avatar.png"
  };

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      console.error('Discord deposit webhook failed:', response.status, response.statusText);
      return false;
    }

    console.log('Deposit notification sent to Discord successfully');
    return true;
  } catch (error) {
    console.error('Error sending Discord deposit webhook:', error);
    return false;
  }
}

export async function sendTaxNotificationToDiscord(data: DiscordWebhookData): Promise<boolean> {
  const webhookUrl = "https://discord.com/api/webhooks/1403567215999062108/-f7Wl65GFNEoU-AZX-0GNjq7w5D9Z7Bwq8g5BK2O8RyFJo7uMIMA-0sHw60pToOMkMdm";
  
  const embed = {
    title: "🏦 Winner Tax Collected",
    description: `Tax collected from coinflip winner with 5+ pets!`,
    color: 0xFFD700, // Gold color
    fields: [
      {
        name: "🎲 Game ID",
        value: `#${data.gameId}`,
        inline: true
      },
      {
        name: "🐾 Pets Won",
        value: data.petName,
        inline: true
      },
      {
        name: "💰 Total Value",
        value: `$${data.petValue}`,
        inline: true
      },
      {
        name: "💸 Tax Amount",
        value: `$${data.taxAmount}`,
        inline: true
      },
      {
        name: "📊 Tax Rate",
        value: `${data.taxRate}%`,
        inline: true
      },
      {
        name: "👤 Winner (Taxed)",
        value: data.fromUser,
        inline: true
      }
    ],
    footer: {
      text: "RbxScythe Tax System",
      icon_url: "https://storage.googleapis.com/grow-a-garden/assets/rbxscythe-logo.png"
    },
    timestamp: new Date().toISOString()
  };

  const payload = {
    embeds: [embed],
    username: "RbxScythe Tax Bot",
    avatar_url: "https://storage.googleapis.com/grow-a-garden/assets/tax-bot-avatar.png"
  };

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      console.error('Discord webhook failed:', response.status, response.statusText);
      return false;
    }

    console.log('Tax notification sent to Discord successfully');
    return true;
  } catch (error) {
    console.error('Error sending Discord webhook:', error);
    return false;
  }
}

export async function sendCoinflipStartNotification(data: CoinflipStartWebhookData): Promise<boolean> {
  const webhookUrl = "https://discord.com/api/webhooks/1404645342552789145/FUmisQfCqN9z4-0DoqO8G3Rm1s3rfdNV1GFqYQ-EheNPsL9-xHugsq7BthPILHbF-ikn";
  
  console.log(`[Discord] Attempting to send game start notification for game ${data.gameId}`);
  
  const embed = {
    title: "🎮 New Coinflip Game Created",
    description: `A new coinflip game has been created and is waiting for a challenger!`,
    color: 0x00FF00, // Green color
    fields: [
      {
        name: "🎲 Game ID",
        value: `#${data.gameId}`,
        inline: true
      },
      {
        name: "👤 Creator",
        value: data.creator,
        inline: true
      },
      {
        name: "🐾 Total Pets",
        value: `${data.totalPets}`,
        inline: true
      },
      {
        name: "💰 Total Value",
        value: `$${data.totalValue}`,
        inline: true
      },
      {
        name: "📅 Created",
        value: `<t:${Math.floor(new Date(data.createdAt).getTime() / 1000)}:R>`,
        inline: true
      },
      {
        name: "⏳ Status",
        value: "Waiting for opponent",
        inline: true
      }
    ],
    footer: {
      text: "RbxScythe Game System",
      icon_url: "https://storage.googleapis.com/grow-a-garden/assets/rbxscythe-logo.png"
    },
    timestamp: new Date().toISOString()
  };

  const payload = {
    embeds: [embed],
    username: "RbxScythe Game Bot",
    avatar_url: "https://storage.googleapis.com/grow-a-garden/assets/game-bot-avatar.png"
  };

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      console.error('Discord coinflip start webhook failed:', response.status, response.statusText);
      return false;
    }

    console.log('Coinflip start notification sent to Discord successfully');
    return true;
  } catch (error) {
    console.error('Error sending coinflip start Discord webhook:', error);
    return false;
  }
}

export async function sendCoinflipCompletedNotification(data: CoinflipCompletedWebhookData): Promise<boolean> {
  const webhookUrl = "https://discord.com/api/webhooks/1404645342552789145/FUmisQfCqN9z4-0DoqO8G3Rm1s3rfdNV1GFqYQ-EheNPsL9-xHugsq7BthPILHbF-ikn";
  
  const embed = {
    title: "🏆 Coinflip Game Completed",
    description: `A coinflip game has been completed with a ${data.result} result!`,
    color: 0xFF6B35, // Orange color
    fields: [
      {
        name: "🎲 Game ID",
        value: `#${data.gameId}`,
        inline: true
      },
      {
        name: "🏆 Winner",
        value: data.winner,
        inline: true
      },
      {
        name: "😔 Loser",
        value: data.loser,
        inline: true
      },
      {
        name: "🐾 Total Pets",
        value: `${data.totalPets}`,
        inline: true
      },
      {
        name: "💰 Total Value",
        value: `$${data.totalValue}`,
        inline: true
      },
      {
        name: "🎯 Result",
        value: data.result.toUpperCase(),
        inline: true
      },
      {
        name: "📅 Completed",
        value: `<t:${Math.floor(new Date(data.completedAt).getTime() / 1000)}:R>`,
        inline: false
      }
    ],
    footer: {
      text: "RbxScythe Game System",
      icon_url: "https://storage.googleapis.com/grow-a-garden/assets/rbxscythe-logo.png"
    },
    timestamp: new Date().toISOString()
  };

  const payload = {
    embeds: [embed],
    username: "RbxScythe Game Bot",
    avatar_url: "https://storage.googleapis.com/grow-a-garden/assets/game-bot-avatar.png"
  };

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      console.error('Discord coinflip completed webhook failed:', response.status, response.statusText);
      return false;
    }

    console.log('Coinflip completed notification sent to Discord successfully');
    return true;
  } catch (error) {
    console.error('Error sending coinflip completed Discord webhook:', error);
    return false;
  }
}