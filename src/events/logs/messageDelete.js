export default {
  name: 'messageDelete',
  once: false,
  execute: async (message, client) => {
    const author = message.author?.tag ?? message.member?.user?.tag ?? 'Desconhecido';
    const content = message.content ? `\nConteúdo: ${message.content.slice(0, 200)}` : '';
    await client.sendLog('warn', 'Mensagem deletada', `Autor: ${author}\nCanal: #${message.channel?.name ?? message.channelId}${content}`);
  },
};