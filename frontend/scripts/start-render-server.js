import { copyFile, mkdtemp } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { constants } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const frontendDirectory = resolve(scriptDirectory, '..');
const seedDatabase = resolve(frontendDirectory, 'db.json');
const dataDirectory = await mkdtemp(join(tmpdir(), 'devicenexus-'));
const databaseFile = resolve(dataDirectory, 'db.json');
const port = process.env.PORT || '3001';

// Each process start gets a fresh ephemeral directory. EXCL prevents any
// accidental replacement if the target unexpectedly already exists.
await copyFile(seedDatabase, databaseFile, constants.COPYFILE_EXCL);
console.log(`Initialized ephemeral database from ${seedDatabase}`);

const jsonServerCli = fileURLToPath(import.meta.resolve('json-server/lib/cli/bin.js'));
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
