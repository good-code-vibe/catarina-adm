export default {
  name: 'guildMemberAdd',
  once: false,
  execute: async (member, client) => {
    await client.sendLog('success', 'Membro entrou', `${member.user?.tag ?? member.id}`);
  },
};