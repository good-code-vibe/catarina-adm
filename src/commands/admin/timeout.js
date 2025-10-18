import { SlashCommandBuilder, MessageFlags, PermissionsBitField } from 'discord.js';
import { makeEmbed } from '../../utils/embeds.js';

function parseDuration(input) {
  const m = String(input).trim().match(/^(\d+)\s*([smhd])$/i);
  if (!m) return null;
  const value = Number(m[1]);
  const unit = m[2].toLowerCase();
  const factor = unit === 's' ? 1000 : unit === 'm' ? 60000 : unit === 'h' ? 3600000 : 86400000;
  return value * factor;
}

export default {
  data: new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Aplica um timeout (mute) a um membro')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ModerateMembers)
    .addUserOption(opt => opt.setName('usuario').setDescription('Membro a ser silenciado').setRequired(true))
    .addStringOption(opt => opt.setName('duracao').setDescription('Duração (ex.: 10m, 2h, 1d)').setRequired(true))
    .addStringOption(opt => opt.setName('motivo').setDescription('Motivo do timeout').setRequired(false)),
  async execute(interaction, client) {
    if (!interaction.guild) {
      return interaction.reply({ flags: MessageFlags.Ephemeral, embeds: [makeEmbed({ title: 'Erro', description: 'Comando só pode ser usado em servidor.', type: 'error' })] });
    }

    if (!interaction.memberPermissions.has(PermissionsBitField.Flags.ModerateMembers)) {
      return interaction.reply({ flags: MessageFlags.Ephemeral, embeds: [makeEmbed({ title: 'Sem permissão', description: 'Você precisa de permissão para moderar membros.', type: 'warning' })] });
    }

    const user = interaction.options.getUser('usuario', true);
    const duracao = interaction.options.getString('duracao', true);
    const motivo = interaction.options.getString('motivo') ?? 'Sem motivo';
    const ms = parseDuration(duracao);
    if (!ms || ms <= 0) {
      return interaction.reply({ flags: MessageFlags.Ephemeral, embeds: [makeEmbed({ title: 'Duração inválida', description: 'Use formato: 10m, 2h, 1d.', type: 'error' })] });
    }

    try {
      const member = await interaction.guild.members.fetch(user.id);
      await member.timeout(ms, motivo);
      const embed = makeEmbed({
        title: 'Timeout aplicado',
        description: `Membro: ${user.tag} (${user.id})\nDuração: ${duracao}\nMotivo: ${motivo}`,
        type: 'success',
      });
      await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
      await client.sendLog('warn', 'Timeout aplicado', `Executor: ${interaction.user.tag}\nAlvo: ${user.tag}\nDuração: ${duracao}\nMotivo: ${motivo}`);
    } catch (error) {
      await interaction.reply({ flags: MessageFlags.Ephemeral, embeds: [makeEmbed({ title: 'Falha no timeout', description: error.message, type: 'error' })] });
      await client.sendLog('error', 'Erro ao aplicar timeout', `Alvo: ${user.tag}\nErro: ${error.message}`);
    }
  },
};