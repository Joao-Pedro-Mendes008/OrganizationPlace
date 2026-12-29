import React, { useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  Lightbulb,
  ShieldCheck,
  TerminalSquare,
} from 'lucide-react';
import { TRACKS } from '../data/curriculum';
import type { TrackId } from '../types/domain';
import { useThemeAndA11y } from '../context/ThemeAndA11yContext';
import { useStudy } from '../context/StudyContext';
import { CodeBlockCard } from './CodeBlockCard';

interface TrackLessonViewProps {
  trackId: TrackId;
  initialLessonId?: string;
  onSelectLesson: (lessonId: string) => void;
  onBackToDashboard: () => void;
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

  const track = useMemo(() => TRACKS.find((t) => t.id === trackId) || TRACKS[0], [trackId]);
  const activeLesson = useMemo(
    () => track.lessons.find((l) => l.id === initialLessonId) || track.lessons[0],
    [track, initialLessonId]
  );

  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [submittedChallenge, setSubmittedChallenge] = useState(false);

  useEffect(() => {
    setSelectedOptionId(null);
    setSubmittedChallenge(false);
  }, [activeLesson.id]);

  const isLessonCompleted = progress.completedActivities.includes(`lesson:${activeLesson.id}`);
  const isChallengeSolved = progress.completedActivities.includes(activeLesson.challenge.id);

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

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={{
        padding: width < 640 ? 14 : 24,
        maxWidth: 1120,
        width: '100%',
        alignSelf: 'center',
        gap: 18,
      }}
    >
      {/* GitHub Repository-style Breadcrumb & Header */}
      <View
        style={{
          padding: 16,
          borderRadius: 8,
          backgroundColor: palette.surface,
          borderWidth: 1,
          borderColor: palette.border,
          gap: 10,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
          <Pressable accessibilityRole="button" onPress={onBackToDashboard}>
            <Text style={{ color: palette.accent, fontSize: 13, fontWeight: '600' }}>
              organization-place
            </Text>
          </Pressable>
          <ChevronRight size={14} color={palette.muted} aria-hidden="true" />
          <Text style={{ color: palette.text, fontSize: 13, fontWeight: '700' }}>{track.id}</Text>
          <ChevronRight size={14} color={palette.muted} aria-hidden="true" />
          <Text style={{ color: palette.muted, fontSize: 13 }}>{activeLesson.id}.md</Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <View style={{ flex: 1, minWidth: 240 }}>
            <Text accessibilityRole="header" style={{ color: palette.text, fontSize: 20, fontWeight: '700' }}>
              {track.title}
            </Text>
            <Text style={{ color: palette.muted, fontSize: 13, marginTop: 4 }}>
              Foco de Mercado: {track.marketFocus}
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
            <Text style={{ color: track.accentColor, fontSize: 12, fontWeight: '700' }}>
              {track.badgeLabel}
            </Text>
          </View>
        </View>

        {/* Lesson Selector Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingTop: 6 }}>
          {track.lessons.map((lesson) => {
            const active = lesson.id === activeLesson.id;
            const done =
              progress.completedActivities.includes(`lesson:${lesson.id}`) &&
              progress.completedActivities.includes(lesson.challenge.id);
            return (
              <Pressable
                key={lesson.id}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => onSelectLesson(lesson.id)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: 6,
                  backgroundColor: active ? palette.elevated : palette.bg,
                  borderWidth: 1,
                  borderColor: active ? track.accentColor : palette.border,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                {done ? (
                  <CheckCircle2 size={14} color={palette.success} aria-hidden="true" />
                ) : (
                  <BookOpen size={14} color={active ? track.accentColor : palette.muted} aria-hidden="true" />
                )}
                <Text
                  style={{
                    color: active ? palette.text : palette.muted,
                    fontSize: 12.5,
                    fontWeight: active ? '700' : '500',
                  }}
                >
                  0{lesson.order}. {lesson.title}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Active Lesson Document Body */}
      <View
        style={{
          padding: width < 640 ? 16 : 22,
          borderRadius: 8,
          backgroundColor: palette.surface,
          borderWidth: 1,
          borderColor: palette.border,
          gap: 18,
        }}
      >
        <View style={{ borderBottomWidth: 1, borderBottomColor: palette.border, paddingBottom: 14, gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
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
              <Text style={{ color: palette.accent, fontSize: 11.5, fontWeight: '700' }}>
                {activeLesson.category}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Clock size={13} color={palette.muted} aria-hidden="true" />
              <Text style={{ color: palette.muted, fontSize: 12 }}>
                {activeLesson.estimatedMinutes} min de estudo profundo
              </Text>
            </View>
            <Text style={{ color: palette.success, fontSize: 12, fontWeight: '700' }}>
              +{activeLesson.expReward} EXP Aula • +{activeLesson.challenge.expReward} EXP Desafio
            </Text>
          </View>

          <Text style={{ color: palette.text, fontSize: 21, fontWeight: '700', lineHeight: 28 }}>
            {activeLesson.title}
          </Text>
          <Text style={{ color: palette.muted, fontSize: 14, lineHeight: 21 }}>
            {activeLesson.summary}
          </Text>
        </View>

        {/* Deep Dive Theory & Architecture Sections */}
        {activeLesson.deepDiveSections.map((section) => (
          <View key={section.heading} style={{ gap: 10 }}>
            <Text style={{ color: palette.text, fontSize: 16.5, fontWeight: '700' }}>
              {section.heading}
            </Text>
            <Text style={{ color: palette.text, fontSize: 14, lineHeight: 23 }}>
              {section.content}
            </Text>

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
              <Text style={{ color: palette.accent, fontSize: 12, fontWeight: '700', textTransform: 'uppercase' }}>
                Regras Práticas de Engenharia
              </Text>
              {section.keyTakeaways.map((point) => (
                <Text key={point} style={{ color: palette.text, fontSize: 13, lineHeight: 20 }}>
                  • {point}
                </Text>
              ))}
            </View>
          </View>
        ))}

        {/* Production Code Examples */}
        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <TerminalSquare size={18} color={palette.success} aria-hidden="true" />
            <Text style={{ color: palette.text, fontSize: 16.5, fontWeight: '700' }}>
              Implementação Real de Produção & Segurança
            </Text>
          </View>
          {activeLesson.codeExamples.map((ex) => (
            <CodeBlockCard key={ex.id} example={ex} />
          ))}
        </View>

        {/* Pro Tips ("Macetes Seguros do Mercado") */}
        <View
          style={{
            padding: 14,
            borderRadius: 8,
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

        {/* Official Documentation References */}
        <View style={{ gap: 8 }}>
          <Text style={{ color: palette.text, fontSize: 14.5, fontWeight: '700' }}>
            Documentações Oficiais de Referência
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {activeLesson.officialDocs.map((docItem) => (
              <Pressable
                key={docItem.url}
                accessibilityRole="link"
                onPress={() => Linking.openURL(docItem.url)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: 6,
                  backgroundColor: palette.elevated,
                  borderWidth: 1,
                  borderColor: palette.border,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Text style={{ color: palette.accent, fontSize: 12.5, fontWeight: '600' }}>
                  {docItem.title} ({docItem.provider})
                </Text>
                <ExternalLink size={13} color={palette.muted} aria-hidden="true" />
              </Pressable>
            ))}
          </View>
        </View>

        {/* Mark Lesson Completed Action */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, paddingTop: 6 }}>
          <Pressable
            accessibilityRole="button"
            onPress={() => completeLesson(activeLesson.id, track.id, activeLesson.expReward)}
            style={{
              paddingHorizontal: 16,
              paddingVertical: 10,
              borderRadius: 6,
              backgroundColor: isLessonCompleted ? palette.elevated : '#238636',
              borderWidth: 1,
              borderColor: isLessonCompleted ? palette.success : '#2ea043',
              flexDirection: 'row',
              alignItems: 'center',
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
      </View>

      {/* Interactive Market Verification Challenge */}
      <View
        style={{
          padding: width < 640 ? 16 : 22,
          borderRadius: 8,
          backgroundColor: palette.surface,
          borderWidth: 1,
          borderColor: isChallengeSolved ? palette.success : palette.border,
          gap: 14,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={19} color={palette.accent} aria-hidden="true" />
            <Text style={{ color: palette.text, fontSize: 16.5, fontWeight: '700' }}>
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

        <View style={{ padding: 10, borderRadius: 6, backgroundColor: '#0d1117', borderWidth: 1, borderColor: palette.border }}>
          <Text
            style={{
              color: '#8b949e',
              fontSize: 12.5,
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
            }}
          >
            {activeLesson.challenge.codeContext}
          </Text>
        </View>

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
            alignSelf: 'flex-start',
            paddingHorizontal: 16,
            paddingVertical: 10,
            borderRadius: 6,
            backgroundColor: palette.accent,
          }}
        >
          <Text style={{ color: '#ffffff', fontSize: 13.5, fontWeight: '700' }}>
            Validar Resposta Técnica
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
