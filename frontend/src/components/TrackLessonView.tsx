import { HttpWalkthrough } from './HttpWalkthrough';
import React, { useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  ExternalLink,
  Layers,
  Lightbulb,
  ShieldCheck,
  TerminalSquare,
} from 'lucide-react';
import { TRACKS } from '../data/curriculum';
import type { ModuleLevel, TrackId } from '../types/domain';
import { useThemeAndA11y } from '../context/ThemeAndA11yContext';
import { useStudy } from '../context/StudyContext';
import { CodeBlockCard } from './CodeBlockCard';
import { getPrimer } from '../data/primers';

interface TrackLessonViewProps {
  trackId: TrackId;
  initialLessonId?: string;
  onSelectLesson: (lessonId: string) => void;
  onBackToDashboard: () => void;
}

function getLevelColor(level: ModuleLevel, palette: ReturnType<typeof useThemeAndA11y>['palette']) {
  if (level === 'Iniciante') return palette.success;
  if (level === 'Intermediário') return palette.accent;
  return palette.warning;
}

export function TrackLessonView({
  trackId,
  initialLessonId,
  onSelectLesson,
  onBackToDashboard,
}: TrackLessonViewProps) {
  const { palette } = useThemeAndA11y();
  const { progress, completeLesson, completeChallenge } = useStudy();
  const { width } = useWindowDimensions();
  const isDesktopSplit = width >= 1060;
  const isCompact = width < 640;

  const track = useMemo(() => TRACKS.find((t) => t.id === trackId) || TRACKS[0], [trackId]);
  const activeLesson = useMemo(
    () => track.lessons.find((l) => l.id === initialLessonId) || track.lessons[0],
    [track, initialLessonId]
  );
  const activeModule = useMemo(
    () => track.modules.find((m) => m.id === activeLesson.moduleId) || track.modules[0],
    [track, activeLesson]
  );

  const primer = useMemo(() => getPrimer(activeLesson.id), [activeLesson.id]);

  const activeLessonIndex = useMemo(
    () => track.lessons.findIndex((l) => l.id === activeLesson.id),
    [track, activeLesson]
  );
  const prevLesson = activeLessonIndex > 0 ? track.lessons[activeLessonIndex - 1] : null;
  const nextLesson =
    activeLessonIndex >= 0 && activeLessonIndex < track.lessons.length - 1
      ? track.lessons[activeLessonIndex + 1]
      : null;

  const [openModuleIds, setOpenModuleIds] = useState<Record<string, boolean>>(() => ({
    [activeModule.id]: true,
  }));
  const [mobileSyllabusOpen, setMobileSyllabusOpen] = useState(false);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const scrollRef = React.useRef<ScrollView>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [submittedChallenge, setSubmittedChallenge] = useState(false);

  useEffect(() => {
    setOpenModuleIds((prev) => ({ ...prev, [activeModule.id]: true }));
  }, [activeModule.id]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    setShowSolution(false);
    setSelectedOptionId(null);
    setSubmittedChallenge(false);
  }, [activeLesson.id]);

  const toggleModuleAccordion = (moduleId: string) => {
    setOpenModuleIds((prev) => ({ ...prev, [moduleId]: !prev[moduleId] }));
  };

  const isLessonCompleted = progress.completedActivities.includes(`lesson:${activeLesson.id}`);
  const isChallengeSolved = progress.completedActivities.includes(activeLesson.challenge.id);
  const trackCompletedLessons = track.lessons.filter((l) =>
    progress.completedActivities.includes(`lesson:${l.id}`)
  ).length;

  const handleVerifyChallenge = async () => {
    if (!selectedOptionId) return;
    setSubmittedChallenge(true);
    if (selectedOptionId === activeLesson.challenge.correctOptionId) {
      await completeChallenge(
        activeLesson.challenge.id,
        track.id,
        activeLesson.challenge.expReward
      );
    }
  };

  const renderModuleSyllabus = () => (
    <View style={{ gap: 10 }}>
      {track.modules.map((mod) => {
        const isOpen = Boolean(openModuleIds[mod.id]);
        const modDoneCount = mod.lessons.filter((l) =>
          progress.completedActivities.includes(`lesson:${l.id}`)
        ).length;
        const levelColor = getLevelColor(mod.level, palette);

        return (
          <View
            key={mod.id}
            style={{
              borderRadius: 14,
              backgroundColor: palette.surface,
              borderWidth: 1,
              borderColor: mod.id === activeModule.id ? track.accentColor : palette.border,
              overflow: 'hidden',
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              onPress={() => toggleModuleAccordion(mod.id)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 11,
                backgroundColor: isOpen ? palette.elevated : palette.surface,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
              }}
            >
              <View style={{ flex: 1, gap: 3 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <View
                    style={{
                      paddingHorizontal: 6,
                      paddingVertical: 1,
                      borderRadius: 4,
                      backgroundColor: palette.bg,
                      borderWidth: 1,
                      borderColor: levelColor,
                    }}
                  >
                    <Text style={{ color: levelColor, fontSize: 10.5, fontWeight: '700' }}>
                      {mod.level}
                    </Text>
                  </View>
                  <Text style={{ color: palette.muted, fontSize: 11, fontWeight: '600' }}>
                    {modDoneCount}/{mod.lessons.length} aulas
                  </Text>
                </View>
                <Text style={{ color: palette.text, fontSize: 13, fontWeight: '700', lineHeight: 18 }}>
                  {mod.title}
                </Text>
              </View>
              {isOpen ? (
                <ChevronDown size={16} color={palette.muted} aria-hidden="true" />
              ) : (
                <ChevronRight size={16} color={palette.muted} aria-hidden="true" />
              )}
            </Pressable>

            {isOpen ? (
              <View style={{ padding: 6, gap: 4, borderTopWidth: 1, borderTopColor: palette.border }}>
                {mod.lessons.map((lesson) => {
                  const isActive = lesson.id === activeLesson.id;
                  const lessonDone = progress.completedActivities.includes(`lesson:${lesson.id}`);
                  const challengeDone = progress.completedActivities.includes(lesson.challenge.id);

                  return (
                    <Pressable
                      key={lesson.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isActive }}
                      onPress={() => {
                        onSelectLesson(lesson.id);
                        setMobileSyllabusOpen(false);
                      }}
                      style={{
                        paddingHorizontal: 10,
                        paddingVertical: 9,
                        borderRadius: 6,
                        backgroundColor: isActive ? palette.elevated : 'transparent',
                        borderLeftWidth: isActive ? 3 : 0,
                        borderLeftColor: isActive ? track.accentColor : 'transparent',
                        flexDirection: 'row',
                        alignItems: 'flex-start',
                        gap: 8,
                      }}
                    >
                      {lessonDone && challengeDone ? (
                        <CheckCircle2 size={15} color={palette.success} style={{ marginTop: 2 }} aria-hidden="true" />
                      ) : (
                        <BookOpen
                          size={15}
                          color={isActive ? track.accentColor : palette.muted}
                          style={{ marginTop: 2 }}
                          aria-hidden="true"
                        />
                      )}
                      <View style={{ flex: 1 }}>
                        <Text
                          style={{
                            color: isActive ? palette.text : palette.muted,
                            fontSize: 12.5,
                            fontWeight: isActive ? '700' : '500',
                            lineHeight: 17,
                          }}
                        >
                          {String(lesson.order).padStart(2, '0')}. {lesson.title}
                        </Text>
                        <Text style={{ color: palette.muted, fontSize: 10.5, marginTop: 2 }}>
                          {lesson.estimatedMinutes} min • {lessonDone ? 'Aula ✓' : `+${lesson.expReward} EXP`}
                          {challengeDone ? ' • Desafio ✓' : ''}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );

  return (
    <ScrollView
      ref={scrollRef}
      style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={{
        padding: isCompact ? 12 : 22,
        maxWidth: 1320,
        width: '100%',
        alignSelf: 'center',
        gap: 16,
      }}
    >
      {/* Repository Breadcrumb & Track Banner */}
      <View
        style={{
          padding: isCompact ? 14 : 18,
          borderRadius: 14,
          backgroundColor: palette.surface,
          borderWidth: 1,
          borderColor: palette.border,
          gap: 10,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 5 }}>
          <Pressable accessibilityRole="button" onPress={onBackToDashboard}>
            <Text style={{ color: palette.accent, fontSize: 12.5, fontWeight: '600' }}>
              organization-place
            </Text>
          </Pressable>
          <ChevronRight size={13} color={palette.muted} aria-hidden="true" />
          <Text style={{ color: palette.text, fontSize: 12.5, fontWeight: '700' }}>{track.id}</Text>
          <ChevronRight size={13} color={palette.muted} aria-hidden="true" />
          <Text style={{ color: getLevelColor(activeModule.level, palette), fontSize: 12.5, fontWeight: '700' }}>
            {activeModule.level}
          </Text>
        </View>

        <View
          style={{
            flexDirection: isCompact ? 'column' : 'row',
            alignItems: isCompact ? 'flex-start' : 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text
              accessibilityRole="header"
              style={{ color: palette.text, fontSize: isCompact ? 17 : 20, fontWeight: '700' }}
            >
              {track.title}
            </Text>
            <Text style={{ color: palette.muted, fontSize: 12.5, marginTop: 3, lineHeight: 18 }}>
              {track.marketFocus}
            </Text>
          </View>
          <View
            style={{
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: track.accentColor,
              backgroundColor: palette.bg,
            }}
          >
            <Text style={{ color: track.accentColor, fontSize: 11.5, fontWeight: '700' }}>
              {trackCompletedLessons}/{track.lessons.length} aulas • {track.modules.length} Módulos
            </Text>
          </View>
        </View>

        {/* Mobile / Tablet Collapsible Syllabus Toggle */}
        {!isDesktopSplit ? (
          <View style={{ gap: 10, marginTop: 4 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: mobileSyllabusOpen }}
              onPress={() => setMobileSyllabusOpen((v) => !v)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 10,
                borderRadius: 6,
                backgroundColor: palette.elevated,
                borderWidth: 1,
                borderColor: palette.border,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Layers size={15} color={palette.accent} aria-hidden="true" />
                <Text style={{ color: palette.text, fontSize: 13, fontWeight: '700' }}>
                  Módulos e Aulas ({trackCompletedLessons}/{track.lessons.length})
                </Text>
              </View>
              {mobileSyllabusOpen ? (
                <ChevronDown size={16} color={palette.text} aria-hidden="true" />
              ) : (
                <ChevronRight size={16} color={palette.text} aria-hidden="true" />
              )}
            </Pressable>
            {mobileSyllabusOpen ? renderModuleSyllabus() : null}
          </View>
        ) : null}
      </View>

      {/* Responsive Split Layout: Sticky Module Syllabus (Desktop) + Main Lesson Reader */}
      <View
        style={{
          flexDirection: isDesktopSplit ? 'row' : 'column',
          alignItems: 'flex-start',
          gap: 18,
          width: '100%',
        }}
      >
        {isDesktopSplit ? (
          <View style={{ width: 310, flexShrink: 0, gap: 10 }}>
            <Text
              style={{
                color: palette.muted,
                fontSize: 11.5,
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: 0.5,
                paddingHorizontal: 4,
              }}
            >
              Trilha Modular (Do Zero ao Avançado)
            </Text>
            {renderModuleSyllabus()}
          </View>
        ) : null}

        {/* Lesson Content Column */}
        <View style={{ flex: 1, minWidth: 0, width: '100%', gap: 16 }}>
          {/* Active Lesson Document */}
          <View
            style={{
              padding: isCompact ? 14 : 22,
              borderRadius: 14,
              backgroundColor: palette.surface,
              borderWidth: 1,
              borderColor: palette.border,
              gap: 16,
            }}
          >
            <View style={{ borderBottomWidth: 1, borderBottomColor: palette.border, paddingBottom: 14, gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <View
                  style={{
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                    borderRadius: 4,
                    backgroundColor: palette.bg,
                    borderWidth: 1,
                    borderColor: getLevelColor(activeModule.level, palette),
                  }}
                >
                  <Text
                    style={{
                      color: getLevelColor(activeModule.level, palette),
                      fontSize: 11,
                      fontWeight: '700',
                    }}
                  >
                    Módulo {activeModule.order} • {activeModule.level}
                  </Text>
                </View>

                <View
                  style={{
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                    borderRadius: 4,
                    backgroundColor: palette.elevated,
                    borderWidth: 1,
                    borderColor: palette.border,
                  }}
                >
                  <Text style={{ color: palette.accent, fontSize: 11, fontWeight: '700' }}>
                    {activeLesson.category}
                  </Text>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Clock size={13} color={palette.muted} aria-hidden="true" />
                  <Text style={{ color: palette.muted, fontSize: 12 }}>
                    {activeLesson.estimatedMinutes} min
                  </Text>
                </View>

                <Text style={{ color: palette.success, fontSize: 12, fontWeight: '700' }}>
                  +{activeLesson.expReward} EXP Aula • +{activeLesson.challenge.expReward} EXP Desafio
                </Text>
              </View>

              <Text style={{ color: palette.text, fontSize: isCompact ? 18 : 21, fontWeight: '700', lineHeight: 27 }}>
                {String(activeLesson.order).padStart(2, '0')}. {activeLesson.title}
              </Text>
              <Text style={{ color: palette.muted, fontSize: 13.5, lineHeight: 20 }}>
                {activeLesson.summary}
              </Text>
            </View>

            {/* Explicando do zero (didático) */}
            {primer ? (
              <View
                style={{
                  padding: 16,
                  borderRadius: 14,
                  backgroundColor: palette.bg,
                  borderWidth: 1,
                  borderColor: palette.success,
                  gap: 10,
                }}
              >
                <Text style={{ color: palette.success, fontSize: 13, fontWeight: '700' }}>
                  Explicando do zero
                </Text>
                <Text style={{ color: palette.text, fontSize: 15, lineHeight: 24 }}>{primer.analogy}</Text>
                <View style={{ gap: 6 }}>
                  {primer.glossary.map((g) => (
                    <Text key={g.term} style={{ color: palette.muted, fontSize: 13.5, lineHeight: 21 }}>
                      <Text style={{ color: palette.text, fontWeight: '700' }}>{g.term}: </Text>
                      {g.meaning}
                    </Text>
                  ))}
                </View>
                <Text style={{ color: palette.warning, fontSize: 13.5, lineHeight: 21 }}>
                  Erro comum: {primer.commonMistake}
                </Text>
              </View>
            ) : null}

            {/* Deep Dive Sections */}
            {activeLesson.deepDiveSections.map((section) => (
              <View key={section.heading} style={{ gap: 10 }}>
                <Text style={{ color: palette.text, fontSize: 16, fontWeight: '700' }}>
                  {section.heading}
                </Text>
                <Text style={{ color: palette.text, fontSize: 15, lineHeight: 26 }}>
                  {section.content}
                </Text>

                {section.keyTakeaways.length > 0 && (
                  <View
                    style={{
                      padding: 12,
                      borderRadius: 6,
                      backgroundColor: palette.bg,
                      borderLeftWidth: 3,
                      borderLeftColor: palette.accent,
                      gap: 6,
                    }}
                  >
                    <Text style={{ color: palette.accent, fontSize: 11.5, fontWeight: '700', textTransform: 'uppercase' }}>
                      Regras Práticas de Engenharia
                    </Text>
                    {section.keyTakeaways.map((point) => (
                      <Text key={point} style={{ color: palette.text, fontSize: 13, lineHeight: 20 }}>
                        • {point}
                      </Text>
                    ))}
                  </View>
                )}
              </View>
            ))}

            {activeLesson.httpWalkthrough && <HttpWalkthrough key={activeLesson.id} />}

            {/* Production Code Examples */}
            <View style={{ gap: 8, minWidth: 0 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <TerminalSquare size={17} color={palette.success} aria-hidden="true" />
                <Text style={{ color: palette.text, fontSize: 16, fontWeight: '700' }}>
                  {activeLesson.practice ? 'Prática guiada' : 'Código de referência'}
                </Text>
              </View>
              {activeLesson.codeExamples.map((ex) => (
                <CodeBlockCard key={ex.id} example={ex} />
              ))}
            </View>

            {activeLesson.practice ? (
              <View style={{ padding: 16, backgroundColor: palette.bg, borderRadius: 10, gap: 12 }}>
                <Text style={{ color: palette.text, fontWeight: '700', fontSize: 16 }}>Agora é sua vez</Text>
                <Text style={{ color: palette.text, lineHeight: 22 }}>{activeLesson.practice.prompt}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded: showSolution }}
                  onPress={() => setShowSolution(open => !open)}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 }}
                >
                  <Lightbulb size={16} color={palette.warning} aria-hidden="true" />
                  <Text style={{ color: palette.accent, fontWeight: '700' }}>
                    {showSolution ? 'Ocultar solução' : 'Conferir solução'}
                  </Text>
                </Pressable>
                {showSolution && (
                  <Text style={{ color: palette.text, lineHeight: 22 }}>{activeLesson.practice.solution}</Text>
                )}
              </View>
            ) : (
              <View
                style={{
                  padding: 14,
                  borderRadius: 14,
                  backgroundColor: palette.bg,
                  borderWidth: 1,
                  borderColor: palette.border,
                  gap: 8,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Lightbulb size={16} color={palette.warning} aria-hidden="true" />
                  <Text style={{ color: palette.text, fontSize: 14, fontWeight: '700' }}>
                    Macetes de Produção & Otimização
                  </Text>
                </View>
                {activeLesson.proTips.map((tip) => (
                  <Text key={tip} style={{ color: palette.muted, fontSize: 13, lineHeight: 20 }}>
                    ▸ {tip}
                  </Text>
                ))}
              </View>
            )}

            {/* Official Docs */}
            <View style={{ gap: 8 }}>
              <Text style={{ color: palette.text, fontSize: 14, fontWeight: '700' }}>
                Documentações Oficiais de Referência
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {activeLesson.officialDocs.map((docItem) => (
                  <Pressable
                    key={docItem.url}
                    accessibilityRole="link"
                    onPress={() => Linking.openURL(docItem.url)}
                    style={{
                      paddingHorizontal: 11,
                      paddingVertical: 8,
                      borderRadius: 6,
                      backgroundColor: palette.elevated,
                      borderWidth: 1,
                      borderColor: palette.border,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 7,
                      maxWidth: '100%',
                    }}
                  >
                    <Text style={{ color: palette.accent, fontSize: 12.5, fontWeight: '600', flexShrink: 1 }}>
                      {docItem.title} ({docItem.provider})
                    </Text>
                    <ExternalLink size={13} color={palette.muted} aria-hidden="true" />
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Complete Lesson Action */}
            <Pressable
              accessibilityRole="button"
              onPress={() => completeLesson(activeLesson.id, track.id, activeLesson.expReward)}
              style={{
                alignSelf: isCompact ? 'stretch' : 'flex-start',
                paddingHorizontal: 16,
                paddingVertical: 11,
                borderRadius: 6,
                backgroundColor: isLessonCompleted ? palette.elevated : '#238636',
                borderWidth: 1,
                borderColor: isLessonCompleted ? palette.success : '#2ea043',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <CheckCircle2 size={16} color={isLessonCompleted ? palette.success : '#ffffff'} aria-hidden="true" />
              <Text
                style={{
                  color: isLessonCompleted ? palette.success : '#ffffff',
                  fontSize: 13.5,
                  fontWeight: '700',
                }}
              >
                {isLessonCompleted
                  ? 'Aula Concluída (+120 EXP Garantidos)'
                  : `Concluir Estudo da Aula (+${activeLesson.expReward} EXP)`}
              </Text>
            </Pressable>
          </View>

          {/* Interactive Verification Challenge */}
          <View
            style={{
              padding: isCompact ? 14 : 22,
              borderRadius: 14,
              backgroundColor: palette.surface,
              borderWidth: 1,
              borderColor: isChallengeSolved ? palette.success : palette.border,
              gap: 14,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <ShieldCheck size={18} color={palette.accent} aria-hidden="true" />
                <Text style={{ color: palette.text, fontSize: 16, fontWeight: '700' }}>
                  Desafio Prático de Arquitetura & Segurança
                </Text>
              </View>
              <View
                style={{
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderRadius: 10,
                  backgroundColor: palette.elevated,
                  borderWidth: 1,
                  borderColor: palette.border,
                }}
              >
                <Text style={{ color: palette.success, fontSize: 12, fontWeight: '700' }}>
                  {isChallengeSolved ? '✓ Desafio Aprovado' : `+${activeLesson.challenge.expReward} EXP`}
                </Text>
              </View>
            </View>

            <Text style={{ color: palette.text, fontSize: 14, lineHeight: 21, fontWeight: '600' }}>
              {activeLesson.challenge.prompt}
            </Text>

            <ScrollView
              horizontal
              style={{ borderRadius: 6, backgroundColor: '#0d1117', borderWidth: 1, borderColor: palette.border }}
              contentContainerStyle={{ padding: 10 }}
            >
              <Text
                style={{
                  color: '#8b949e',
                  fontSize: 12,
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
                }}
              >
                {activeLesson.challenge.codeContext}
              </Text>
            </ScrollView>

            <View style={{ gap: 8 }}>
              {activeLesson.challenge.options.map((opt) => {
                const isSelected = selectedOptionId === opt.id;
                const isCorrect = opt.id === activeLesson.challenge.correctOptionId;
                let borderColor = isSelected ? palette.accent : palette.border;
                if (submittedChallenge && isSelected) {
                  borderColor = isCorrect ? palette.success : palette.danger;
                }

                return (
                  <Pressable
                    key={opt.id}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: isSelected }}
                    onPress={() => {
                      setSelectedOptionId(opt.id);
                      setSubmittedChallenge(false);
                    }}
                    style={{
                      padding: 12,
                      borderRadius: 6,
                      backgroundColor: isSelected ? palette.elevated : palette.bg,
                      borderWidth: 1.5,
                      borderColor,
                      gap: 6,
                    }}
                  >
                    <Text style={{ color: palette.text, fontSize: 13.5, fontWeight: isSelected ? '600' : '400' }}>
                      ({opt.id.toUpperCase()}) {opt.text}
                    </Text>
                    {submittedChallenge && isSelected ? (
                      <Text
                        style={{
                          color: isCorrect ? palette.success : palette.danger,
                          fontSize: 12.5,
                          lineHeight: 18,
                        }}
                      >
                        {opt.explanation}
                      </Text>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={handleVerifyChallenge}
              style={{
                alignSelf: isCompact ? 'stretch' : 'flex-start',
                paddingHorizontal: 16,
                paddingVertical: 11,
                borderRadius: 6,
                backgroundColor: palette.accent,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: '#ffffff', fontSize: 13.5, fontWeight: '700' }}>
                Validar Resposta Técnica
              </Text>
            </Pressable>
          </View>

          {/* Previous / Next Lesson Navigation Footer */}
          <View
            style={{
              flexDirection: isCompact ? 'column' : 'row',
              justifyContent: 'space-between',
              gap: 10,
              paddingTop: 4,
              paddingBottom: 16,
            }}
          >
            {prevLesson ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => onSelectLesson(prevLesson.id)}
                style={{
                  flex: 1,
                  padding: 12,
                  borderRadius: 14,
                  backgroundColor: palette.surface,
                  borderWidth: 1,
                  borderColor: palette.border,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <ArrowLeft size={16} color={palette.muted} aria-hidden="true" />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: palette.muted, fontSize: 11 }}>Aula Anterior</Text>
                  <Text numberOfLines={1} style={{ color: palette.text, fontSize: 13, fontWeight: '600' }}>
                    {String(prevLesson.order).padStart(2, '0')}. {prevLesson.title}
                  </Text>
                </View>
              </Pressable>
            ) : (
              <View style={{ flex: 1 }} />
            )}

            {nextLesson ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => onSelectLesson(nextLesson.id)}
                style={{
                  flex: 1,
                  padding: 12,
                  borderRadius: 14,
                  backgroundColor: palette.surface,
                  borderWidth: 1,
                  borderColor: palette.accent,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: 10,
                }}
              >
                <View style={{ flex: 1, alignItems: 'flex-end' }}>
                  <Text style={{ color: palette.accent, fontSize: 11, fontWeight: '600' }}>
                    Próxima Aula
                  </Text>
                  <Text numberOfLines={1} style={{ color: palette.text, fontSize: 13, fontWeight: '600' }}>
                    {String(nextLesson.order).padStart(2, '0')}. {nextLesson.title}
                  </Text>
                </View>
                <ArrowRight size={16} color={palette.accent} aria-hidden="true" />
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
