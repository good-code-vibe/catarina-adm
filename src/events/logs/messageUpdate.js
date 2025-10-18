export default {
  name: 'messageUpdate',
  once: false,
  execute: async (oldMessage, newMessage, client) => {
    const author = newMessage.author?.tag ?? newMessage.member?.user?.tag ?? 'Desconhecido';
    const before = oldMessage.content ? oldMessage.content.slice(0, 200) : 'N/A';
    const after = newMessage.content ? newMessage.content.slice(0, 200) : 'N/A';
    await client.sendLog('info', 'Mensagem editada', `Autor: ${author}\nCanal: #${newMessage.channel?.name ?? newMessage.channelId}\nAntes: ${before}\nDepois: ${after}`);
  },
};