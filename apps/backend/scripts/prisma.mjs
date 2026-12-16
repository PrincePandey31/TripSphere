import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { existsSync } from 'node:fs';

const require = createRequire(import.meta.url);

const packagePath = require.resolve('prisma/package.json');
const cliPath = resolve(dirname(packagePath), 'build/index.js');

if (!existsSync(cliPath)) {
    throw new Error('Prisma CLI not found. Run npm install.');
}

const result = spawnSync(
    process.execPath,
    [cliPath, ...process.argv.slice(2)],
    {
        stdio: 'inherit',
        env: process.env
    }
);

if (result.error) throw result.error;

process.exit(result.status ?? 1);
