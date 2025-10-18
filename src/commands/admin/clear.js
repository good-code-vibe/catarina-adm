import { SlashCommandBuilder, MessageFlags, PermissionsBitField } from 'discord.js';
import { makeEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('clear')
    .setDescription('Apaga mensagens recentes deste canal')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageMessages)
    .addIntegerOption(opt =>
      opt
        .setName('quantidade')
        .setDescription('Quantidade de mensagens a apagar (1-100)')
        .setRequired(false)
        .setMinValue(1)
        .setMaxValue(100)
    )
    .addUserOption(opt =>
      opt
        .setName('usuario')
        .setDescription('Apagar apenas mensagens deste usuário')
        .setRequired(false)
    )
    .addBooleanOption(opt =>
      opt
        .setName('nuke')
        .setDescription('Apagar todo o histórico do canal (preservando uma mensagem)')
        .setRequired(false)
    )
    .addStringOption(opt =>
      opt
        .setName('preservar_id')
        .setDescription('ID da mensagem a manter ao usar nuke')
        .setRequired(false)
    ),

  async execute(interaction, client) {
    // coletar opções antes de responder, para definir corretamente ephemeral
    const amount = interaction.options.getInteger('quantidade') ?? null;
    const target = interaction.options.getUser('usuario') ?? null;
    const nuke = interaction.options.getBoolean('nuke') ?? false;
    const keepId = interaction.options.getString('preservar_id') ?? null;

    // validações iniciais (antes de defer)
    if (!interaction.inGuild()) {
      return interaction.reply({
        flags: MessageFlags.Ephemeral,
        embeds: [makeEmbed({ title: 'Servidor apenas', description: 'Este comando só pode ser usado em servidores.', type: 'warning' })],
      });
    }
    const botPerms = interaction.guild.members.me?.permissionsIn(interaction.channel);
    if (!botPerms?.has(PermissionsBitField.Flags.ManageMessages)) {
      return interaction.reply({
        flags: MessageFlags.Ephemeral,
        embeds: [makeEmbed({ title: 'Sem permissão', description: 'Não tenho permissão de "Gerenciar Mensagens" neste canal.', type: 'warning' })],
      });
    }
    if (!interaction.channel || typeof interaction.channel.bulkDelete !== 'function') {
      return interaction.reply({
        flags: MessageFlags.Ephemeral,
        embeds: [makeEmbed({ title: 'Canal incompatível', description: 'Este canal não suporta exclusão em massa.', type: 'warning' })],
      });
    }

    // responder conforme o modo: nuke usa mensagem normal para permitir edição longa
    await interaction.deferReply({ ephemeral: !nuke });

    if (!nuke && amount == null) {
      await interaction.editReply({
        embeds: [makeEmbed({ title: 'Quantidade necessária', description: 'Informe `quantidade` (1-100) ou use `nuke:true`.', type: 'warning' })],
      });
      return;
    }

    // obter referência da mensagem de status para edições futuras (evita expiração do token)
    const statusMsg = await interaction.fetchReply();

    try {
      if (nuke) {
        if (!keepId) {
          await statusMsg.edit({
            embeds: [makeEmbed({ title: 'ID obrigatório', description: 'Use a opção `preservar_id` com o ID da mensagem a manter.', type: 'warning' })],
          });
          return;
        }

        // validar que a mensagem existe no canal
        const preserved = await interaction.channel.messages.fetch(keepId).catch(() => null);
        if (!preserved || preserved.channelId !== interaction.channelId) {
          await statusMsg.edit({
            embeds: [makeEmbed({ title: 'Mensagem não encontrada', description: 'O ID informado não corresponde a uma mensagem deste canal.', type: 'warning' })],
          });
          return;
        }

        await statusMsg.edit({
          embeds: [makeEmbed({ title: 'Nuke em andamento', description: 'Varredura e exclusão iniciadas. Isso pode levar alguns minutos…', type: 'info' })],
        });

        const TWO_WEEKS = 14 * 24 * 60 * 60 * 1000;
        let totalBulk = 0;
        let totalSingle = 0;
        let beforeId = undefined;

        while (true) {
          const batch = await interaction.channel.messages.fetch({ limit: 100, before: beforeId }).catch(() => null);
          if (!batch || batch.size === 0) break;

          // Identifica a mais antiga do lote para paginação
          const batchOldest = batch.reduce((min, m) => (!min || m.createdTimestamp < min.createdTimestamp ? m : min), null);
          const oldestId = batchOldest?.id;

          // Remove a preservada deste lote, se presente
          if (batch.has(keepId)) {
            batch.delete(keepId);
          }

          if (batch.size > 0) {
            const cutoff = Date.now() - TWO_WEEKS;
            const recent = batch.filter(m => m.createdTimestamp >= cutoff);
            const older = batch.filter(m => m.createdTimestamp < cutoff);

            // Apaga recentes em bulk
            if (recent.size > 0) {
              try {
                const res = await interaction.channel.bulkDelete(recent, true);
                totalBulk += res?.size ?? 0;
              } catch {}
            }

            // Apaga antigas individualmente
            if (older.size > 0) {
              for (const msg of older.values()) {
                try { await msg.delete(); totalSingle++; } catch {}
                await new Promise(r => setTimeout(r, 150));
              }
            }
          }

          if (!oldestId || beforeId === oldestId) break;
          beforeId = oldestId;
          await new Promise(r => setTimeout(r, 250));
        }

        const preservedUrl = preserved.url;
        await statusMsg.edit({
          embeds: [makeEmbed({
            title: 'Nuke concluído',
            description: `Mensagens apagadas: ${totalBulk + totalSingle}\n- Em massa: ${totalBulk}\n- Individuais (antigas): ${totalSingle}\nPreservada: ${preservedUrl}`,
            type: 'success'
          })],
        });

        await client.sendLog(
          'warn',
          'Nuke aplicado',
          `Executor: ${interaction.user.tag}\nCanal: #${interaction.channel?.name ?? interaction.channelId}\nPreservada: ${keepId}\nApagadas: ${totalBulk + totalSingle} (bulk: ${totalBulk}, single: ${totalSingle})`
        );
        return;
      }

      // modo padrão
      if (!target) {
        const res = await interaction.channel.bulkDelete(amount, true);
        const deletedCount = res.size ?? 0;
        await statusMsg.edit({
          embeds: [makeEmbed({ title: 'Limpeza concluída', description: `Apagadas ${deletedCount} mensagens.`, type: 'success' })],
        });
        await client.sendLog(
          'warn',
          'Clear aplicado',
          `Executor: ${interaction.user.tag}\nCanal: #${interaction.channel?.name ?? interaction.channelId}\nQuantidade: ${amount}\nUsuário: —\nDeletadas: ${deletedCount}`
        );
      } else {
        const fetched = await interaction.channel.messages.fetch({ limit: 100 });
        const toDelete = fetched.filter(m => m.author.id === target.id).first(amount);
        if (!toDelete || toDelete.length === 0) {
          await statusMsg.edit({
            embeds: [makeEmbed({ title: 'Nenhuma mensagem', description: `Não há mensagens recentes de ${target.tag} para apagar.`, type: 'warning' })],
          });
          return;
        }
        let deletedCount = 0;
        for (const msg of toDelete) {
          try { await msg.delete(); deletedCount++; } catch {}
        }
        await statusMsg.edit({
          embeds: [makeEmbed({ title: 'Limpeza concluída', description: `Apagadas ${deletedCount} mensagens.`, type: 'success' })],
        });
        await client.sendLog(
          'warn',
          'Clear aplicado',
          `Executor: ${interaction.user.tag}\nCanal: #${interaction.channel?.name ?? interaction.channelId}\nQuantidade: ${amount}\nUsuário: ${target.tag}\nDeletadas: ${deletedCount}`
        );
      }
    } catch (error) {
      const message = /14\s*days/i.test(error?.message ?? '')
        ? 'Mensagens mais antigas que 14 dias não podem ser apagadas em massa.'
        : (error?.message ?? 'Falha ao apagar mensagens.');
      await statusMsg.edit({
        embeds: [makeEmbed({ title: 'Falha ao limpar', description: message, type: 'error' })],
      });
    }
    await client.sendLog(
      'warn',
      'Clear aplicado',
      `Executor: ${interaction.user.tag}\nCanal: #${interaction.channel?.name ?? interaction.channelId}\nQuantidade: ${amount}\nUsuário: ${target?.tag ?? '—'}\nDeletadas: ${deletedCount}`
    );
  },
};