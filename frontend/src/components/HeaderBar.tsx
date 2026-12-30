import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Pressable, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { Search, Settings, ShieldCheck, KeyRound, GitCommit } from 'lucide-react';
import { useThemeAndA11y } from '../context/ThemeAndA11yContext';
import { useAuth } from '../context/AuthContext';
import { useStudy } from '../context/StudyContext';
import { computeLevelInfo } from '../utils/gamification';
import { SHOP_CATALOG } from '../data/shopCatalog';
import { searchCurriculum, type SearchHit } from '../data/curriculum';
import type { TrackId } from '../types/domain';

interface HeaderBarProps {
  onSelectSearchResult: (trackId: TrackId, lessonId: string) => void;
  onOpenProfileOrAuth: () => void;
  onOpenSettings: () => void;
}

/**
 * STRICT SPECIFICATION COMPLIANCE:
 * "no header só tera informações do perfil, caixa de pesquisa e um ícone de configurações."
 * Contains ONLY:
 *  1) Informações do Perfil (Avatar c/ moldura customizável, Nome/Título, Nível e EXP)
 *  2) Caixa de Pesquisa (Busca global de aulas, segurança, ETL, WebSockets, MySQL, etc.)
 *  3) Ícone de Configurações (Tema escuro, acessibilidade, 2FA, conta)
 */
export const HeaderBar = React.memo(function HeaderBar({
  onSelectSearchResult,
  onOpenProfileOrAuth,
  onOpenSettings,
}: HeaderBarProps) {
  const { palette } = useThemeAndA11y();
  const { user } = useAuth();
  const { progress } = useStudy();
  const { width } = useWindowDimensions();
  const isCompact = width < 720;

  const [queryText, setQueryText] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const inputRef = useRef<TextInput | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setSearchFocused(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const searchResults: SearchHit[] = useMemo(() => {
    if (queryText.trim().length < 2) return [];
    return searchCurriculum(queryText).slice(0, 6);
  }, [queryText]);

  const levelInfo = useMemo(() => computeLevelInfo(progress.totalExp), [progress.totalExp]);

  const frameItem = useMemo(
    () => SHOP_CATALOG.find((i) => i.id === progress.equippedFrame),
    [progress.equippedFrame]
  );
  const titleItem = useMemo(
    () => SHOP_CATALOG.find((i) => i.id === progress.equippedTitle),
    [progress.equippedTitle]
  );

  const initials = useMemo(() => {
    if (!user?.fullName) return 'OP';
    return user.fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('');
  }, [user?.fullName]);

  const renderBadgeIcon = () => {
    if (progress.equippedBadge === 'badge-bug-hunter') {
      return <ShieldCheck size={13} color={palette.success} aria-hidden="true" />;
    }
    if (progress.equippedBadge === 'badge-e2ee-pioneer') {
      return <KeyRound size={13} color={palette.accent} aria-hidden="true" />;
    }
    return <GitCommit size={13} color={palette.muted} aria-hidden="true" />;
  };

  return (
    <View
      accessibilityRole={'banner' as never}
      style={{
        height: 56,
        paddingHorizontal: isCompact ? 10 : 18,
        backgroundColor: palette.surface,
        borderBottomWidth: 1,
        borderBottomColor: palette.border,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        zIndex: 30,
      }}
    >
      {/* 1. INFORMAÇÕES DO PERFIL */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          user
            ? `Perfil de ${user.fullName}, Nível ${levelInfo.level}, ${progress.availableExp} EXP disponíveis. Abrir personalização de perfil.`
            : 'Entrar ou criar conta e personalizar perfil'
        }
        onPress={onOpenProfileOrAuth}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          paddingVertical: 4,
          paddingHorizontal: 8,
          borderRadius: 6,
          backgroundColor: palette.bg,
          borderWidth: 1,
          borderColor: palette.border,
          minHeight: 40,
        }}
      >
        <View
          style={{
            width: 30,
            height: 30,
            borderRadius: 15,
            borderWidth: 2,
            borderColor: frameItem?.previewToken || palette.border,
            backgroundColor: palette.elevated,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: palette.text, fontSize: 11, fontWeight: '700' }}>{initials}</Text>
        </View>

        {!isCompact ? (
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <Text
                numberOfLines={1}
                style={{
                  color: palette.text,
                  fontSize: 13,
                  fontWeight: '600',
                  maxWidth: 150,
                }}
              >
                {user ? user.fullName : 'Entrar / Criar Conta'}
              </Text>
              {renderBadgeIcon()}
            </View>
            <Text style={{ color: palette.muted, fontSize: 11 }}>
              {titleItem?.previewToken || 'Dev em Formação'} • Nv.{levelInfo.level}
            </Text>
          </View>
        ) : null}

        <View
          style={{
            paddingHorizontal: 7,
            paddingVertical: 2,
            borderRadius: 12,
            backgroundColor: palette.elevated,
            borderWidth: 1,
            borderColor: palette.border,
          }}
        >
          <Text style={{ color: palette.success, fontSize: 11.5, fontWeight: '700' }}>
            {progress.availableExp} EXP
          </Text>
        </View>
      </Pressable>

      {/* 2. CAIXA DE PESQUISA */}
      <View style={{ flex: 1, minWidth: 0, maxWidth: 520, position: 'relative' }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: palette.bg,
            borderWidth: 1,
            borderColor: searchFocused ? palette.accent : palette.border,
            borderRadius: 6,
            paddingHorizontal: 10,
            height: 36,
            gap: 8,
          }}
        >
          <Search size={15} color={palette.muted} aria-hidden="true" />
          <TextInput
            ref={inputRef}
            value={queryText}
            onChangeText={(val) => {
              setQueryText(val);
              setSearchFocused(true);
            }}
            onFocus={() => setSearchFocused(true)}
            placeholder={
              isCompact
                ? 'Pesquisar aulas, SQL, JWT...'
                : 'Pesquisar trilhas, ETL, WebSockets, MySQL, BCrypt... ( / )'
            }
            placeholderTextColor={palette.muted}
            accessibilityLabel="Pesquisar conteúdos, códigos e trilhas"
            style={{
              flex: 1,
              color: palette.text,
              fontSize: 13,
              paddingVertical: 4,
            }}
          />
          {queryText.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Limpar pesquisa"
              onPress={() => setQueryText('')}
              style={{ paddingHorizontal: 4 }}
            >
              <Text style={{ color: palette.muted, fontSize: 12, fontWeight: '700' }}>×</Text>
            </Pressable>
          ) : null}
        </View>

        {/* Search Dropdown Popover */}
        {searchFocused && queryText.trim().length >= 2 ? (
          <View
            style={{
              position: 'absolute',
              top: 42,
              left: 0,
              right: 0,
              backgroundColor: palette.surface,
              borderWidth: 1,
              borderColor: palette.border,
              borderRadius: 8,
              padding: 6,
              zIndex: 100,
              shadowColor: '#000',
              shadowOpacity: 0.35,
              shadowRadius: 12,
            }}
          >
            {searchResults.length === 0 ? (
              <View style={{ padding: 12 }}>
                <Text style={{ color: palette.muted, fontSize: 12.5 }}>
                  Nenhum resultado encontrado para "{queryText}". Tente "ETL", "WebSockets", "MySQL", "BCrypt" ou "Paralelismo".
                </Text>
              </View>
            ) : (
              searchResults.map((hit) => (
                <Pressable
                  key={`${hit.trackId}:${hit.lessonId}`}
                  accessibilityRole="button"
                  accessibilityLabel={`${hit.trackTitle}: ${hit.lessonTitle}`}
                  onPress={() => {
                    onSelectSearchResult(hit.trackId, hit.lessonId);
                    setSearchFocused(false);
                    setQueryText('');
                  }}
                  style={{
                    paddingVertical: 8,
                    paddingHorizontal: 10,
                    borderRadius: 6,
                    borderBottomWidth: 1,
                    borderBottomColor: palette.border,
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                    <Text style={{ color: palette.accent, fontSize: 11, fontWeight: '700' }}>
                      [{hit.trackTitle} • {hit.moduleTitle}]
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={{ color: palette.text, fontSize: 13, fontWeight: '600', flex: 1 }}
                    >
                      {hit.lessonTitle}
                    </Text>
                  </View>
                  <Text numberOfLines={1} style={{ color: palette.muted, fontSize: 11.5 }}>
                    {hit.matchSnippet}
                  </Text>
                </Pressable>
              ))
            )}
          </View>
        ) : null}
      </View>

      {/* 3. ÍCONE DE CONFIGURAÇÕES */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Configurações, Modo Escuro, Acessibilidade e Segurança 2FA"
        onPress={onOpenSettings}
        style={{
          minWidth: 38,
          minHeight: 38,
          borderRadius: 6,
          backgroundColor: palette.bg,
          borderWidth: 1,
          borderColor: palette.border,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Settings size={18} color={palette.text} aria-hidden="true" />
      </Pressable>
    </View>
  );
});
