import { makeEmbed } from '../../utils/embeds.js';
import { MessageFlags, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';

export default {
  name: 'interactionCreate',
  once: false,
  execute: async (interaction, client) => {
    // Botões do /info
    if (interaction.isButton()) {
      const [ns, action] = interaction.customId.split(':');
      if (ns === 'info') {
        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('info:ping').setLabel('Ping').setStyle(ButtonStyle.Primary),
          new ButtonBuilder().setCustomId('info:avatar').setLabel('Avatar').setStyle(ButtonStyle.Secondary),
          new ButtonBuilder().setCustomId('info:banner').setLabel('Banner do Servidor').setStyle(ButtonStyle.Success),
          new ButtonBuilder().setCustomId('info:icon').setLabel('Imagem do Servidor').setStyle(ButtonStyle.Success),
          new ButtonBuilder().setCustomId('info:menu').setLabel('Menu').setStyle(ButtonStyle.Danger),
        );

        if (action === 'ping') {
          const ws = Math.round(client.ws.ping);
          const rt = Date.now() - interaction.createdTimestamp;
          const embed = makeEmbed({
            title: 'Ping',
            description: `WS: ${ws}ms\nInteração: ${rt}ms`,
            type: 'success',
          });
          return interaction.update({ embeds: [embed], components: [row] });
        }

        if (action === 'avatar') {
          const url = interaction.user.displayAvatarURL({ size: 512 });
          const embed = makeEmbed({
            title: `Avatar de ${interaction.user.tag}`,
            description: ' ',
            type: 'info',
            image: url,
            thumbnail: url,
          });
          return interaction.update({ embeds: [embed], components: [row] });
        }

        if (action === 'banner') {
          const url = interaction.guild?.bannerURL({ size: 1024 }) ?? null;
          const embed = url
            ? makeEmbed({ title: `Banner de ${interaction.guild?.name ?? 'Servidor'}`, description: ' ', type: 'primary', image: url })
            : makeEmbed({ title: 'Banner do Servidor', description: 'Este servidor não possui banner.', type: 'warning' });
          return interaction.update({ embeds: [embed], components: [row] });
        }

        if (action === 'icon') {
          const url = interaction.guild?.iconURL({ size: 1024 }) ?? null;
          const embed = url
            ? makeEmbed({ title: `Ícone de ${interaction.guild?.name ?? 'Servidor'}`, description: ' ', type: 'info', image: url, thumbnail: url })
            : makeEmbed({ title: 'Imagem do Servidor', description: 'Este servidor não possui ícone.', type: 'warning' });
          return interaction.update({ embeds: [embed], components: [row] });
        }

        if (action === 'menu') {
          const embed = makeEmbed({
            title: 'Menu de Informações',
            description: [
              `• Ping — mostra latência do bot`,
              `• Avatar — mostra seu avatar`,
              `• Banner do Servidor — exibe o banner do servidor`,
              `• Menu — volta para esta lista`,
            ].join('\n'),
            type: 'primary',
          });
          return interaction.update({ embeds: [embed], components: [row] });
        }
      }
      return;
    }

    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);
    if (!command) {
      client.log.warn(`Comando não encontrado: ${interaction.commandName}`, 'interactions');
      return interaction.reply({
        flags: MessageFlags.Ephemeral,
        embeds: [
          makeEmbed({
            title: 'Comando inválido',
            description: 'Este comando não existe.',
            type: 'error',
          }),
        ],
      });
    }

    try {
      await command.execute(interaction, client);
    } catch (error) {
      client.log.error(error.stack ?? error.message, 'interactions');
      await client.sendLog('error', 'Erro ao executar comando', `/${interaction.commandName}: ${error.message}`);
      const embed = makeEmbed({
        title: 'Erro',
        description: 'Ocorreu um erro ao executar o comando.',
        type: 'error',
      });
      // Evita "Interaction has already been acknowledged" (40060)
      try {
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp({ embeds: [embed], flags: MessageFlags.Ephemeral });
        } else {
          await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
        }
      } catch (err) {
        // Se já foi reconhecida, tenta followUp; caso contrário, silencia
        const code = err?.code ?? err?.status;
        const msg = err?.message ?? '';
        const alreadyAck = code === 40060 || /already been acknowledged/i.test(msg);
        const unknown = code === 10062 || /Unknown interaction/i.test(msg);
        try {
          if (alreadyAck || interaction.replied || interaction.deferred) {
            await interaction.followUp({ embeds: [embed], flags: MessageFlags.Ephemeral });
          }
        } catch {}
      }
    }


  },
};