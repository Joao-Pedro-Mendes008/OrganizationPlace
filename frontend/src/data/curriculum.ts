import type { Lesson, Track } from '../types/domain.ts';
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

export interface SearchHit {
  trackId: Track['id'];
  trackTitle: string;
  moduleTitle: string;
  lessonId: string;
  lessonTitle: string;
  category: Lesson['category'];
  matchSnippet: string;
}

export function searchCurriculum(rawQuery: string): SearchHit[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];

  const hits: SearchHit[] = [];
  for (const track of TRACKS) {
    for (const mod of track.modules) {
      for (const lesson of mod.lessons) {
        const searchable = [
          track.title,
          track.coreTechnologies.join(' '),
          mod.title,
          mod.level,
          lesson.title,
          lesson.summary,
          lesson.introduction?.question,
          lesson.introduction?.definition,
          lesson.introduction?.example,
          lesson.review?.question, lesson.review?.answer,
          ...lesson.deepDiveSections.map(
            (s) => `${s.heading} ${s.content} ${s.keyTakeaways.join(' ')}`
          ),
          ...lesson.codeExamples.map(
            (c) => `${c.title} ${c.description} ${c.usage ?? ''} ${c.explanationSteps?.join(' ') ?? ''} ${c.lineGuide?.map(([, text]) => text).join(' ') ?? ''} ${c.expectedOutput ?? ''} ${c.securityTip ?? ''} ${c.code}`
          ),
          lesson.practice?.hint ?? '',
          lesson.practice?.prompt ?? '',
          ...lesson.proTips,
        ].join(' \n ');

        const idx = searchable.toLowerCase().indexOf(q);
        if (idx >= 0) {
          const start = Math.max(0, idx - 45);
          const end = Math.min(searchable.length, idx + q.length + 75);
          const snippet = searchable.slice(start, end).replace(/\s+/g, ' ').trim();
          hits.push({
            trackId: track.id,
            trackTitle: track.shortName,
            moduleTitle: mod.level,
            lessonId: lesson.id,
            lessonTitle: lesson.title,
            category: lesson.category,
            matchSnippet:
              (start > 0 ? '…' : '') + snippet + (end < searchable.length ? '…' : ''),
          });
        }
      }
    }
  }
  return hits;
}
