import { SlashCommandBuilder, MessageFlags, PermissionsBitField } from 'discord.js';
import { makeEmbed } from '../../utils/embeds.js';

async function fetchImageBuffer({ url, attachment }) {
  const finalUrl = attachment?.url ?? url;
  if (!finalUrl) return null;
  const res = await fetch(finalUrl);
  if (!res.ok) return null;
  const ab = await res.arrayBuffer();
  return Buffer.from(ab);
}

export default {
  data: new SlashCommandBuilder()
    .setName('avatarbot')
    .setDescription('Atualiza avatar do bot ou banner do servidor')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageGuild)
    .addStringOption(opt =>
      opt
        .setName('tipo')
        .setDescription('O que atualizar')
        .addChoices(
          { name: 'Avatar do bot', value: 'avatar' },
          { name: 'Banner do servidor', value: 'banner' },
        )
        .setRequired(true)
    )
    .addAttachmentOption(opt => opt.setName('imagem').setDescription('Imagem anexada').setRequired(false))
    .addStringOption(opt => opt.setName('url').setDescription('URL da imagem').setRequired(false))
    .addStringOption(opt => opt.setName('motivo').setDescription('Motivo (log)').setRequired(false)),
  async execute(interaction, client) {
    if (!interaction.guild) {
      return interaction.reply({ flags: MessageFlags.Ephemeral, embeds: [makeEmbed({ title: 'Erro', description: 'Comando só pode ser usado em servidor.', type: 'error' })] });
    }

    if (!interaction.memberPermissions.has(PermissionsBitField.Flags.ManageGuild)) {
      return interaction.reply({ flags: MessageFlags.Ephemeral, embeds: [makeEmbed({ title: 'Sem permissão', description: 'Você precisa de permissão para gerenciar o servidor.', type: 'warning' })] });
    }

    const tipo = interaction.options.getString('tipo', true);
    const attachment = interaction.options.getAttachment('imagem');
    const url = interaction.options.getString('url');
    const motivo = interaction.options.getString('motivo') ?? 'Sem motivo';

    const buffer = await fetchImageBuffer({ url, attachment });
    if (!buffer) {
      return interaction.reply({ flags: MessageFlags.Ephemeral, embeds: [makeEmbed({ title: 'Imagem inválida', description: 'Forneça uma URL ou anexe uma imagem.', type: 'error' })] });
    }

    try {
      if (tipo === 'avatar') {
        await client.user.setAvatar(buffer);
        const embed = makeEmbed({
          title: 'Avatar do bot atualizado',
          description: `Solicitado por ${interaction.user.tag}\nMotivo: ${motivo}`,
          type: 'success',
          thumbnail: interaction.user.displayAvatarURL({ size: 128 }),
        });
        await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
        await client.sendLog('success', 'Avatar do bot atualizado', `Executor: ${interaction.user.tag}\nMotivo: ${motivo}`);
      } else if (tipo === 'banner') {
        // Atualiza banner do servidor (requer Nitro e permissão adequada)
        if (typeof interaction.guild.setBanner !== 'function') {
          return interaction.reply({ flags: MessageFlags.Ephemeral, embeds: [makeEmbed({ title: 'Não suportado', description: 'Atualização de banner do servidor não suportada neste contexto.', type: 'warning' })] });
        }
        // Alguns servidores precisam do recurso BANNER
        if (!interaction.guild.features?.includes('BANNER')) {
          return interaction.reply({ flags: MessageFlags.Ephemeral, embeds: [makeEmbed({ title: 'Recurso indisponível', description: 'Servidor precisa de Nitro (recurso BANNER) para definir banner.', type: 'warning' })] });
        }
        await interaction.guild.setBanner(buffer, motivo);
        const embed = makeEmbed({
          title: 'Banner do servidor atualizado',
          description: `Solicitado por ${interaction.user.tag}\nMotivo: ${motivo}`,
          type: 'success',
        });
        await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
        await client.sendLog('success', 'Banner do servidor atualizado', `Executor: ${interaction.user.tag}\nMotivo: ${motivo}`);
      }
    } catch (error) {
      await interaction.reply({ flags: MessageFlags.Ephemeral, embeds: [makeEmbed({ title: 'Falha ao atualizar', description: error.message, type: 'error' })] });
      await client.sendLog('error', 'Erro no avatar/banner', `Tipo: ${tipo}\nErro: ${error.message}`);
    }
  },
};