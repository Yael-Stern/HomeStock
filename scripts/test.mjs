// VS Code terminals on Windows open in "c:\" rather than "C:\". Vitest then loads itself twice,
// once under each spelling, and fails. Starting it from the real path avoids that.
import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { join } from 'node:path';

const root = realpathSync.native(join(import.meta.dirname, '..'));
const vitest = join(root, 'node_modules', 'vitest', 'vitest.mjs');
const args = process.argv.length > 2 ? process.argv.slice(2) : ['run'];
const { status } = spawnSync(process.execPath, [vitest, ...args], { cwd: root, stdio: 'inherit' });
process.exit(status ?? 1);
