import { REST, Routes } from 'discord.js';
import { env } from '../config/env.js';
import { log } from '../config/logger.js';

export async function registerSlash(commandsJson) {
  const rest = new REST({ version: '10' }).setToken(env.token);
  try {
    log.info(`Registrando ${commandsJson.length} comandos no guild ${env.guildId}`, 'register');
    const data = await rest.put(
      Routes.applicationGuildCommands(env.clientId, env.guildId),
      { body: commandsJson }
    );
    log.success(`Comandos registrados: ${data.length}`, 'register');
  } catch (error) {
    log.error(`Falha ao registrar comandos: ${error.message}`, 'register');
  }
}