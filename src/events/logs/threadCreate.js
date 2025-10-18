export default {
  name: 'threadCreate',
  once: false,
  execute: async (thread, client) => {
    await client.sendLog('success', 'Thread criada', `${thread.name} (#${thread.parent?.name ?? 'N/A'})`);
  },
};