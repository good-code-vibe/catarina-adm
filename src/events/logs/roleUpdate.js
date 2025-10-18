export default {
  name: 'roleUpdate',
  once: false,
  execute: async (oldRole, newRole, client) => {
    await client.sendLog('info', 'Cargo atualizado', `@${oldRole?.name} → @${newRole?.name}`);
  },
};