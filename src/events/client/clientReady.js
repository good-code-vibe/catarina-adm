export default {
  name: 'clientReady',
  once: true,
  execute: async (client) => {
    client.user.setPresence({
      activities: [{ name: 'Feito com ❤ e Bun' }],
      status: 'online',
    });
    client.log.success(`Logado como ${client.user.tag}`, 'ready');
    await client.sendLog('success', 'Bot online', `Logado como ${client.user.tag}`);
  },
};