import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { protectedTracks } from '../server/access.mjs';

export default protectedTracks(() => readFile(join(process.cwd(), 'server/catalog.json')));
