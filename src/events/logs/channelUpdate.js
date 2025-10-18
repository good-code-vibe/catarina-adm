export default {
  name: 'channelUpdate',
  once: false,
  execute: async (oldChannel, newChannel, client) => {
    await client.sendLog('info', 'Canal atualizado', `#${oldChannel?.name ?? oldChannel?.id} → #${newChannel?.name ?? newChannel?.id}`);
  },
};