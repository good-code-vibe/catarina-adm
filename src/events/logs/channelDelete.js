export default {
  name: 'channelDelete',
  once: false,
  execute: async (channel, client) => {
    const type = channel.type ?? 'UNKNOWN';
    await client.sendLog('warn', 'Canal deletado', `#${channel.name ?? channel.id} (${type})`);
  },
};