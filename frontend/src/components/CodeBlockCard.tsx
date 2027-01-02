import React, { useState } from 'react';
import { useWindowDimensions, Pressable, Text, View } from 'react-native';
import { Check, Copy, TerminalSquare } from 'lucide-react';
import type { CodeExample } from '../types/domain';
import { useThemeAndA11y } from '../context/ThemeAndA11yContext';

function GuidedReading({ code, guide }: { code: string; guide: NonNullable<CodeExample['lineGuide']> }) {
  const { palette, fontScale, comfortableSpacing } = useThemeAndA11y();
  const lines = code.split('\n');
  return (
    <View style={{ gap: 18, minWidth: 0 }}>
      {guide.map(([first, explanation], index) => {
        const next = guide[index + 1]?.[0] ?? lines.length + 1;
        const passage = lines.slice(first - 1, next - 1);
        // Keep relative indentation but reclaim the outer block's padding on small screens.
        const indent = Math.min(...passage.filter(line => line.trim()).map(line => line.search(/\S/)));
        const snippet = passage.map(line => line.slice(indent)).join('\n').trimEnd();
        const last = first + snippet.split('\n').length - 1;
        return (
          <View key={first} style={{ gap: 8, minWidth: 0 }}>
            <Text style={{ color: palette.accent, fontSize: 13, fontWeight: '600' }}>
              {first === last ? 'Linha ' + first : 'Linhas ' + first + ' a ' + last}
            </Text>
            <Text selectable style={{ backgroundColor: palette.inset, color: palette.text, padding: 12,
              fontFamily: 'monospace', borderRadius: 6, fontSize: 13 * fontScale, lineHeight: 21 * fontScale }}>
              {snippet}
            </Text>
            <Text selectable style={{ color: palette.text, fontSize: 15 * fontScale,
              lineHeight: (comfortableSpacing ? 30 : 24) * fontScale }}>
              {explanation}
            </Text>
          </View>
        );
      })}
      <Text style={{ color: palette.text, fontSize: 15, fontWeight: '600' }}>Resumo da execução</Text>
    </View>
  );
}

export const CodeBlockCard = React.memo(function CodeBlockCard({ example }: { example: CodeExample }) {
  const { palette, fontScale } = useThemeAndA11y();
  const compact = useWindowDimensions().width < 480;
  const [expanded, setExpanded] = useState(!example.hideSolution);
  const [explaining, setExplaining] = useState(false);
  const [wrap, setWrap] = useState(compact);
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
          <View style={{ flexDirection: compact ? 'column' : 'row', alignItems: compact ? 'flex-start' : 'center', gap: 8 }}>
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
            <Text style={{ color: palette.text, fontSize: 13.5, fontWeight: '600', flex: compact ? undefined : 1, maxWidth: '100%' }}>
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
            minHeight: compact ? 44 : 36,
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

      <div className="source-panel">
        <label>
          <input type="checkbox" checked={wrap} onChange={event => setWrap(event.target.checked)} />
          Ajustar linhas à tela
        </label>
        <pre tabIndex={0} aria-label={example.title} className={wrap ? 'source-wrap' : undefined}>
          {example.code.split('\n').map((line, index) => (
            <span key={index} data-line={example.lineGuide ? index + 1 : undefined}>{line}{'\n'}</span>
          ))}
        </pre>
      </div>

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
              {example.lineGuide && <GuidedReading code={example.code} guide={example.lineGuide} />}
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
          <Text selectable style={{ color: palette.text, fontFamily: 'monospace', fontSize: 14 * fontScale, lineHeight: 21 * fontScale }}>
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
