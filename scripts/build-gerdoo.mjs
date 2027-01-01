import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync } from 'node:fs';
rmSync('.output', { recursive: true, force: true });
const result = spawnSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build'], {
  stdio: 'inherit', env: { ...process.env, NITRO_PRESET: 'node-server' },
});
if (result.error || result.status !== 0) {
  console.error(result.error ?? 'Vite build failed'); process.exit(result.status || 1);
}
const meta = JSON.parse(readFileSync('.output/nitro.json', 'utf8'));
if (meta.preset !== 'node-server' || !existsSync('.output/server/index.mjs')) {
  throw new Error('Expected Nitro node-server output; refusing incompatible deployment');
}
console.log('Verified Nitro node-server build artifact');
