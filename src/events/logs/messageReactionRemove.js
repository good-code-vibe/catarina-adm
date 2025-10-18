export default {
  name: 'messageReactionRemove',
  once: false,
  execute: async (reaction, user, client) => {
    await client.sendLog('info', 'Reação removida', `${user.tag} removeu :${reaction.emoji?.name}: em #${reaction.message?.channel?.name ?? reaction.message?.channelId}`);
  },
};