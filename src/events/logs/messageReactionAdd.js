export default {
  name: 'messageReactionAdd',
  once: false,
  execute: async (reaction, user, client) => {
    await client.sendLog('info', 'Reação adicionada', `${user.tag} reagiu com :${reaction.emoji?.name}: em #${reaction.message?.channel?.name ?? reaction.message?.channelId}`);
  },
};