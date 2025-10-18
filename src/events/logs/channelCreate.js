export default {
  name: 'channelCreate',
  once: false,
  execute: async (channel, client) => {
    const type = channel.type ?? 'UNKNOWN';
    await client.sendLog('success', 'Canal criado', `#${channel.name ?? channel.id} (${type})`);
  },
};