export default {
  name: 'roleCreate',
  once: false,
  execute: async (role, client) => {
    await client.sendLog('success', 'Cargo criado', `@${role.name} (ID: ${role.id})`);
  },
};