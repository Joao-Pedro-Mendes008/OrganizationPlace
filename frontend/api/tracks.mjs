import { protectedTracks } from '../server/access.mjs';
import { readCatalog } from '../server/catalog.mjs';

export default protectedTracks(readCatalog);
