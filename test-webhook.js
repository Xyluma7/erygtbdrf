const { sendDepositNotificationToDiscord } = require('./server/discordWebhook.js');

async function testWebhook() {
  console.log('Testing Discord webhook...');
  
  const result = await sendDepositNotificationToDiscord({
    username: 'test-user',
    petName: 'Test Pet',
    quantity: 5,
    petValue: '1000.00',
    totalValue: 5000,
    adminUser: 'test-admin'
  });
  
  console.log('Webhook result:', result);
}

testWebhook().catch(console.error);