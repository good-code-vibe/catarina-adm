import { SlashCommandBuilder, MessageFlags, ChannelType, PermissionsBitField } from 'discord.js';
import { joinVoiceChannel, getVoiceConnection, VoiceConnectionStatus, entersState } from '@discordjs/voice';
import { makeEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('entercall')
    .setDescription('Faz o bot entrar em um canal de voz')
    .addChannelOption(opt =>
      opt
        .setName('canal')
        .setDescription('Canal de voz para o bot entrar')
        .addChannelTypes(ChannelType.GuildVoice)
        .setRequired(false)
    ),
  async execute(interaction, client) {
    if (!interaction.guild) {
      return interaction.reply({ flags: MessageFlags.Ephemeral, embeds: [makeEmbed({ title: 'Erro', description: 'Este comando só pode ser usado em servidor.', type: 'error' })] });
    }

    const target = interaction.options.getChannel('canal') ?? interaction.member?.voice?.channel;
    if (!target || target.type !== ChannelType.GuildVoice) {
      return interaction.reply({ flags: MessageFlags.Ephemeral, embeds: [makeEmbed({ title: 'Selecione um canal', description: 'Informe um canal de voz com a opção "canal" ou entre em um canal de voz.', type: 'warning' })] });
    }

    const botPerms = target.permissionsFor(interaction.guild.members.me);
    if (!botPerms?.has(PermissionsBitField.Flags.Connect)) {
      return interaction.reply({ flags: MessageFlags.Ephemeral, embeds: [makeEmbed({ title: 'Sem permissão', description: 'Não tenho permissão para conectar neste canal.', type: 'error' })] });
    }

    try {
      const existing = getVoiceConnection(interaction.guild.id);
      if (existing) existing.destroy();

      const conn = joinVoiceChannel({
        channelId: target.id,
        guildId: target.guild.id,
        adapterCreator: target.guild.voiceAdapterCreator,
        selfDeaf: false,
        selfMute: false,
      });
      await entersState(conn, VoiceConnectionStatus.Ready, 5000).catch(() => null);

      const embed = makeEmbed({
        title: 'Entrei na call',
        description: `Canal: ${target}`,
        type: 'success',
      });
      await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
      await client.sendLog('success', 'Entercall', `Solicitado por: ${interaction.user.tag}\nEntrei em: ${target.name}`);
    } catch (error) {
      client.log.error(error.stack ?? error.message, 'entercall');
      await interaction.reply({ flags: MessageFlags.Ephemeral, embeds: [makeEmbed({ title: 'Falha ao entrar na call', description: error.message, type: 'error' })] });
      await client.sendLog('error', 'Erro no /entercall', error.message);
    }
  },
};