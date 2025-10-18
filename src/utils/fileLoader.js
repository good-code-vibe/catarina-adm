import { readdir } from 'fs/promises';
import path from 'path';
import { pathToFileURL } from 'url';
import { log } from '../config/logger.js';
const loaderLog = log.with('loader');

export async function loadCommands(client, commandsDir) {
  const commands = [];
  for await (const filePath of walkDir(commandsDir)) {
    if (!filePath.endsWith('.js')) continue;
    const mod = await import(pathToFileURL(filePath).href);
    const command = mod.default ?? mod.command ?? mod;
    if (command?.data && command?.execute) {
      client.commands.set(command.data.name, command);
      commands.push(command.data.toJSON());
      loaderLog.success(`Carregado comando: ${command.data.name}`);
    } else {
      loaderLog.warn(`Arquivo ignorado sem estrutura de comando: ${path.basename(filePath)}`);
    }
  }
  return commands;
}

export async function loadEvents(client, eventsDir) {
  for await (const filePath of walkDir(eventsDir)) {
    if (!filePath.endsWith('.js')) continue;
    const mod = await import(pathToFileURL(filePath).href);
    const event = mod.default ?? mod.event ?? mod;
    if (event?.name && event?.execute) {
      const handler = (...args) => event.execute(...args, client);
      if (event.once) client.once(event.name, handler);
      else client.on(event.name, handler);
      loaderLog.success(`Registrado evento: ${event.name}`);
    } else {
      loaderLog.warn(`Arquivo ignorado sem estrutura de evento: ${path.basename(filePath)}`);
    }
  }
}

async function* walkDir(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  loaderLog.debug(`Listando: ${dir}`);
  for (const entry of entries) {
    const res = path.resolve(dir, entry.name);
    if (entry.isDirectory()) yield* walkDir(res);
    else yield res;
  }
}