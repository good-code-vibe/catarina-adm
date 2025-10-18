import 'dotenv/config';

export const env = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  guildId: process.env.GUILD_ID,
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isDev: (process.env.NODE_ENV ?? 'development') !== 'production',
  logChannelId: process.env.LOG_CHANNEL_ID,
  logLevel: process.env.LOG_LEVEL ?? 'info',
  logToDiscord: String(process.env.LOG_TO_DISCORD ?? 'true') === 'true',
  voiceHubChannelId: process.env.VOICE_HUB_CHANNEL_ID,
  voiceCategoryId: process.env.VOICE_CATEGORY_ID,
};