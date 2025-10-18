import os from 'os';
import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { makeEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('status')
    .setDescription('Mostra status do bot e do ambiente'),
  async execute(interaction, client) {
    const mem = process.memoryUsage();
    const uptime = process.uptime();
    const bun = process.versions?.bun ? `Bun ${process.versions.bun}` : 'Bun não detectado';
    const node = process.version;

    const embed = makeEmbed({
      title: 'Status do Bot',
      description: `Uptime: ${(uptime / 60).toFixed(1)} min\nMem (RSS): ${(mem.rss / 1024 / 1024).toFixed(1)} MB\nCPU: ${os.cpus()[0]?.model ?? 'N/A'}\nRuntime: ${bun} | Node ${node}`,
      type: 'primary',
    });
    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    await client.sendLog('info', 'Comando /status', `Executado por ${interaction.user.tag}`);
  },
};