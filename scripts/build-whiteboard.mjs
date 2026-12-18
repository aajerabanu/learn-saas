import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const run = (...args) => execFileSync(process.execPath, [process.env.npm_execpath, ...args], {cwd:'whiteboard',stdio:'inherit'});
if (!existsSync('whiteboard/node_modules/vite/bin/vite.js')) run('ci','--no-audit','--no-fund');
run('run','build');
