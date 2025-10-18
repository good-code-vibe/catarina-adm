import { SlashCommandBuilder, MessageFlags, PermissionsBitField } from 'discord.js';
import { makeEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Bane um usuário do servidor')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.BanMembers)
    .addUserOption(opt => opt.setName('usuario').setDescription('Usuário a ser banido').setRequired(true))
    .addStringOption(opt => opt.setName('motivo').setDescription('Motivo do banimento').setRequired(false))
    .addIntegerOption(opt =>
      opt
        .setName('apagar_dias')
        .setDescription('Apagar mensagens dos últimos N dias (0-7)')
        .setRequired(false)
        .setMinValue(0)
        .setMaxValue(7)
    ),
  async execute(interaction, client) {
    const target = interaction.options.getUser('usuario', true);
    const motivo = interaction.options.getString('motivo') ?? 'Sem motivo';
    const apagarDias = interaction.options.getInteger('apagar_dias') ?? 0;

    if (!interaction.guild) {
      return interaction.reply({ flags: MessageFlags.Ephemeral, embeds: [makeEmbed({ title: 'Erro', description: 'Comando só pode ser usado em servidor.', type: 'error' })] });
    }

    if (!interaction.memberPermissions.has(PermissionsBitField.Flags.BanMembers)) {
      return interaction.reply({ flags: MessageFlags.Ephemeral, embeds: [makeEmbed({ title: 'Sem permissão', description: 'Você precisa de permissão para banir membros.', type: 'warning' })] });
    }

    try {
      await interaction.guild.members.ban(target, { deleteMessageSeconds: apagarDias * 86400, reason: motivo });
      const embed = makeEmbed({
        title: 'Usuário banido',
        description: `Usuário: ${target.tag} (${target.id})\nMotivo: ${motivo}\nApagar dias: ${apagarDias}`,
        type: 'success',
      });
      await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
      await client.sendLog('warn', 'Banimento aplicado', `Executor: ${interaction.user.tag}\nAlvo: ${target.tag}\nMotivo: ${motivo}\nApagar dias: ${apagarDias}`);
    } catch (error) {
      await interaction.reply({ flags: MessageFlags.Ephemeral, embeds: [makeEmbed({ title: 'Falha no ban', description: error.message, type: 'error' })] });
      await client.sendLog('error', 'Erro ao banir', `Alvo: ${target.tag}\nErro: ${error.message}`);
    }
  },
};