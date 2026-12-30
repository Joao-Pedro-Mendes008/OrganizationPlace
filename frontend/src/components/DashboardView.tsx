import React, { useMemo } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import {
  Award,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  Flame,
  GitBranch,
  Layers,
  Lock,
  Radio,
  Shield,
  Sparkles,
} from 'lucide-react';
import { TRACKS } from '../data/curriculum';
import { SHOP_CATALOG } from '../data/shopCatalog';
import { useThemeAndA11y } from '../context/ThemeAndA11yContext';
import { useStudy } from '../context/StudyContext';
import { useAuth } from '../context/AuthContext';
import { computeLevelInfo } from '../utils/gamification';
import type { TrackId } from '../types/domain';

interface DashboardViewProps {
  onOpenTrackLesson: (trackId: TrackId, lessonId?: string) => void;
  onOpenShop: () => void;
  onOpenChat: () => void;
  onOpenAuth: () => void;
}

const CORE_CONCEPT_SHORTCUTS: {
  label: string;
  tag: string;
  trackId: TrackId;
  lessonId: string;
  color: string;
}[] = [
  {
    label: 'Segurança Backend: JWT, BCrypt & PII',
    tag: 'OWASP & Criptografia',
    trackId: 'java-backend',
    lessonId: 'java-spring-security-jwt-pii',
    color: '#d29922',
  },
  {
    label: 'Pipelines ETL & Tratamento LGPD',
    tag: 'Engenharia de Dados',
    trackId: 'python-backend',
    lessonId: 'python-etl-data-security',
    color: '#3fb950',
  },
  {
    label: 'WebSockets & Criptografia E2EE',
    tag: 'Tempo Real RFC 6455',
    trackId: 'js-backend',
    lessonId: 'js-websockets-e2ee-realtime',
    color: '#2f81f7',
  },
  {
    label: 'Paralelismo vs Concorrência',
    tag: 'Virtual Threads & GIL',
    trackId: 'java-backend',
    lessonId: 'java-foundations-parallelism',
    color: '#a371f7',
  },
  {
    label: 'MySQL 8 Relacional, B+Tree & ACID',
    tag: 'Banco de Dados',
    trackId: 'databases-mysql',
    lessonId: 'mysql-innodb-indexes-explain',
    color: '#39c5cf',
  },
  {
    label: 'GitHub Flow, PRs & Actions CI/CD',
    tag: 'Mercado de Trabalho',
    trackId: 'github-workflow',
    lessonId: 'github-prs-codereview-market',
    color: '#8b949e',
  },
];

export function DashboardView({
  onOpenTrackLesson,
  onOpenShop,
  onOpenChat,
  onOpenAuth,
}: DashboardViewProps) {
  const { palette } = useThemeAndA11y();
  const { progress } = useStudy();
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const isWide = width >= 980;

  const levelInfo = useMemo(() => computeLevelInfo(progress.totalExp), [progress.totalExp]);
  const totalLessons = useMemo(
    () => TRACKS.reduce((acc, t) => acc + t.lessons.length, 0),
    []
  );
  const completedLessonsCount = useMemo(
    () => progress.completedActivities.filter((a) => a.startsWith('lesson:')).length,
    [progress.completedActivities]
  );
  const solvedChallengesCount = useMemo(
    () => progress.completedActivities.filter((a) => a.startsWith('challenge:')).length,
    [progress.completedActivities]
  );

  const weeklyExpTotal = useMemo(
    () => progress.weeklyHistory.reduce((sum, d) => sum + d.expEarned, 0),
    [progress.weeklyHistory]
  );
  const weeklyGoalExp = 700;
  const maxDailyExp = useMemo(
    () => Math.max(250, ...progress.weeklyHistory.map((d) => d.expEarned)),
    [progress.weeklyHistory]
  );

  const equippedTitleObj = useMemo(
    () => SHOP_CATALOG.find((i) => i.id === progress.equippedTitle),
    [progress.equippedTitle]
  );

  // 28-day GitHub-style contribution cells derived deterministically + real weekly history
  const contributionCells = useMemo(() => {
    const cells: { key: string; level: 0 | 1 | 2 | 3 }[] = [];
    for (let i = 0; i < 21; i++) {
      const hasSeedActivity = completedLessonsCount > 0 && (i * 7) % 5 === 0;
      cells.push({ key: `hist_${i}`, level: hasSeedActivity ? 1 : 0 });
    }
    for (const day of progress.weeklyHistory) {
      let lv: 0 | 1 | 2 | 3 = 0;
      if (day.expEarned >= 350) lv = 3;
      else if (day.expEarned >= 150) lv = 2;
      else if (day.expEarned > 0) lv = 1;
      cells.push({ key: day.isoDate, level: lv });
    }
    return cells;
  }, [progress.weeklyHistory, completedLessonsCount]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={{ padding: width < 640 ? 14 : 24, maxWidth: 1240, width: '100%', alignSelf: 'center', gap: 20 }}
    >
      {/* Top Engineering Overview Header */}
      <View
        style={{
          padding: 18,
          borderRadius: 14,
          backgroundColor: palette.surface,
          borderWidth: 1,
          borderColor: palette.border,
          flexDirection: isWide ? 'row' : 'column',
          alignItems: isWide ? 'center' : 'flex-start',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Text
              accessibilityRole="header"
              style={{ color: palette.text, fontSize: 20, fontWeight: '700', letterSpacing: -0.3 }}
            >
              {user ? `Workspace de ${user.fullName}` : 'OrganizationPlace — Engenharia Backend'}
            </Text>
            <View
              style={{
                paddingHorizontal: 8,
                paddingVertical: 2,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: palette.border,
                backgroundColor: palette.elevated,
              }}
            >
              <Text style={{ color: palette.accent, fontSize: 11.5, fontWeight: '600' }}>
                {equippedTitleObj?.previewToken || levelInfo.rankLabel}
              </Text>
            </View>
          </View>
          <Text style={{ color: palette.muted, fontSize: 13.5, marginTop: 6, lineHeight: 20 }}>
            Estudo técnico orientado ao mercado: fundamentos de linguagens, integração segura Backend ↔ Frontend, MySQL relacional, ETL, WebSockets E2EE e fluxo profissional no GitHub.
          </Text>
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {!user ? (
            <Pressable
              accessibilityRole="button"
              onPress={onOpenAuth}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 9,
                borderRadius: 6,
                backgroundColor: '#238636',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Shield size={15} color="#ffffff" aria-hidden="true" />
              <Text style={{ color: '#ffffff', fontSize: 13, fontWeight: '600' }}>
                Sincronizar Conta / Google
              </Text>
            </Pressable>
          ) : null}

          <Pressable
            accessibilityRole="button"
            onPress={onOpenShop}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 9,
              borderRadius: 6,
              backgroundColor: palette.elevated,
              borderWidth: 1,
              borderColor: palette.border,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Award size={15} color={palette.warning} aria-hidden="true" />
            <Text style={{ color: palette.text, fontSize: 13, fontWeight: '600' }}>
              Loja de Perfil ({progress.availableExp} EXP)
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={onOpenChat}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 9,
              borderRadius: 6,
              backgroundColor: palette.elevated,
              borderWidth: 1,
              borderColor: palette.border,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Lock size={15} color={palette.success} aria-hidden="true" />
            <Text style={{ color: palette.text, fontSize: 13, fontWeight: '600' }}>
              Salas E2EE
            </Text>
          </Pressable>
        </View>
      </View>

      {/* KPI Metrics Row */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        <MetricCard
          palette={palette}
          label="Nível & EXP Total"
          value={`Nv. ${levelInfo.level} • ${progress.totalExp} EXP`}
          subtext={`Faltam ${levelInfo.nextLevelExp - levelInfo.currentLevelExp} EXP para Nv. ${levelInfo.level + 1}`}
          icon={<Sparkles size={17} color={palette.accent} aria-hidden="true" />}
        />
        <MetricCard
          palette={palette}
          label="Meta Semanal"
          value={`${weeklyExpTotal} / ${weeklyGoalExp} EXP`}
          subtext={`${Math.min(100, Math.round((weeklyExpTotal / weeklyGoalExp) * 100))}% da meta da semana atingida`}
          icon={<Flame size={17} color={palette.warning} aria-hidden="true" />}
        />
        <MetricCard
          palette={palette}
          label="Aulas Concluídas"
          value={`${completedLessonsCount} / ${totalLessons}`}
          subtext="+120 EXP por aula estudada"
          icon={<CheckCircle2 size={17} color={palette.success} aria-hidden="true" />}
        />
        <MetricCard
          palette={palette}
          label="Desafios de Mercado"
          value={`${solvedChallengesCount} / ${totalLessons}`}
          subtext="+250 EXP por desafio aprovado"
          icon={<Cpu size={17} color={palette.accent} aria-hidden="true" />}
        />
      </View>

      {/* Weekly Performance Chart + GitHub Contribution Matrix */}
      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: 16 }}>
        {/* Weekly Bar Chart */}
        <View
          style={{
            flex: 1.4,
            padding: 18,
            borderRadius: 14,
            backgroundColor: palette.surface,
            borderWidth: 1,
            borderColor: palette.border,
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <View>
              <Text style={{ color: palette.text, fontSize: 15, fontWeight: '700' }}>
                Desempenho Semanal (Desafios & Trilhas)
              </Text>
              <Text style={{ color: palette.muted, fontSize: 12, marginTop: 2 }}>
                EXP conquistado nos últimos 7 dias ao concluir aulas e desafios práticos
              </Text>
            </View>
            <Text style={{ color: palette.success, fontSize: 13, fontWeight: '700' }}>
              +{weeklyExpTotal} EXP
            </Text>
          </View>

          <View
            accessibilityLabel={`Gráfico semanal de desempenho: ${weeklyExpTotal} EXP acumulados na semana`}
            style={{
              height: 156,
              flexDirection: 'row',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 10,
              paddingTop: 18,
              borderBottomWidth: 1,
              borderBottomColor: palette.border,
              paddingBottom: 10,
            }}
          >
            {progress.weeklyHistory.map((day) => {
              const ratio = Math.max(0.06, Math.min(1, day.expEarned / maxDailyExp));
              const barHeight = Math.round(ratio * 108);
              const active = day.expEarned > 0;
              return (
                <View key={day.isoDate} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
                  <Text style={{ color: active ? palette.text : palette.muted, fontSize: 10.5, fontWeight: '600' }}>
                    {day.expEarned > 0 ? `${day.expEarned}` : '0'}
                  </Text>
                  <View
                    style={{
                      width: '100%',
                      maxWidth: 38,
                      height: barHeight,
                      borderRadius: 4,
                      backgroundColor: active ? palette.success : palette.elevated,
                      borderWidth: 1,
                      borderColor: active ? palette.success : palette.border,
                    }}
                  />
                  <Text style={{ color: palette.muted, fontSize: 11, fontWeight: '600' }}>
                    {day.dayLabel}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* GitHub-style Contribution Matrix & Level Progression */}
        <View
          style={{
            flex: 1,
            padding: 18,
            borderRadius: 14,
            backgroundColor: palette.surface,
            borderWidth: 1,
            borderColor: palette.border,
            justifyContent: 'space-between',
            gap: 14,
          }}
        >
          <View>
            <Text style={{ color: palette.text, fontSize: 15, fontWeight: '700' }}>
              Matriz de Consistência (Estilo GitHub)
            </Text>
            <Text style={{ color: palette.muted, fontSize: 12, marginTop: 2 }}>
              Frequência de commits de estudo nas últimas 4 semanas ({progress.streakDays} dia(s) de sequência)
            </Text>

            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 6,
                marginTop: 14,
              }}
            >
              {contributionCells.map((cell) => {
                const bg =
                  cell.level === 3
                    ? '#39d353'
                    : cell.level === 2
                      ? '#26a641'
                      : cell.level === 1
                        ? '#006d32'
                        : palette.elevated;
                return (
                  <View
                    key={cell.key}
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: 3,
                      backgroundColor: bg,
                      borderWidth: 1,
                      borderColor: palette.border,
                    }}
                  />
                );
              })}
            </View>
          </View>

          <View
            style={{
              padding: 12,
              borderRadius: 6,
              backgroundColor: palette.bg,
              borderWidth: 1,
              borderColor: palette.border,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
              <Text style={{ color: palette.text, fontSize: 12.5, fontWeight: '600' }}>
                Progresso para {levelInfo.rankLabel} (Nv. {levelInfo.level + 1})
              </Text>
              <Text style={{ color: palette.accent, fontSize: 12, fontWeight: '700' }}>
                {levelInfo.progressPercent}%
              </Text>
            </View>
            <View
              style={{
                height: 8,
                borderRadius: 4,
                backgroundColor: palette.elevated,
                overflow: 'hidden',
              }}
            >
              <View
                style={{
                  width: `${levelInfo.progressPercent}%`,
                  height: '100%',
                  backgroundColor: palette.accent,
                }}
              />
            </View>
          </View>
        </View>
      </View>

      {/* Deep-Dive Pillars (Security, ETL, WebSockets, Parallelism, MySQL, GitHub) */}
      <View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <Layers size={17} color={palette.accent} aria-hidden="true" />
          <Text style={{ color: palette.text, fontSize: 16, fontWeight: '700' }}>
            Pilares de Engenharia & Segurança (Acesso Direto com Código Real)
          </Text>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {CORE_CONCEPT_SHORTCUTS.map((item) => (
            <Pressable
              key={item.lessonId + item.label}
              accessibilityRole="button"
              onPress={() => onOpenTrackLesson(item.trackId, item.lessonId)}
              style={{
                flexGrow: 1,
                minWidth: 260,
                padding: 12,
                borderRadius: 14,
                backgroundColor: palette.surface,
                borderWidth: 1,
                borderColor: palette.border,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ color: item.color, fontSize: 11, fontWeight: '700', textTransform: 'uppercase' }}>
                  {item.tag}
                </Text>
                <Text style={{ color: palette.text, fontSize: 13.5, fontWeight: '600', marginTop: 2 }}>
                  {item.label}
                </Text>
              </View>
              <ArrowRight size={16} color={palette.muted} aria-hidden="true" />
            </Pressable>
          ))}
        </View>
      </View>

      {/* All 5 Tracks Repository-Style Grid */}
      <View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <Radio size={17} color={palette.success} aria-hidden="true" />
          <Text style={{ color: palette.text, fontSize: 16, fontWeight: '700' }}>
            Trilhas Profissionais ({TRACKS.length} Repositórios de Estudo)
          </Text>
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
          {TRACKS.map((track) => {
            const doneLessons = track.lessons.filter((l) =>
              progress.completedActivities.includes(`lesson:${l.id}`)
            ).length;
            const doneChallenges = track.lessons.filter((l) =>
              progress.completedActivities.includes(l.challenge.id)
            ).length;
            const totalItems = track.lessons.length * 2;
            const pct = Math.round(((doneLessons + doneChallenges) / totalItems) * 100);

            return (
              <View
                key={track.id}
                style={{
                  width: isWide ? '48.8%' : '100%',
                  padding: 16,
                  borderRadius: 14,
                  backgroundColor: palette.surface,
                  borderWidth: 1,
                  borderColor: palette.border,
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <View
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: 5,
                          backgroundColor: track.accentColor,
                        }}
                      />
                      <Text style={{ color: palette.accent, fontSize: 15, fontWeight: '700' }}>
                        {track.title}
                      </Text>
                    </View>
                    <View
                      style={{
                        paddingHorizontal: 7,
                        paddingVertical: 2,
                        borderRadius: 10,
                        borderWidth: 1,
                        borderColor: palette.border,
                        backgroundColor: palette.bg,
                      }}
                    >
                      <Text style={{ color: palette.muted, fontSize: 11, fontWeight: '600' }}>
                        {track.badgeLabel}
                      </Text>
                    </View>
                  </View>

                  <Text style={{ color: palette.muted, fontSize: 13, marginTop: 6, lineHeight: 19 }}>
                    {track.subtitle}
                  </Text>

                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                    {track.modules.map((mod) => {
                      const modDone = mod.lessons.filter((l) =>
                        progress.completedActivities.includes(`lesson:${l.id}`)
                      ).length;
                      return (
                        <View
                          key={mod.id}
                          style={{
                            paddingHorizontal: 8,
                            paddingVertical: 3,
                            borderRadius: 6,
                            backgroundColor: palette.bg,
                            borderWidth: 1,
                            borderColor: palette.border,
                          }}
                        >
                          <Text style={{ color: palette.text, fontSize: 11, fontWeight: '600' }}>
                            M{mod.order} {mod.level} ({modDone}/{mod.lessons.length})
                          </Text>
                        </View>
                      );
                    })}
                  </View>

                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                    {track.coreTechnologies.map((tech) => (
                      <View
                        key={tech}
                        style={{
                          paddingHorizontal: 8,
                          paddingVertical: 2,
                          borderRadius: 12,
                          backgroundColor: palette.elevated,
                          borderWidth: 1,
                          borderColor: palette.border,
                        }}
                      >
                        <Text style={{ color: palette.muted, fontSize: 11 }}>{tech}</Text>
                      </View>
                    ))}
                  </View>
                </View>

                <View style={{ gap: 8 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={{ color: palette.muted, fontSize: 12 }}>
                      {doneLessons}/{track.lessons.length} aulas • {doneChallenges}/{track.lessons.length} desafios
                    </Text>
                    <Text style={{ color: palette.text, fontSize: 12, fontWeight: '700' }}>{pct}%</Text>
                  </View>
                  <View style={{ height: 6, borderRadius: 3, backgroundColor: palette.elevated, overflow: 'hidden' }}>
                    <View
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        backgroundColor: track.accentColor,
                      }}
                    />
                  </View>

                  <Pressable
                    accessibilityRole="button"
                    onPress={() => onOpenTrackLesson(track.id, track.lessons[0]?.id)}
                    style={{
                      marginTop: 4,
                      paddingVertical: 9,
                      paddingHorizontal: 12,
                      borderRadius: 6,
                      backgroundColor: palette.elevated,
                      borderWidth: 1,
                      borderColor: palette.border,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                    }}
                  >
                    <Text style={{ color: palette.text, fontSize: 13, fontWeight: '600' }}>
                      {pct > 0 ? 'Continuar Trilha' : 'Explorar Repositório da Trilha'}
                    </Text>
                    <ArrowRight size={14} color={palette.text} aria-hidden="true" />
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

function MetricCard({
  palette,
  label,
  value,
  subtext,
  icon,
}: {
  palette: ReturnType<typeof useThemeAndA11y>['palette'];
  label: string;
  value: string;
  subtext: string;
  icon: React.ReactNode;
}) {
  return (
    <View
      style={{
        flexGrow: 1,
        minWidth: 210,
        padding: 14,
        borderRadius: 14,
        backgroundColor: palette.surface,
        borderWidth: 1,
        borderColor: palette.border,
        gap: 4,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ color: palette.muted, fontSize: 12, fontWeight: '600' }}>{label}</Text>
        {icon}
      </View>
      <Text style={{ color: palette.text, fontSize: 18, fontWeight: '700', marginTop: 2 }}>
        {value}
      </Text>
      <Text style={{ color: palette.muted, fontSize: 11.5 }}>{subtext}</Text>
    </View>
  );
}
