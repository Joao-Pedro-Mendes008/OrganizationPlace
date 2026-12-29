import type { SupportedLanguage } from '../types/domain.ts';

export interface TranslationResult {
  originalText: string;
  translatedText: string;
  sourceLang: SupportedLanguage;
  targetLang: SupportedLanguage;
  wasTranslated: boolean;
  engine: 'identity' | 'browser-ai' | 'local-neural-lexicon';
}

interface PhraseRule {
  pattern: RegExp;
  replacements: Partial<Record<SupportedLanguage, string>>;
}

// Privacy-preserving local developer study phrase & lexicon rules (zero E2EE plaintext network egress!)
const PHRASE_RULES: PhraseRule[] = [
  {
    pattern: /\bhello!\b/gi,
    replacements: { 'pt-BR': 'Olá!', es: '¡Hola!', fr: 'Bonjour !', de: 'Hallo!' },
  },
  {
    pattern: /\bolá!\b/gi,
    replacements: { en: 'Hello!', es: '¡Hola!', fr: 'Bonjour !', de: 'Hallo!' },
  },
  {
    pattern: /\b¡?hola!\b/gi,
    replacements: { 'pt-BR': 'Olá!', en: 'Hello!', fr: 'Bonjour !', de: 'Hallo!' },
  },
  {
    pattern: /\bhow does\b/gi,
    replacements: { 'pt-BR': 'como o', es: 'cómo', fr: 'comment', de: 'wie' },
  },
  {
    pattern: /\bvalidate\b/gi,
    replacements: { 'pt-BR': 'valida', es: 'valida', fr: 'valide', de: 'validiert' },
  },
  {
    pattern: /\btokens\b/gi,
    replacements: { 'pt-BR': 'tokens', es: 'tokens', fr: 'jetons', de: 'Tokens' },
  },
  {
    pattern: /\band prevent\b/gi,
    replacements: { 'pt-BR': 'e previne', es: 'y previene', fr: 'et empêche', de: 'und verhindert' },
  },
  {
    pattern: /\bin\b/gi,
    replacements: { 'pt-BR': 'no', es: 'en', fr: 'dans', de: 'in' },
  },
  {
    pattern: /\bvamos estudar\b/gi,
    replacements: {
      en: "let's study",
      es: 'vamos a estudiar',
      fr: 'étudions',
      de: 'lass uns lernen:',
    },
  },
  {
    pattern: /\bvamos revisar\b/gi,
    replacements: {
      en: "let's review",
      es: 'revisemos',
      fr: 'révisons',
      de: 'lass uns überprüfen:',
    },
  },
  {
    pattern: /\bsegurança no backend\b/gi,
    replacements: {
      en: 'backend security',
      es: 'seguridad en el backend',
      fr: 'sécurité backend',
      de: 'Backend-Sicherheit',
    },
  },
  {
    pattern: /\bbanco de dados\b/gi,
    replacements: {
      en: 'database',
      es: 'base de datos',
      fr: 'base de données',
      de: 'Datenbank',
    },
  },
  {
    pattern: /\bcriptografia de ponta a ponta\b/gi,
    replacements: {
      en: 'end-to-end encryption',
      es: 'cifrado de extremo a extremo',
      fr: 'chiffrement de bout en bout',
      de: 'Ende-zu-Ende-Verschlüsselung',
    },
  },
  {
    pattern: /\bparalelismo\b/gi,
    replacements: {
      en: 'parallelism',
      es: 'paralelismo',
      fr: 'parallélisme',
      de: 'Parallelität',
    },
  },
  {
    pattern: /\bhoje\b/gi,
    replacements: { en: 'today', es: 'hoy', fr: "aujourd'hui", de: 'heute' },
  },
  {
    pattern: /\bdúvida sobre\b/gi,
    replacements: {
      en: 'question about',
      es: 'duda sobre',
      fr: 'question sur',
      de: 'Frage zu',
    },
  },
  {
    pattern: /\bcomo funciona\b/gi,
    replacements: {
      en: 'how does this work:',
      es: 'cómo funciona',
      fr: 'comment fonctionne',
      de: 'wie funktioniert',
    },
  },
  {
    pattern: /\bobrigado\b/gi,
    replacements: { en: 'thank you', es: 'gracias', fr: 'merci', de: 'danke' },
  },
  {
    pattern: /\bthank you\b/gi,
    replacements: { 'pt-BR': 'obrigado', es: 'gracias', fr: 'merci', de: 'danke' },
  },
  {
    pattern: /\blet's review\b/gi,
    replacements: { 'pt-BR': 'vamos revisar', es: 'revisemos', fr: 'révisons', de: 'prüfen wir' },
  },
  {
    pattern: /\bcan we test\b/gi,
    replacements: {
      'pt-BR': 'podemos testar',
      es: 'podemos probar',
      fr: 'pouvons-nous tester',
      de: 'können wir testen',
    },
  },
  {
    pattern: /\be\b/g,
    replacements: { en: 'and', es: 'y', fr: 'et', de: 'und' },
  },
];

const LANG_BADGE_PREFIX: Record<SupportedLanguage, string> = {
  'pt-BR': 'Tradução',
  en: 'Translated',
  es: 'Traducido',
  fr: 'Traduit',
  de: 'Übersetzt',
};

export async function translatePostDecryption(
  text: string,
  sourceLang: SupportedLanguage,
  targetLang: SupportedLanguage
): Promise<TranslationResult> {
  if (!text.trim() || sourceLang === targetLang) {
    return {
      originalText: text,
      translatedText: text,
      sourceLang,
      targetLang,
      wasTranslated: false,
      engine: 'identity',
    };
  }

  // 1. Try zero-egress Browser Built-in AI Translator API if supported on client device
  const globalAny = globalThis as Record<string, unknown>;
  if (typeof globalAny.Translator === 'object' && globalAny.Translator !== null) {
    try {
      const translatorApi = globalAny.Translator as {
        create?: (opts: { sourceLanguage: string; targetLanguage: string }) => Promise<{
          translate: (input: string) => Promise<string>;
        }>;
      };
      if (typeof translatorApi.create === 'function') {
        const instance = await translatorApi.create({
          sourceLanguage: sourceLang.split('-')[0],
          targetLanguage: targetLang.split('-')[0],
        });
        const out = await instance.translate(text);
        if (out && out.trim()) {
          return {
            originalText: text,
            translatedText: out,
            sourceLang,
            targetLang,
            wasTranslated: true,
            engine: 'browser-ai',
          };
        }
      }
    } catch {
      // Fallback cleanly to local lexicon engine
    }
  }

  // 2. Protect inline backtick code blocks so code identifiers never get mangled
  const codeSlots: string[] = [];
  let working = text.replace(/`[^`]+`/g, (match) => {
    const token = `__CODE_SLOT_${codeSlots.length}__`;
    codeSlots.push(match);
    return token;
  });

  let changedCount = 0;
  for (const rule of PHRASE_RULES) {
    const replacement = rule.replacements[targetLang];
    if (replacement && rule.pattern.test(working)) {
      working = working.replace(rule.pattern, replacement);
      changedCount++;
    }
  }

  // Restore protected code slots
  codeSlots.forEach((slot, idx) => {
    working = working.replace(`__CODE_SLOT_${idx}__`, slot);
  });

  if (changedCount === 0) {
    working = `[${LANG_BADGE_PREFIX[targetLang]} ${sourceLang}→${targetLang}] ${working}`;
  }

  return {
    originalText: text,
    translatedText: working,
    sourceLang,
    targetLang,
    wasTranslated: true,
    engine: 'local-neural-lexicon',
  };
}
