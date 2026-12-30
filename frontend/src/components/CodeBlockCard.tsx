import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Check, Copy, TerminalSquare } from 'lucide-react';
import type { CodeExample } from '../types/domain';
import { useThemeAndA11y } from '../context/ThemeAndA11yContext';

export const CodeBlockCard = React.memo(function CodeBlockCard({ example }: { example: CodeExample }) {
  const { palette } = useThemeAndA11y();
  const [expanded, setExpanded] = useState(!example.hideSolution);
  const [explaining, setExplaining] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(example.code);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch {}
  };

  if (!expanded) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: false }}
        onPress={() => setExpanded(true)}
        style={{ gap: 8, padding: 14, borderRadius: 8, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.bg }}
      >
        <Text style={{ fontWeight: '600', color: palette.text }}>{example.title}</Text>
        <Text style={{ lineHeight: 21, color: palette.muted }}>{example.description}</Text>
        <Text style={{ color: palette.accent, fontWeight: '600' }}>Ver implementação</Text>
      </Pressable>
    );
  }

  return (
    <View
      style={{
        width: '100%',
        minWidth: 0,
        borderWidth: 1,
        borderColor: palette.border,
        borderRadius: 8,
        overflow: 'hidden',
        backgroundColor: palette.surface,
        marginVertical: 8,
      }}
    >
      {/* File header */}
      <View
        style={{
          paddingHorizontal: 14,
          paddingVertical: 10,
          backgroundColor: palette.elevated,
          borderBottomWidth: 1,
          borderBottomColor: palette.border,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View
              style={{
                paddingHorizontal: 6,
                paddingVertical: 1,
                borderRadius: 4,
                backgroundColor: palette.bg,
                borderWidth: 1,
                borderColor: palette.border,
              }}
            >
              <Text style={{ color: palette.accent, fontSize: 11, fontWeight: '600', textTransform: 'uppercase' }}>
                {example.language}
              </Text>
            </View>
            <Text style={{ color: palette.text, fontSize: 13.5, fontWeight: '600', flex: 1 }}>
              {example.title}
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Copiar código: ${example.title}`}
          onPress={handleCopy}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 5,
            paddingHorizontal: 10,
            paddingVertical: 6,
            borderRadius: 6,
            borderWidth: 1,
            borderColor: palette.border,
            backgroundColor: palette.surface,
            minHeight: 32,
          }}
        >
          {copied ? (
            <>
              <Check size={14} color={palette.success} aria-hidden="true" />
              <Text style={{ color: palette.success, fontSize: 12, fontWeight: '600' }}>Copiado</Text>
            </>
          ) : (
            <>
              <Copy size={14} color={palette.muted} aria-hidden="true" />
              <Text style={{ color: palette.text, fontSize: 12, fontWeight: '500' }}>Copiar</Text>
            </>
          )}
        </Pressable>
      </View>

      <Text style={{ color: palette.text, fontSize: 14, lineHeight: 22, padding: 14 }}>{example.description}</Text>
      {example.hideSolution && (
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: true }}
          onPress={() => { setExplaining(false); setExpanded(false); }} style={{ padding: 12 }}>
          <Text style={{ color: palette.accent, fontWeight: '600' }}>Ocultar implementação</Text>
        </Pressable>
      )}

      <ScrollView
        horizontal
        style={{ backgroundColor: '#0d1117' }}
        contentContainerStyle={{ padding: 14, minWidth: '100%' }}
      >
        <Text
          selectable
          style={{
            color: '#e6edf3',
            fontSize: 12.8,
            lineHeight: 20,
          }}
        >
          {example.code}
        </Text>
      </ScrollView>

      {example.explanationSteps && (
        <View style={{ paddingHorizontal: 14 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: explaining }}
            accessibilityLabel={`${explaining ? 'Ocultar explicação' : 'Explicar código'} de ${example.title}`}
            onPress={() => setExplaining(open => !open)}
            style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}
          >
            <Text style={{ color: palette.accent, fontWeight: '600', textDecorationLine: 'underline' }}>
              {explaining ? 'Ocultar explicação' : 'Explicar código passo a passo'}
            </Text>
          </Pressable>
          {explaining && (
            <View style={{ gap: 10, paddingBottom: 16 }}>
              {example.explanationSteps.map((step, index) => (
                <View key={step} style={{ flexDirection: 'row', gap: 8 }}>
                  <Text style={{ color: palette.accent, fontWeight: '600', lineHeight: 22 }}>{index + 1}.</Text>
                  <Text selectable style={{ color: palette.text, flex: 1, lineHeight: 22 }}>{step}</Text>
                </View>
              ))}
              {example.usage && (
                <View style={{ gap: 6, borderTopWidth: 1, borderColor: palette.border, paddingTop: 12 }}>
                  <Text style={{ color: palette.text, fontWeight: '600' }}>Quando usar no dia a dia</Text>
                  <Text selectable style={{ color: palette.text, lineHeight: 22 }}>{example.usage}</Text>
                </View>
              )}
            </View>
          )}
        </View>
      )}
      {example.expectedOutput !== undefined && (
        <View style={{ padding: 14, gap: 8, backgroundColor: palette.bg, borderTopWidth: 1, borderColor: palette.border }}>
          <View style={{ flexDirection: 'row', gap: 7, alignItems: 'center' }}>
            <TerminalSquare size={15} color={palette.success} aria-hidden="true" />
            <Text style={{ color: palette.success, fontWeight: '600', fontSize: 13 }}>Saída esperada</Text>
          </View>
          <Text selectable style={{ color: palette.text, fontSize: 14, lineHeight: 21 }}>
            {example.expectedOutput}
          </Text>
        </View>
      )}
      {example.securityTip && (
        <View style={{ padding: 14, borderTopWidth: 1, borderColor: palette.border }}>
          <Text style={{ color: palette.muted, fontSize: 13.5, lineHeight: 21 }}>{example.securityTip}</Text>
        </View>
      )}
    </View>
  );
});
