import { copyFile, mkdir, access } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { constants } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const frontendDirectory = resolve(scriptDirectory, '..');
const seedDatabase = resolve(frontendDirectory, 'db.json');
const dataDirectory = process.env.RENDER_DISK_PATH || '/var/data';
const databaseFile = resolve(dataDirectory, 'db.json');
const port = process.env.PORT || '3001';

await mkdir(dataDirectory, { recursive: true });

try {
  await access(databaseFile, constants.F_OK);
} catch {
  // Initialize a newly attached disk once. Never overwrite existing user data.
  await copyFile(seedDatabase, databaseFile, constants.COPYFILE_EXCL);
  console.log(`Initialized persistent database from ${seedDatabase}`);
}

const jsonServerCli = import.meta.resolve('json-server/lib/cli/bin.js');
const server = spawn(
  process.execPath,
  [jsonServerCli, '--watch', databaseFile, '--host', '0.0.0.0', '--port', String(port), '--foreignKeySuffix', '_id'],
  { cwd: frontendDirectory, stdio: 'inherit' },
);

server.on('error', (error) => {
  console.error('Failed to start JSON Server:', error);
  process.exitCode = 1;
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.kill(signal));
}

server.on('exit', (code, signal) => {
  process.exitCode = code ?? (signal ? 1 : 0);
});
