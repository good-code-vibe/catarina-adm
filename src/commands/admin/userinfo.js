import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { makeEmbed } from '../../utils/embeds.js';

function discordTimestamp(date) {
  return `<t:${Math.floor(date.getTime() / 1000)}:F>`;
}

export default {
  data: new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('Mostra informações detalhadas de um usuário')
    .addUserOption(opt => opt.setName('usuario').setDescription('Usuário alvo').setRequired(false)),
  async execute(interaction, client) {
    const target = interaction.options.getUser('usuario') ?? interaction.user;
    let member = null;
    if (interaction.guild) {
      try {
        member = await interaction.guild.members.fetch(target.id);
      } catch {}
    }

    const roles = member?.roles?.cache?.filter?.(r => r.id !== interaction.guild.id) ?? null;
    const rolesArr = roles ? Array.from(roles.values()) : [];
    const rolesList = rolesArr.slice(0, 15).map(r => `<@&${r.id}>`).join(', ');
    const rolesExtra = rolesArr.length > 15 ? ` (+${rolesArr.length - 15} mais)` : '';

    const embed = makeEmbed({
      title: 'Informações do Usuário',
      description: `<@${target.id}>`,
      type: 'primary',
      thumbnail: target.displayAvatarURL({ size: 256 }),
      fields: [
        { name: 'Tag', value: target.tag, inline: true },
        { name: 'ID', value: target.id, inline: true },
        { name: 'Bot', value: target.bot ? 'Sim' : 'Não', inline: true },
        { name: 'Conta criada', value: discordTimestamp(target.createdAt), inline: true },
        { name: 'Entrou no servidor', value: member?.joinedAt ? discordTimestamp(member.joinedAt) : '—', inline: true },
        { name: `Cargos (${rolesArr.length})`, value: rolesArr.length ? (rolesList + rolesExtra) : '—', inline: false },
      ],
      footer: `Solicitado por ${interaction.user.tag}`,
    });

    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    await client.sendLog('info', 'Comando /userinfo', `Executor: ${interaction.user.tag} | Alvo: ${target.tag}`);
  },
};