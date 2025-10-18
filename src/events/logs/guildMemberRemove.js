export default {
  name: 'guildMemberRemove',
  once: false,
  execute: async (member, client) => {
    await client.sendLog('warn', 'Membro saiu', `${member.user?.tag ?? member.id}`);
  },
};