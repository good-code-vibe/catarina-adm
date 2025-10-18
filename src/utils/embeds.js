import { EmbedBuilder } from 'discord.js';

const palette = {
  primary: 0x8A2BE2,
  success: 0x00C853,
  warning: 0xFFAB00,
  error: 0xD50000,
  info: 0x2196F3,
};

export function makeEmbed({ title, description, type = 'info', footer, thumbnail, image, fields }) {
  const embed = new EmbedBuilder()
    .setColor(palette[type] ?? palette.info)
    .setTitle(title)
    .setDescription(description ?? '')
    .setTimestamp();

  if (fields && Array.isArray(fields) && fields.length) embed.addFields(fields);
  if (thumbnail) embed.setThumbnail(thumbnail);
  if (image) embed.setImage(image);
  if (footer) embed.setFooter({ text: footer });
  return embed;
}