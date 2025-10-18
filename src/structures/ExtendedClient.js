import { Client, Collection } from 'discord.js';
import { log } from '../config/logger.js';
import { env } from '../config/env.js';
import { makeEmbed } from '../utils/embeds.js';

export class ExtendedClient extends Client {
  constructor(options) {
    super(options);
    this.commands = new Collection();
    this.log = log;
    this.logChannelId = env.logChannelId;
    // Painéis de música
    this.musicPanels = new Map();
  }

  async sendLog(type, title, description, fields = []) {
    try {
      if (!env.logToDiscord || !this.logChannelId) return;
      const channel = await this.channels.fetch(this.logChannelId).catch(() => null);
      if (!channel) return;
      const embed = makeEmbed({ title, description, type });
      if (fields.length) embed.addFields(fields);
      await channel.send({ embeds: [embed] });
    } catch (error) {
      this.log.warn(`Falha ao enviar log ao canal: ${error.message}`, 'discord-log');
    }
  }
}