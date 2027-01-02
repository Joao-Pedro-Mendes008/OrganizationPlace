import { AccessibleDialog } from './AccessibleDialog';
import { LessonDiagram } from './LessonDiagram';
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
  ExternalLink,
  Layers,
  Lightbulb,
  ShieldCheck,
  TerminalSquare,
} from 'lucide-react';
import { TRACKS } from '../data/studyCatalog';
import type { ModuleLevel, TrackId } from '../types/domain';
import { useThemeAndA11y } from '../context/ThemeAndA11yContext';
import { useStudy } from '../context/StudyContext';
import { CodeBlockCard } from './CodeBlockCard';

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
  const { palette, fontScale, comfortableSpacing } = useThemeAndA11y();
  const bodyStyle = { color: palette.text, fontSize: 15 * fontScale, lineHeight: (comfortableSpacing ? 30 : 25) * fontScale };
  const { progress, completeLesson, completeChallenge } = useStudy();
  const { width, height } = useWindowDimensions();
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

  const primer = activeLesson.primer;
  const { diagram } = activeLesson;
  const illustration = diagram && <LessonDiagram key={activeLesson.id} diagram={diagram} />;
  const anchor = diagram?.after;
  const afterSection = anchor && anchor !== 'solution' && 'sectionHeading' in anchor ? anchor.sectionHeading : null;
  const afterExample = anchor && anchor !== 'solution' && 'exampleId' in anchor ? anchor.exampleId : null;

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
  useEffect(() => {
    if (isDesktopSplit) setMobileSyllabusOpen(false);
  }, [isDesktopSplit]);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const scrollRef = React.useRef<ScrollView>(null);
  const [showReview, setShowReview] = useState(false);
  useEffect(() => {
    if (!isDesktopSplit && !mobileSyllabusOpen) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById('current-syllabus-lesson')?.scrollIntoView({ block: 'nearest' });
    });
    return () => cancelAnimationFrame(frame);
  }, [activeLesson.id, isDesktopSplit, mobileSyllabusOpen]);

  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [submittedChallenge, setSubmittedChallenge] = useState(false);

  useEffect(() => {
    setOpenModuleIds((prev) => ({ ...prev, [activeModule.id]: true }));
  }, [activeModule.id]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    setShowHint(false);
    setShowReview(false);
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
              borderRadius: 9,
              backgroundColor: palette.surface,
              borderWidth: 1,
              borderColor: palette.border,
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
                    <Text style={{ color: levelColor, fontSize: 10.5, fontWeight: '600' }}>
                      {mod.level}
                    </Text>
                  </View>
                  <Text style={{ color: palette.muted, fontSize: 11, fontWeight: '600' }}>
                    {modDoneCount}/{mod.lessons.length} aulas
                  </Text>
                </View>
                <Text style={{ color: palette.text, fontSize: 13, fontWeight: '600', lineHeight: 18 }}>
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
                      nativeID={isActive ? 'current-syllabus-lesson' : undefined}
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
                        backgroundColor: isActive ? palette.inset : 'transparent',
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
    <View style={{ flex: 1, minHeight: 0, backgroundColor: palette.bg,
      paddingHorizontal: isCompact ? 12 : 20, paddingTop: isCompact ? 4 : 12, gap: isCompact ? 4 : 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Voltar a Meus estudos" onPress={onBackToDashboard}
          style={{ minHeight: isDesktopSplit ? 32 : 44, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {isCompact && <ArrowLeft size={18} color={palette.accent} />}
          <Text style={{ color: palette.accent, fontSize: 14 }}>{isCompact ? track.shortName : 'Meus estudos'}</Text>
        </Pressable>
        {!isCompact && <>
          <ChevronRight size={14} color={palette.muted} />
          <Text style={{ color: palette.text, fontSize: 14, fontWeight: '600' }}>{track.shortName}</Text>
        </>}
        <View style={{ flex: 1 }} />
        {isDesktopSplit ? (
          <Text style={{ color: palette.muted, fontSize: 13 }}>
            {trackCompletedLessons}/{track.lessons.length} aulas · {track.modules.length} módulos
          </Text>
        ) : (
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: mobileSyllabusOpen }}
            onPress={() => setMobileSyllabusOpen(true)}
            style={{ paddingHorizontal: 10, minHeight: 44, borderRadius: 6, backgroundColor: palette.elevated,
              flexDirection: 'row', alignItems: 'center', gap: 7 }}>
            <Layers size={16} color={palette.accent} aria-hidden="true" />
            <Text style={{ color: palette.text, fontSize: 13, fontWeight: '600' }}>
              {width < 400 ? 'Módulos' : 'Módulos e aulas'} ({trackCompletedLessons}/{track.lessons.length})
            </Text>
            <ChevronDown size={16} color={palette.muted} />
          </Pressable>
        )}
      </View>
      {!isDesktopSplit && (
        <AccessibleDialog visible={mobileSyllabusOpen} ariaLabel="Módulos e aulas" onClose={() => setMobileSyllabusOpen(false)}>
          <View style={{ padding: 12, gap: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text accessibilityRole="header" style={{ color: palette.text, fontWeight: '600' }}>{track.shortName} · Módulos</Text>
              <Pressable accessibilityRole="button" onPress={() => setMobileSyllabusOpen(false)}
                style={{ minHeight: 44, paddingHorizontal: 10, justifyContent: 'center' }}>
                <Text style={{ color: palette.accent }}>Fechar</Text>
              </Pressable>
            </View>
            <ScrollView nativeID="module-menu" style={{ maxHeight: height * .64 }}>
              {renderModuleSyllabus()}
            </ScrollView>
          </View>
        </AccessibleDialog>
      )}

      {/* Responsive Split Layout: Sticky Module Syllabus (Desktop) + Main Lesson Reader */}
      <View
        style={{
          flexDirection: isDesktopSplit ? 'row' : 'column',
          flex: 1, minHeight: 0,
          gap: 18,
          width: '100%',
        }}
      >
        {isDesktopSplit ? (
          <View style={{ width: 275, flexShrink: 0, gap: 10 }}>
            <Text
              style={{
                color: palette.muted,
                fontSize: 11.5,
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: 0.5,
                paddingHorizontal: 4,
              }}
            >
              Conteúdo da trilha
            </Text>
            <ScrollView nativeID="module-menu" style={{ flex: 1, minHeight: 0 }} contentContainerStyle={{ paddingBottom: 18 }}>
              {renderModuleSyllabus()}
            </ScrollView>
          </View>
        ) : null}

        {/* Lesson Content Column */}
        <ScrollView ref={scrollRef} nativeID="lesson-reader" style={{ flex: 1, minWidth: 0, minHeight: 0 }}
          contentContainerStyle={{ gap: 16, paddingBottom: 20 }}>
          {/* Active Lesson Document */}
          <View
            style={{
              paddingHorizontal: isCompact ? 0 : 16,
              paddingVertical: 8,
              gap: isCompact ? 19 : 24,
            }}
          >
            <View style={{ borderBottomWidth: 1, borderBottomColor: palette.border, paddingBottom: 14, gap: 8 }}>
              <Text style={{ color: palette.muted, fontSize: 13 }}>
                Módulo {activeModule.order} · Aula {activeLesson.order} · {activeLesson.estimatedMinutes} min
              </Text>
              <Text accessibilityRole="header" style={{ color: palette.text, fontSize: isCompact ? 23 : 30, letterSpacing: -0.7, fontWeight: '600', lineHeight: isCompact ? 30 : 38 }}>
                {activeLesson.title}
              </Text>
              {activeLesson.introduction && (
                <View style={{ gap: 10, paddingVertical: 6 }}>
                  <Text style={{ ...bodyStyle, fontWeight: '600' }}>{activeLesson.introduction.question}</Text>
                  <Text selectable style={bodyStyle}>{activeLesson.introduction.definition}</Text>
                  <Text selectable style={bodyStyle}>{activeLesson.introduction.example}</Text>
                </View>
              )}
              <Text style={{ color: palette.muted, fontSize: 13.5, lineHeight: 20 }}>
                {activeLesson.introduction ? 'Objetivo da aula · ' : ''}{activeLesson.summary}
              </Text>
            </View>

            {primer && (
              <View style={{ padding: 14, borderRadius: 8, backgroundColor: palette.surface, gap: 6 }}>
                <Text style={{ color: palette.success, fontSize: 14, fontWeight: '600' }}>
                  {track.id === 'java-backend' ? 'Uma comparação' : 'Antes de começar'}
                </Text>
                <Text selectable style={bodyStyle}>{primer.analogy}</Text>
                <details key={activeLesson.id} className="lesson-terms" style={{ color: palette.text }}>
                  <summary style={{ color: palette.accent }}>Glossário e erro comum</summary>
                  <dl>
                    {primer.glossary.map(g => (
                      <div key={g.term}><dt>{g.term}</dt><dd>{g.meaning}</dd></div>
                    ))}
                  </dl>
                  <strong style={{ color: palette.warning }}>Erro comum</strong>
                  <p>{primer.commonMistake}</p>
                </details>
              </View>
            )}

            {/* Deep Dive Sections */}
            {activeLesson.deepDiveSections.map((section) => (
              <View key={section.heading} style={{ gap: 10 }}>
                <Text style={{ color: palette.text, fontSize: 16, fontWeight: '600' }}>
                  {section.heading}
                </Text>
                {section.content.split('\n\n').map(paragraph => (
                  <Text key={paragraph} selectable style={bodyStyle}>{paragraph}</Text>
                ))}

                {section.keyTakeaways.length > 0 && (
                  <View
                    style={{
                      padding: 12,
                      borderRadius: 6,
                      backgroundColor: palette.inset,
                      gap: 6,
                    }}
                  >
                    <Text style={{ color: palette.accent, fontSize: 11.5, fontWeight: '600', textTransform: 'uppercase' }}>
                      Na prática
                    </Text>
                    {section.keyTakeaways.map((point) => (
                      <Text key={point} style={{ color: palette.text, fontSize: 13, lineHeight: 20 }}>
                        • {point}
                      </Text>
                    ))}
                  </View>
                )}
                {afterSection === section.heading && illustration}
              </View>
            ))}

            {activeLesson.review && (
              <View style={{ backgroundColor: palette.inset, borderRadius: 8, padding: 16, gap: 10 }}>
                <Text style={{ color: palette.accent, fontSize: 13, fontWeight: '600' }}>Teste seu entendimento</Text>
                <Text selectable style={bodyStyle}>{activeLesson.review.question}</Text>
                <Pressable accessibilityRole="button" accessibilityState={{ expanded: showReview }}
                  onPress={() => setShowReview(value => !value)} style={{ alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' }}>
                  <Text style={{ color: palette.accent, textDecorationLine: 'underline', fontWeight: '600' }}>
                    {showReview ? 'Ocultar resposta' : 'Ver resposta comentada'}
                  </Text>
                </Pressable>
                {showReview && <Text selectable style={bodyStyle}>{activeLesson.review.answer}</Text>}
              </View>
            )}

            {/* Production Code Examples */}
            <View style={{ gap: 8, minWidth: 0 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <TerminalSquare size={17} color={palette.success} aria-hidden="true" />
                <Text style={{ color: palette.text, fontSize: 16, fontWeight: '600' }}>
                  {activeLesson.practice ? 'Prática guiada' : 'Código de referência'}
                </Text>
              </View>
              {activeLesson.codeExamples.map((ex) => (
                <React.Fragment key={ex.id}>
                  <CodeBlockCard example={ex} />
                  {afterExample === ex.id && illustration}
                </React.Fragment>
              ))}
            </View>

            {activeLesson.httpWalkthrough && <HttpWalkthrough key={activeLesson.id} topic={activeLesson.httpWalkthrough} />}

            {activeLesson.practice && (
              <View style={{ padding: 16, backgroundColor: palette.bg, borderRadius: 10, gap: 12 }}>
                <Text style={{ color: palette.text, fontWeight: '600', fontSize: 16 }}>Agora é sua vez</Text>
                <Text style={{ color: palette.text, lineHeight: 22 }}>{activeLesson.practice.prompt}</Text>
                {activeLesson.practice.hint && (
                  <View>
                    <Pressable accessibilityRole="button" accessibilityState={{ expanded: showHint }}
                      onPress={() => setShowHint(open => !open)}
                      style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}>
                      <Text style={{ color: palette.accent, fontWeight: '600' }}>
                        {showHint ? 'Ocultar dica' : 'Quero uma dica'}
                      </Text>
                    </Pressable>
                    {showHint && <Text style={bodyStyle}>{activeLesson.practice.hint}</Text>}
                  </View>
                )}
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded: showSolution }}
                  onPress={() => setShowSolution(open => !open)}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 }}
                >
                  <Lightbulb size={16} color={palette.warning} aria-hidden="true" />
                  <Text style={{ color: palette.accent, fontWeight: '600' }}>
                    {showSolution ? 'Ocultar solução' : 'Conferir solução'}
                  </Text>
                </Pressable>
                {showSolution && (
                  <>
                    <Text style={{ color: palette.text, lineHeight: 22 }}>{activeLesson.practice.solution}</Text>
                    {anchor === 'solution' && illustration}
                  </>
                )}
              </View>
            )}
            {activeLesson.proTips.length > 0 && (
              <View
                style={{
                  padding: 14,
                  borderRadius: 9,
                  backgroundColor: palette.bg,
                  borderWidth: 1,
                  borderColor: palette.border,
                  gap: 8,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Lightbulb size={16} color={palette.warning} aria-hidden="true" />
                  <Text style={{ color: palette.text, fontSize: 14, fontWeight: '600' }}>
                    Dicas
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
              <Text style={{ color: palette.text, fontSize: 14, fontWeight: '600' }}>
                Referências
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {activeLesson.officialDocs.map((docItem) => (
                  <Pressable
                    key={docItem.url}
                    accessibilityRole="link"
                    onPress={() => Linking.openURL(docItem.url)}
                    style={{
                      minHeight: 44, paddingHorizontal: 11,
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
                backgroundColor: isLessonCompleted ? palette.elevated : '#23634e',
                borderWidth: 1,
                borderColor: isLessonCompleted ? palette.success : '#23634e',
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
                  fontWeight: '600',
                }}
              >
                {isLessonCompleted
                  ? 'Aula concluída'
                  : `Concluir aula (+${activeLesson.expReward} EXP)`}
              </Text>
            </Pressable>
          </View>

          {/* Interactive Verification Challenge */}
          <View
            style={{
              padding: isCompact ? 14 : 22,
              borderRadius: 9,
              backgroundColor: palette.surface,
              borderWidth: 1,
              borderColor: isChallengeSolved ? palette.success : palette.border,
              gap: 14,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <ShieldCheck size={18} color={palette.accent} aria-hidden="true" />
                <Text style={{ color: palette.text, fontSize: 16, fontWeight: '600' }}>
                  Desafio da aula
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
                <Text style={{ color: palette.success, fontSize: 12, fontWeight: '600' }}>
                  {isChallengeSolved ? '✓ Desafio concluído' : `+${activeLesson.challenge.expReward} EXP`}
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
                  color: '#c6cdd4', fontFamily: 'monospace',
                  fontSize: 13 * fontScale,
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
                backgroundColor: '#23634e',
                alignItems: 'center',
              }}
            >
              <Text style={{ color: '#ffffff', fontSize: 13.5, fontWeight: '600' }}>
                Verificar resposta
              </Text>
            </Pressable>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
            borderTopWidth: 1, borderColor: palette.border, paddingTop: 14, gap: 6 }}>
            {[prevLesson, nextLesson].map((lesson, index) => {
              const forward = index === 1;
              const label = forward ? 'Próxima aula' : 'Aula anterior';
              const color = forward ? palette.bg : palette.text;
              if (!lesson) return <View key={label} />;
              return (
                <Pressable key={label} accessibilityRole="button" accessibilityLabel={label + ' · ' + lesson.title}
                  onPress={() => onSelectLesson(lesson.id)}
                  style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
                    minHeight: 44, paddingHorizontal: isCompact ? 8 : 16, gap: 6, borderRadius: 7,
                    backgroundColor: forward ? palette.accent : palette.surface,
                    borderWidth: 1, borderColor: forward ? palette.accent : palette.border }}>
                  {!forward && <ArrowLeft size={15} color={color} />}
                  <Text style={{ color, fontSize: isCompact ? 12 : 13, fontWeight: '600' }}>{label}</Text>
                  {forward && <ArrowRight size={15} color={color} />}
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
