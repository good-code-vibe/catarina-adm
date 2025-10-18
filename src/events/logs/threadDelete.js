export default {
  name: 'threadDelete',
  once: false,
  execute: async (thread, client) => {
    await client.sendLog('warn', 'Thread deletada', `${thread.name}`);
  },
};