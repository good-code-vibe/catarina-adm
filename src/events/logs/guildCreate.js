export default {
  name: 'guildCreate',
  once: false,
  execute: async (guild, client) => {
    client.log.info(`Adicionado ao servidor: ${guild.name}`, 'guild');
    await client.sendLog('success', 'Novo servidor', `Adicionado a: ${guild.name}`);
  },
};