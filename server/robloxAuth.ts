import { randomBytes } from 'crypto';

export interface RobloxUserInfo {
  id: number;
  username: string;
  displayName: string;
}

export interface RobloxUserDetails extends RobloxUserInfo {
  description: string;
}

// Generate a random verification code
export function generateVerificationCode(): string {
  return randomBytes(16).toString('hex').slice(0, 8).toUpperCase();
}

// Add delay function to avoid rate limiting
function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Get Roblox user info by username
export async function getRobloxUserByUsername(username: string): Promise<RobloxUserInfo | null> {
  try {
    console.log(`Searching for Roblox user: ${username}`);
    
    // Use the POST method for user search which is more reliable
    const searchUrl = `https://users.roblox.com/v1/usernames/users`;
    console.log(`Search URL: ${searchUrl}`);
    
    const searchResponse = await fetch(searchUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'RobloxStudio/WinINet'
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
        console.log('Rate limited, waiting 2 seconds and retrying...');
        await delay(2000);
        // Retry once after rate limit
        const retryResponse = await fetch(searchUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'RobloxStudio/WinINet'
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
    
    // Get the first user from the result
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
    console.error('Error fetching Roblox user:', error);
    return null;
  }
}

// Get Roblox user details including bio
export async function getRobloxUserDetails(userId: number): Promise<RobloxUserDetails | null> {
  try {
    console.log(`Fetching Roblox user details for userId: ${userId}`);
    const url = `https://users.roblox.com/v1/users/${userId}`;
    console.log(`User details URL: ${url}`);
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'RobloxStudio/WinINet'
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
    
    // Check if the response is actually JSON
    if (!responseText.trim().startsWith('{')) {
      console.log('Response is not JSON, might be HTML or other format');
      return null;
    }
    
    const userData = JSON.parse(responseText);
    console.log(`User details data:`, userData);
    
    return {
      id: userData.id,
      username: userData.name,
      displayName: userData.displayName,
      description: userData.description || ''
    };
  } catch (error) {
    console.error('Error fetching Roblox user details:', error);
    return null;
  }
}

// Check if verification code exists in user's bio
export function verifyCodeInBio(bio: string, verificationCode: string): boolean {
  return bio.includes(verificationCode);
}

// Get Roblox avatar headshot URL
export async function getRobloxAvatarUrl(userId: number, size: number = 180): Promise<string | null> {
  try {
    const response = await fetch(`https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${userId}&size=${size}x${size}&format=Png&isCircular=false`, {
      headers: {
        'User-Agent': 'RobloxStudio/WinINet'
      }
    });
    
    if (!response.ok) {
      return null;
    }
    
    const data = await response.json();
    return data.data?.[0]?.imageUrl || null;
  } catch (error) {
    console.error('Error fetching Roblox avatar:', error);
    return null;
  }
}