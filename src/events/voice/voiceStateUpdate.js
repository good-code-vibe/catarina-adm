import { ChannelType, PermissionsBitField } from 'discord.js';
import { env } from '../../config/env.js';

export default {
  name: 'voiceStateUpdate',
  once: false,
  execute: async (oldState, newState, client) => {
    try {
      // 1) Criação: quando o usuário entra no canal HUB, cria call e move
      const joinedHub = newState.channelId && newState.channelId !== oldState.channelId && newState.channelId === env.voiceHubChannelId;
      if (joinedHub) {
        const guild = newState.guild;
        const member = newState.member;
        if (guild && member) {
          // Valida categoria
          const categoryId = env.voiceCategoryId;
          const parent = categoryId ? await guild.channels.fetch(categoryId).catch(() => null) : null;
          if (!parent) {
            client.log.warn('Categoria de calls não encontrada ou não configurada (VOICE_CATEGORY_ID).', 'voice');
          }

          const channelName = `Call de ${member.displayName ?? member.user.username}`;
          const reason = `Auto-call para ${member.user.tag}`;

          // Cria canal de voz na categoria alvo
          const newChannel = await guild.channels.create({
            name: channelName,
            type: ChannelType.GuildVoice,
            parent: parent?.id,
            bitrate: 64000,
            userLimit: 0,
            reason,
            permissionOverwrites: [
              {
                id: member.id,
                allow: [
                  PermissionsBitField.Flags.ViewChannel,
                  PermissionsBitField.Flags.Connect,
                  PermissionsBitField.Flags.Speak,
                  PermissionsBitField.Flags.MuteMembers,
                  PermissionsBitField.Flags.DeafenMembers,
                  PermissionsBitField.Flags.MoveMembers,
                  PermissionsBitField.Flags.ManageChannels,
                ],
              },
              {
                id: client.user.id,
                allow: [
                  PermissionsBitField.Flags.ViewChannel,
                  PermissionsBitField.Flags.Connect,
                  PermissionsBitField.Flags.MoveMembers,
                  PermissionsBitField.Flags.ManageChannels,
                ],
              },
            ],
          });

          // Move o usuário para o novo canal
          await member.voice.setChannel(newChannel).catch(() => null);

          client.log.success(`Criada call '${newChannel.name}' em ${parent ? `categoria ${parent.name}` : 'raiz'}`, 'voice');
          await client.sendLog('success', 'Auto-call criada', `Usuário: ${member.user.tag}\nCanal: ${newChannel.name}\nCategoria: ${parent?.name ?? '—'}`);
        }
      }

      // 2) Auto deleção: quando um usuário deixa um canal da categoria do Hub e ele fica vazio
      const leftChannel = oldState.channel;
      if (leftChannel && leftChannel.type === ChannelType.GuildVoice) {
        const inCategory = env.voiceCategoryId && leftChannel.parentId === env.voiceCategoryId;
        const isHubVoicePattern = (leftChannel.name || '').toLowerCase().startsWith('call de ');
        const isEmpty = leftChannel.members?.size === 0;
        if (inCategory && isHubVoicePattern && isEmpty) {
          try {
            await leftChannel.delete('HubVoice: canal vazio (auto delete)');
            client.log.info(`Deletada call vazia '${leftChannel.name}'`, 'voice');
            await client.sendLog('info', 'Auto-delete de call', `Canal deletado: ${leftChannel.name}`);
          } catch (err) {
            client.log.warn(`Falha ao deletar call vazia '${leftChannel.name}': ${err.message}`, 'voice');
          }
        }
      }
    } catch (error) {
      client.log.error(`Falha ao criar auto-call: ${error.message}`, 'voice');
      await client.sendLog('error', 'Erro ao criar auto-call', error.message);
    }
  },
};