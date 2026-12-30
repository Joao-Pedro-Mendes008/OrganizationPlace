import { getPrimer } from '../src/data/primers.ts';
import { TRACKS } from '../src/data/curriculum.ts';

// Build once per server instance from tracked modules. A function can be
// packaged separately from the Vite build and run from any working directory.
const catalog = JSON.stringify(
  TRACKS.map((track) => ({
    ...track,
    lessons: track.lessons.map((lesson) => ({ ...lesson, primer: getPrimer(lesson.id) })),
  })),
);

export function readCatalog() {
  return catalog;
}
