import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Check, Copy, ShieldAlert, TerminalSquare } from 'lucide-react';
import type { CodeExample } from '../types/domain';
import { useThemeAndA11y } from '../context/ThemeAndA11yContext';

export const CodeBlockCard = React.memo(function CodeBlockCard({ example }: { example: CodeExample }) {
  const { palette } = useThemeAndA11y();
  const [expanded, setExpanded] = useState(!example.hideSolution);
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
        <Text style={{ fontWeight: '700', color: palette.text }}>{example.title}</Text>
        <Text style={{ lineHeight: 21, color: palette.muted }}>{example.description}</Text>
        <Text style={{ color: palette.accent, fontWeight: '700' }}>Ver implementação</Text>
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
      {/* GitHub file-header style bar */}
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
        <View style={{ flex: 1 }}>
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
              <Text style={{ color: palette.accent, fontSize: 11, fontWeight: '700', textTransform: 'uppercase' }}>
                {example.language}
              </Text>
            </View>
            <Text style={{ color: palette.text, fontSize: 13.5, fontWeight: '600', flex: 1 }}>
              {example.title}
            </Text>
          </View>
          <Text style={{ color: palette.muted, fontSize: 12, marginTop: 3 }}>{example.description}</Text>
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

      {example.hideSolution && (
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: true }}
          onPress={() => setExpanded(false)} style={{ padding: 12 }}>
          <Text style={{ color: palette.accent, fontWeight: '700' }}>Ocultar implementação</Text>
        </Pressable>
      )}

      {/* Monospace Dark Code Canvas (component-specific dark surface per Modern Web Guidance) */}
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
            fontFamily:
              'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
          }}
        >
          {example.code}
        </Text>
      </ScrollView>

      {/* Production Security Callout */}
      <View
        style={{
          paddingHorizontal: 14,
          paddingVertical: 10,
          backgroundColor: palette.bg,
          borderTopWidth: 1,
          borderTopColor: palette.border,
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: 8,
        }}
      >
        {example.expectedOutput !== undefined ? (
          <TerminalSquare size={16} color={palette.success} aria-hidden="true" />
        ) : (
          <ShieldAlert size={16} color={palette.warning} style={{ marginTop: 2 }} aria-hidden="true" />
        )}
        <Text style={{ color: palette.text, fontSize: 12.5, lineHeight: 18, flex: 1 }}>
          {example.expectedOutput !== undefined && 'Saída esperada: ' + example.expectedOutput}
          {example.expectedOutput !== undefined && example.securityTip && '\n\n'}
          {example.securityTip}
        </Text>
      </View>
    </View>
  );
});
