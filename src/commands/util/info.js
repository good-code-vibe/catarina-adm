import { SlashCommandBuilder, MessageFlags, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { makeEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('info')
    .setDescription('Mostra informações do bot'),
  async execute(interaction, client) {
    const embed = makeEmbed({
      title: 'Menu de Informações',
      description: [
        `• Ping — mostra latência do bot`,
        `• Avatar — mostra seu avatar`,
        `• Banner do Servidor — exibe o banner do servidor`,
        `• Imagem do Servidor — exibe o ícone do servidor`,
        `• Menu — volta para esta lista`,
      ].join('\n'),
      type: 'primary',
      footer: `Servidores: ${client.guilds.cache.size} | Usuários (cache): ${client.users.cache.size} | Comandos: ${client.commands.size}`,
    });
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('info:ping').setLabel('Ping').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('info:avatar').setLabel('Avatar').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('info:banner').setLabel('Banner do Servidor').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('info:icon').setLabel('Imagem do Servidor').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('info:menu').setLabel('Menu').setStyle(ButtonStyle.Danger),
    );
    await interaction.reply({ embeds: [embed], components: [row], flags: MessageFlags.Ephemeral });
    await client.sendLog('info', 'Comando /info', `Executado por ${interaction.user.tag}`);
  },
};