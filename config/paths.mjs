import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
export const suiteRoot = fileURLToPath(new URL('../', import.meta.url));
export const web = resolve(process.env.WOLFARI_WEB_ROOT || resolve(suiteRoot, '../pbl6/Wolfari-web'));
export const backend = resolve(process.env.WOLFARI_BACKEND_ROOT || resolve(suiteRoot, '../pbl6/Wolfari-backend'));

