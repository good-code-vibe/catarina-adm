export default {
  name: 'guildDelete',
  once: false,
  execute: async (guild, client) => {
    client.log.warn(`Removido do servidor: ${guild.name}`, 'guild');
    await client.sendLog('warn', 'Servidor removido', `Removido de: ${guild.name}`);
  },
};