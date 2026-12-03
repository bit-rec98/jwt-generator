#!/usr/bin/env node
import { writeSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { generateSecret } from './secret.js';

const HELP = `Generate a JWT signing secret. Nothing is saved.

Usage: jwt-generator [options]

  -a, --alg <name>     HS256 (default), HS384 or HS512
  -f, --format <name>  base64url (default), base64 or hex
  -p, --print          Print only the secret, for piping to another program
  -h, --help           Show this help

By default the secret appears on a temporary screen that closes on a key press.
`;

const ENTER_SCREEN = '\x1b[?1049h\x1b[2J\x1b[H';
const LEAVE_SCREEN = '\x1b[2J\x1b[H\x1b[?1049l';

function showTemporarily(secret, algorithm) {
  // Runs on every normal exit, so the secret is cleared even after a signal.
  process.on('exit', () => {
    try { writeSync(1, LEAVE_SCREEN); } catch { /* terminal already closed */ }
  });
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
    process.on(signal, () => process.exit(1));
  }

  process.stdin.setRawMode(true);
  process.stdout.write(
    `${ENTER_SCREEN}Your ${algorithm} secret:\n\n${secret}\n\nCopy it now. Press any key to clear it.`,
  );
  process.stdin.once('data', () => process.exit(0));
  process.stdin.once('end', () => process.exit(0));
}

function main() {
  const { values } = parseArgs({
    options: {
      alg: { type: 'string', short: 'a', default: 'HS256' },
      format: { type: 'string', short: 'f', default: 'base64url' },
      print: { type: 'boolean', short: 'p', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });

  if (values.help) {
    process.stdout.write(HELP);
    return;
  }

  const algorithm = values.alg.toUpperCase();
  if (!values.print && !(process.stdin.isTTY && process.stdout.isTTY)) {
    throw new Error('No interactive terminal found. Use --print to output the secret.');
  }

  const secret = generateSecret(algorithm, values.format.toLowerCase());
  if (values.print) process.stdout.write(`${secret}\n`);
  else showTemporarily(secret, algorithm);
}

try {
  main();
} catch (error) {
  process.stderr.write(`Error: ${error.message}\n`);
  process.exitCode = 1;
}
