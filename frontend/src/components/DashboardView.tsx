import React from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { ArrowRight, ChevronRight, Clock, MessageSquare, ShoppingBag } from 'lucide-react';
import { TRACKS } from '../data/studyCatalog';
import { useThemeAndA11y } from '../context/ThemeAndA11yContext';
import { useStudy } from '../context/StudyContext';
import { useAuth } from '../context/AuthContext';
import { recentActivity, computeLevelInfo } from '../utils/gamification';
import type { TrackId } from '../types/domain';
import { renderTrackIcon } from './CollapsibleLeftDrawer';
import { StudyIllustration } from './StudyIllustration';

interface DashboardViewProps {
  onOpenTrackLesson: (trackId: TrackId, lessonId?: string) => void;
  onOpenShop: () => void;
  onOpenChat: () => void;
  onOpenAuth: () => void;
}

const topics: Record<TrackId, string> = {
  'java-backend': 'Java 21, Spring Boot e React Native',
  'python-backend': 'FastAPI, automação e análise de dados',
  'js-backend': 'Node.js, TypeScript e WebSockets',
  'databases-mysql': 'Consultas, índices e modelagem de dados',
  'github-workflow': 'Versionamento, revisão de código e entregas',
};

const shortcuts = [
  ['java-spring-security-jwt-pii', 'Autenticação com Java'],
  ['python-etl-data-security', 'Pipelines de dados'],
  ['java-ws-servidor', 'WebSockets em Java'],
  ['js-websockets-e2ee-realtime', 'WebSockets em Node.js'],
  ['java-foundations-parallelism', 'Concorrência em Java'],
  ['mysql-innodb-indexes-explain', 'Índices no MySQL'],
  ['github-prs-codereview-market', 'Revisão de código'],
];

export function DashboardView({ onOpenTrackLesson, onOpenShop, onOpenChat, onOpenAuth }: DashboardViewProps) {
  const { palette, isDark, highContrast } = useThemeAndA11y();
  const { progress } = useStudy();
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const wide = width >= 1140;
  const small = width < 680;
  const completed = new Set(progress.completedActivities);
  const tracks = TRACKS.map(track => {
    const done = track.lessons.filter(l => completed.has('lesson:' + l.id)).length;
    const solved = track.lessons.filter(l => completed.has(l.challenge.id)).length;
    const next = track.lessons.find(l => !completed.has('lesson:' + l.id))
      ?? track.lessons.find(l => !completed.has(l.challenge.id));
    return { ...track, done, solved, next };
  });
  const recent = [...completed].reverse().find(id => id.startsWith('lesson:'));
  const current = tracks.find(t => t.next && t.lessons.some(l => 'lesson:' + l.id === recent))
    ?? tracks.find(t => t.next) ?? tracks[0];
  const lesson = current.next ?? current.lessons[0];
  const level = computeLevelInfo(progress.totalExp);
  const days = recentActivity(progress.weeklyHistory);
  const weekly = days.reduce((sum, day) => sum + day.expEarned, 0);
  const peak = Math.max(1, ...days.map(day => day.expEarned));
  const heading = { color: palette.text, fontSize: 17, fontWeight: '600' as const, letterSpacing: -0.3 };
  const muted = { color: palette.muted, fontSize: 13, lineHeight: 20 };
  const panel = { borderColor: palette.border, borderWidth: 1, borderRadius: 10, backgroundColor: palette.surface };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={{ width: '100%', paddingHorizontal: small ? 14 : 20, paddingVertical: small ? 14 : 32, gap: 24 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <Text accessibilityRole="header" style={{ ...heading, fontSize: small ? 22 : 30, letterSpacing: -0.8 }}>Meus estudos</Text>
        <Pressable onPress={onOpenShop} accessibilityRole="button" accessibilityLabel="Abrir personalização do perfil"
          style={{ ...panel, minHeight: 44, borderRadius: 7, paddingHorizontal: 12, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 7 }}>
          <ShoppingBag size={15} color={palette.muted} />
          <Text style={{ color: palette.text, fontSize: 13, fontWeight: '500' }}>Loja{small ? '' : ' de perfil'}</Text>
        </Pressable>
      </View>
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 28 : 24, alignItems: 'flex-start' }}>
        <View style={{ flex: wide ? 1 : undefined, width: wide ? undefined : '100%', minWidth: 0, gap: 26 }}>
          <View style={{ borderRadius: 8, padding: small ? 18 : 28, paddingRight: small ? 18 : 212, gap: 13,
            overflow: 'hidden', backgroundColor: highContrast ? palette.surface : isDark ? '#342923' : '#f4e5d4' }}>
            {!small && <StudyIllustration accent={palette.accent} />}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
              <Text style={{ color: palette.accent, fontSize: 13, fontWeight: '600' }}>
                {current.shortName} · Aula {lesson.order} de {current.lessons.length}
              </Text>
            </View>
            <Text style={{ ...heading, fontSize: small ? 20 : 27, lineHeight: small ? 27 : 35, letterSpacing: -0.6 }}>{lesson.title}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Clock size={14} color={palette.muted} />
              <Text style={muted}>{lesson.estimatedMinutes} min  ·  {current.modules.find(m => m.id === lesson.moduleId)?.level}</Text>
            </View>
            <Pressable accessibilityRole="button" onPress={() => onOpenTrackLesson(current.id, lesson.id)}
              style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10,
                minHeight: 44, paddingHorizontal: 15, backgroundColor: palette.accent, borderRadius: 7, marginTop: 5 }}>
              <Text style={{ fontSize: 14, fontWeight: '600', color: palette.bg }}>
                {!current.next ? 'Revisar aulas' : recent ? 'Continuar estudos' : 'Começar aula'}
              </Text>
              <ArrowRight size={16} color={palette.bg} />
            </Pressable>
          </View>
          <View style={{ gap: 13 }}>
            <Text style={heading}>Trilhas de estudo</Text>
            <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: palette.border }}>
              {tracks.map((track, index) => (
                <Pressable key={track.id} accessibilityRole="button"
                  accessibilityLabel={`${track.shortName}, ${track.done} aulas concluídas, ${track.solved} desafios resolvidos`}
                  onPress={() => onOpenTrackLesson(track.id, track.next?.id ?? track.lessons[0].id)}
                  style={{ paddingVertical: small ? 14 : 19, flexDirection: 'row', alignItems: 'center', gap: small ? 9 : 15,
                    borderTopWidth: index ? 1 : 0, borderColor: palette.border }}>
                  <View style={{ width: small ? 32 : 40, height: small ? 32 : 40, borderRadius: 8, alignItems: 'center',
                    justifyContent: 'center', backgroundColor: palette.elevated }}>
                    {renderTrackIcon(track.iconKey, palette.text, 21)}
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={{ ...heading, fontSize: 15 }}>{track.shortName}</Text>
                    <Text style={{ ...muted, fontSize: small ? 12 : 13 }}>
                      {small ? `${track.done}/${track.lessons.length} aulas · ${track.solved} desafios` : topics[track.id]}
                    </Text>
                  </View>
                  {!small && (
                    <View style={{ gap: 7, width: 100 }}>
                      <Text style={{ ...muted, fontSize: 12 }}>{track.done}/{track.lessons.length} aulas</Text>
                      <View style={{ backgroundColor: palette.elevated, height: 4, borderRadius: 4 }}>
                        <View style={{ width: `${100 * track.done / track.lessons.length}%`, height: 4, borderRadius: 4, backgroundColor: palette.success }} />
                      </View>
                    </View>
                  )}
                  <ChevronRight color={palette.muted} size={16} />
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        <View style={{ width: wide ? 285 : '100%', gap: 24 }}>
          <View style={{ paddingVertical: 8, gap: 16 }}>
            <Text style={heading}>Últimos 7 dias</Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 5 }}>
              <Text style={{ ...heading, fontSize: 24 }}>{weekly}</Text>
              <Text style={muted}>/ 700 EXP</Text>
            </View>
            {weekly === 0 ? (
              <Text style={muted}>Conclua uma aula para começar a acompanhar sua semana.</Text>
            ) : <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
              {days.map(day => (
                <View key={day.isoDate} accessibilityLabel={`${day.dayLabel}, ${day.expEarned} EXP`} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
                  <Text style={{ color: palette.muted, fontSize: 10 }}>{day.expEarned || ''}</Text>
                  <View style={{ height: 56, width: '75%', maxWidth: 32, backgroundColor: palette.elevated, justifyContent: 'flex-end', borderRadius: 4 }}>
                    <View style={{ height: `${day.expEarned * 100 / peak}%`, borderRadius: 4, backgroundColor: palette.success }} />
                  </View>
                  <Text style={{ ...muted, fontSize: 11 }}>{day.dayLabel}</Text>
                </View>
              ))}
            </View>}
            <View style={{ borderTopWidth: 1, borderColor: palette.border, paddingTop: 14, gap: 10 }}>
              {[
                ['Aulas concluídas', tracks.reduce((n, t) => n + t.done, 0)],
                ['Desafios resolvidos', tracks.reduce((n, t) => n + t.solved, 0)],
                ['Nível ' + level.level, progress.totalExp + ' EXP'],
              ].map(([label, value]) => (
                <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={muted}>{label}</Text>
                  <Text style={{ ...muted, color: palette.text, fontWeight: '600' }}>{value}</Text>
                </View>
              ))}
              <Text style={{ ...muted, fontSize: 12 }}>Faltam {level.nextLevelExp - level.currentLevelExp} EXP para o nível {level.level + 1}.</Text>
            </View>
          </View>
          <View style={{ gap: 5 }}>
            <Text style={{ ...heading, marginBottom: 6 }}>Atalhos para aulas</Text>
            {shortcuts.map(([id, label]) => {
              const track = tracks.find(t => t.lessons.some(l => l.id === id));
              return track && (
                <Pressable key={id} accessibilityRole="button" onPress={() => onOpenTrackLesson(track.id, id)}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 }}>
                  {renderTrackIcon(track.iconKey, palette.muted, 16)}
                  <Text style={{ fontSize: 14, color: palette.text, flex: 1 }}>{label}</Text>
                  <ArrowRight size={14} color={palette.muted} />
                </Pressable>
              );
            })}
          </View>
          <View style={{ borderTopWidth: 1, borderColor: palette.border, paddingVertical: 12, gap: 6 }}>
            <Pressable accessibilityRole="button" onPress={onOpenChat} style={{ flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 8 }}>
              <MessageSquare size={16} color={palette.accent} /><Text style={{ color: palette.accent, fontWeight: '500' }}>Conversar com colegas</Text>
            </Pressable>
            {!user && <Pressable accessibilityRole="button" onPress={onOpenAuth}>
              <Text style={muted}>Entre para sincronizar seus estudos.</Text>
            </Pressable>}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
