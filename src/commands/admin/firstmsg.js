import { SlashCommandBuilder, MessageFlags, ChannelType, PermissionsBitField } from 'discord.js';
import { makeEmbed } from '../../utils/embeds.js';

function ts(dateMs) {
  return `<t:${Math.floor(dateMs / 1000)}:F>`;
}

export default {
  data: new SlashCommandBuilder()
    .setName('firstmsg')
    .setDescription('Mostra a primeira mensagem de um canal e pode fixá-la')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageMessages)
    .addChannelOption(opt =>
      opt
        .setName('canal')
        .setDescription('Canal alvo (padrão: este)')
        .addChannelTypes(
          ChannelType.GuildText,
          ChannelType.GuildAnnouncement,
          ChannelType.PublicThread,
          ChannelType.PrivateThread,
          ChannelType.AnnouncementThread,
        )
        .setRequired(false)
    )
    .addBooleanOption(opt =>
      opt
        .setName('fixar')
        .setDescription('Fixar a primeira mensagem encontrada')
        .setRequired(false)
    ),

  async execute(interaction, client) {
    const targetChannel = interaction.options.getChannel('canal') ?? interaction.channel;
    const doPin = interaction.options.getBoolean('fixar') ?? false;

    const supported = [
      ChannelType.GuildText,
      ChannelType.GuildAnnouncement,
      ChannelType.PublicThread,
      ChannelType.PrivateThread,
      ChannelType.AnnouncementThread,
    ];
    if (!supported.includes(targetChannel.type)) {
      return interaction.reply({
        flags: MessageFlags.Ephemeral,
        embeds: [makeEmbed({ title: 'Canal não suportado', description: 'Esse tipo de canal não possui histórico de mensagens compatível.', type: 'warning' })],
      });
    }

    const perms = targetChannel.permissionsFor(interaction.guild.members.me);
    const hasView = perms?.has(PermissionsBitField.Flags.ViewChannel);
    const hasHistory = perms?.has(PermissionsBitField.Flags.ReadMessageHistory);
    const canManage = perms?.has(PermissionsBitField.Flags.ManageMessages);
    if (!hasView || !hasHistory) {
      return interaction.reply({
        flags: MessageFlags.Ephemeral,
        embeds: [makeEmbed({ title: 'Sem permissão', description: 'Preciso de "Ver Canal" e "Ler Histórico de Mensagens" no canal alvo.', type: 'warning' })],
      });
    }
    if (doPin && !canManage) {
      return interaction.reply({
        flags: MessageFlags.Ephemeral,
        embeds: [makeEmbed({ title: 'Sem permissão para fixar', description: 'Falta a permissão "Gerenciar Mensagens" para fixar.', type: 'warning' })],
      });
    }

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    try {
      let oldest = null;
      let beforeId = undefined;

      while (true) {
        const batch = await targetChannel.messages.fetch({ limit: 100, before: beforeId }).catch(() => null);
        if (!batch || batch.size === 0) break;

        // Encontra a mais antiga do lote pelo createdTimestamp
        const batchOldest = batch.reduce((min, m) => (!min || m.createdTimestamp < min.createdTimestamp ? m : min), null);
        if (batchOldest) {
          oldest = !oldest || batchOldest.createdTimestamp < oldest.createdTimestamp ? batchOldest : oldest;
          const nextBefore = batchOldest.id;
          if (beforeId === nextBefore) break; // nenhuma página anterior
          beforeId = nextBefore;
        }

        // pequena pausa para evitar rate limit
        await new Promise(r => setTimeout(r, 200));
      }

      if (!oldest) {
        await interaction.editReply({
          embeds: [makeEmbed({ title: 'Sem mensagens', description: 'Não encontrei mensagens neste canal.', type: 'warning' })],
        });
        return;
      }

      // Monta detalhes
      const content = (oldest.content || '').trim();
      const snippet = content ? (content.length > 200 ? `${content.slice(0, 200)}…` : content) : '—';
      const attachInfo = oldest.attachments?.size ? `Anexos: ${oldest.attachments.size}` : 'Anexos: 0';
      const fields = [
        { name: 'Autor', value: `${oldest.author.tag} (${oldest.author.id})`, inline: true },
        { name: 'Data', value: `${ts(oldest.createdTimestamp)} (ID: ${oldest.id})`, inline: true },
        { name: 'Link', value: oldest.url, inline: false },
        { name: 'Conteúdo', value: snippet, inline: false },
        { name: 'Info', value: attachInfo, inline: true },
      ];

      let pinResult = '—';
      if (doPin) {
        try {
          if (oldest.pinned) {
            pinResult = 'Já estava fixada';
          } else {
            await oldest.pin();
            pinResult = 'Mensagem fixada com sucesso';
          }
        } catch (err) {
          pinResult = `Falha ao fixar: ${err?.message ?? String(err)}`;
        }
        fields.push({ name: 'Fixar', value: pinResult, inline: true });
      }

      const embed = makeEmbed({ title: 'Primeira mensagem do canal', description: `Canal: <#${targetChannel.id}>`, type: 'info' }).addFields(fields);
      await interaction.editReply({ embeds: [embed] });

      await client.sendLog(
        'info',
        'Consulta: primeira mensagem',
        `Executor: ${interaction.user.tag}\nCanal: #${targetChannel.name}\nFixar: ${doPin ? 'sim' : 'não'}\nResultado: ${pinResult}`
      );
    } catch (error) {
      await interaction.editReply({
        embeds: [makeEmbed({ title: 'Erro', description: error?.message ?? 'Falha ao buscar a primeira mensagem.', type: 'error' })],
      });
    }
  },
};