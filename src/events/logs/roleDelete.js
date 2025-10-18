export default {
  name: 'roleDelete',
  once: false,
  execute: async (role, client) => {
    await client.sendLog('warn', 'Cargo deletado', `@${role.name} (ID: ${role.id})`);
  },
};