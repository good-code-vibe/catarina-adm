import path from 'path';
import { fileURLToPath } from 'url';
import ora from 'ora';
import { GatewayIntentBits, Partials } from 'discord.js';

import { ExtendedClient } from './structures/ExtendedClient.js';
import { env } from './config/env.js';
import { log } from './config/logger.js';
import { loadCommands, loadEvents } from './utils/fileLoader.js';
import { registerSlash } from './utils/commandRegistrar.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function bootstrap() {
  if (!env.token || !env.clientId || !env.guildId) {
    log.error('Variáveis de ambiente ausentes. Confira seu .env!', 'boot');
    process.exit(1);
  }

  const client = new ExtendedClient({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMembers,
      GatewayIntentBits.GuildVoiceStates,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.GuildMessageReactions,
      GatewayIntentBits.DirectMessages,
      GatewayIntentBits.MessageContent,
    ],
    partials: [
      Partials.Channel,
      Partials.GuildMember,
      Partials.Message,
      Partials.Reaction,
      Partials.User,
    ],
  });

  const spinner = ora('Inicializando Catarina ADM...').start();

  try {
    await loadEvents(client, path.join(__dirname, 'events'));
    await client.login(env.token);

    const commandsJson = await loadCommands(client, path.join(__dirname, 'commands'));
    await registerSlash(commandsJson);

    spinner.succeed('Bot inicializado com sucesso!');
    log.box('Boot', [
      `Cliente: ${env.clientId}`,
      `Guild: ${env.guildId}`,
      `Modo: ${env.isDev ? 'Desenvolvimento' : 'Produção'}`,
    ]);
  } catch (error) {
    spinner.fail('Erro ao inicializar');
    log.error(error.stack ?? error.message, 'boot');
    process.exit(1);
  }
}

bootstrap();