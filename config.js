import 'dotenv/config';

const required = ['DISCORD_TOKEN', 'CLIENT_ID', 'GUILD_ID', 'OWNER_ID'];
for (const key of required) {
  if (!process.env[key]) console.warn(`[config] Missing ${key}; set it in your environment.`);
}

export const config = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  guildId: process.env.GUILD_ID,
  ownerId: process.env.OWNER_ID,
  port: Number(process.env.PORT || 3000),
  webhookSecret: process.env.SELLAUTH_WEBHOOK_SECRET || '',
  shopName: process.env.SHOP_NAME || 'ZNX SHOP',
  shopUrl: process.env.SHOP_URL || 'https://znx-shop.zenixrblx77.workers.dev',
  channels: {
    welcome: process.env.WELCOME_CHANNEL_ID,
    sales: process.env.SALES_CHANNEL_ID,
    restock: process.env.RESTOCK_CHANNEL_ID,
    websiteFeedback: process.env.WEBSITE_FEEDBACK_CHANNEL_ID,
    ticketFeedback: process.env.TICKET_FEEDBACK_CHANNEL_ID,
    ticketCategory: process.env.TICKET_CATEGORY_ID
  }
};
