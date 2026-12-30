import type { Track } from '../types/domain.ts';
import { javaTrack } from './tracks/javaTrack.ts';
import { pythonTrack } from './tracks/pythonTrack.ts';
import { jsTrack } from './tracks/jsTrack.ts';
import { databasesTrack } from './tracks/databasesTrack.ts';
import { githubTrack } from './tracks/githubTrack.ts';

export const TRACKS: Track[] = [
  javaTrack,
  pythonTrack,
  jsTrack,
  databasesTrack,
  githubTrack,
];

import { searchCurriculum as search } from './studyCatalog.ts';
export const searchCurriculum = (query: string) => search(query, TRACKS);
