import chalk from 'chalk';
import boxen from 'boxen';
import { env } from './env.js';

const levelRanks = {
  trace: 10,
  debug: 20,
  verbose: 30,
  info: 40,
  http: 45,
  success: 50,
  warn: 60,
  error: 70,
  fatal: 80,
};

function timestamp() {
  return chalk.gray(new Date().toLocaleTimeString());
}

function ctxTag(ctx) {
  return ctx ? chalk.bgBlue.black(` ${ctx} `) : '';
}

function formatMeta(meta) {
  if (!meta) return '';
  try {
    const json = typeof meta === 'string' ? meta : JSON.stringify(meta, null, 2);
    return `\n${chalk.gray(json)}`;
  } catch {
    return `\n${chalk.gray(String(meta))}`;
  }
}

function createLogger(level = 'info') {
  const currentRank = levelRanks[level] ?? levelRanks.info;
  const printer = (icon, colorFn, msg, ctx, meta, isError = false) => {
    const line = `${timestamp()} ${colorFn(icon)} ${ctxTag(ctx)} ${colorFn(msg)}${formatMeta(meta)}`;
    (isError ? console.error : console.log)(line);
  };

  const should = (rank) => rank >= currentRank;

  const api = {
    trace: (msg, ctx, meta) => should(levelRanks.trace) && printer('…', chalk.magenta, msg, ctx, meta),
    debug: (msg, ctx, meta) => should(levelRanks.debug) && printer('⬢', chalk.white, msg, ctx, meta),
    verbose: (msg, ctx, meta) => should(levelRanks.verbose) && printer('⋮', chalk.gray, msg, ctx, meta),
    info: (msg, ctx, meta) => should(levelRanks.info) && printer('ℹ', chalk.cyan, msg, ctx, meta),
    http: (msg, ctx, meta) => should(levelRanks.http) && printer('↗', chalk.blue, msg, ctx, meta),
    success: (msg, ctx, meta) => should(levelRanks.success) && printer('✔', chalk.green, msg, ctx, meta),
    warn: (msg, ctx, meta) => should(levelRanks.warn) && printer('⚠', chalk.yellow, msg, ctx, meta),
    error: (msg, ctx, meta) => should(levelRanks.error) && printer('✖', chalk.red, msg, ctx, meta, true),
    fatal: (msg, ctx, meta) => should(levelRanks.fatal) && printer('💥', chalk.redBright, msg, ctx, meta, true),
    box: (title, lines) => {
      console.log(
        boxen(lines.join('\n'), {
          title,
          titleAlignment: 'center',
          padding: 1,
          margin: 1,
          borderStyle: 'round',
          borderColor: 'magenta',
        })
      );
    },
    with: (context) => {
      return {
        trace: (msg, meta) => api.trace(msg, context, meta),
        debug: (msg, meta) => api.debug(msg, context, meta),
        verbose: (msg, meta) => api.verbose(msg, context, meta),
        info: (msg, meta) => api.info(msg, context, meta),
        http: (msg, meta) => api.http(msg, context, meta),
        success: (msg, meta) => api.success(msg, context, meta),
        warn: (msg, meta) => api.warn(msg, context, meta),
        error: (msg, meta) => api.error(msg, context, meta),
        fatal: (msg, meta) => api.fatal(msg, context, meta),
        box: api.box,
      };
    },
  };
  return api;
}

export const log = createLogger(env.logLevel);