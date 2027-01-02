import { FramedAvatar, Medal } from './RewardArt';
import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Pressable, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { Search, Settings, Menu } from 'lucide-react';
import { useThemeAndA11y } from '../context/ThemeAndA11yContext';
import { useAuth } from '../context/AuthContext';
import { useStudy } from '../context/StudyContext';
import { computeLevelInfo } from '../utils/gamification';
import { SHOP_CATALOG } from '../data/shopCatalog';
import { searchCurriculum, type SearchHit } from '../data/studyCatalog';
import type { TrackId } from '../types/domain';

interface HeaderBarProps {
  onOpenMenu: () => void;
  onSelectSearchResult: (trackId: TrackId, lessonId: string) => void;
  onOpenProfileOrAuth: () => void;
  onOpenSettings: () => void;
}

export const HeaderBar = React.memo(function HeaderBar({
  onOpenMenu,
  onSelectSearchResult,
  onOpenProfileOrAuth,
  onOpenSettings,
}: HeaderBarProps) {
  const { palette } = useThemeAndA11y();
  const { user, identity } = useAuth();
  const { progress } = useStudy();
  const { width } = useWindowDimensions();
  const isCompact = width < 768;

  const [queryText, setQueryText] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const inputRef = useRef<TextInput | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const dismiss = (event: Event) => {
      if (!(event.target instanceof Element && event.target.closest('#lesson-search'))) {
        setSearchFocused(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setSearchFocused(false);
        inputRef.current?.blur();
      }
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, []);

  const searchResults: SearchHit[] = useMemo(() => {
    if (queryText.trim().length < 2) return [];
    return searchCurriculum(queryText).slice(0, 6);
  }, [queryText]);

  const levelInfo = useMemo(() => computeLevelInfo(progress.totalExp), [progress.totalExp]);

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

  return (
    <View
      accessibilityRole={'banner' as never}
      style={{
        height: isCompact ? 56 : 62,
        paddingHorizontal: isCompact ? 6 : 20,
        backgroundColor: palette.surface,
        borderBottomWidth: 1,
        borderBottomColor: palette.border,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: isCompact ? 2 : 15,
        zIndex: 30,
      }}
    >
      {width < 768 && (
        <Pressable accessibilityRole="button" accessibilityLabel="Abrir menu" onPress={onOpenMenu} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Menu size={21} color={palette.text} />
        </Pressable>
      )}
      <View nativeID="lesson-search" style={{ flex: 1, minWidth: 0, maxWidth: isCompact ? undefined : 470, position: 'relative' }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: palette.bg,
            borderWidth: 1,
            borderColor: searchFocused ? palette.accent : palette.border,
            borderRadius: 6,
            paddingHorizontal: 10,
            height: isCompact ? 42 : 36,
            gap: 8,
          }}
        >
          {(!isCompact || !queryText) && <Search size={15} color={palette.muted} aria-hidden="true" />}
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
                ? width < 380 ? 'Buscar' : 'Buscar aulas…'
                : 'Buscar aulas, temas ou código…'
            }
            placeholderTextColor={palette.muted}
            accessibilityLabel="Pesquisar conteúdos, códigos e trilhas"
            style={{
              flex: 1, minWidth: 0,
              color: palette.text,
              fontSize: 13,
              paddingVertical: 4,
            }}
          />
          {!isCompact && !queryText && <Text style={{ color: palette.muted, fontSize: 12, paddingHorizontal: 6,
            borderWidth: 1, borderColor: palette.border, borderRadius: 4 }}>/</Text>}
          {queryText.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Limpar pesquisa"
              onPress={() => setQueryText('')}
              style={{ width: 34, height: 40, marginRight: -8, alignItems: 'center', justifyContent: 'center' }}
            >
              <Text style={{ color: palette.muted, fontSize: 20, fontWeight: '500' }}>×</Text>
            </Pressable>
          ) : null}
        </View>

        {/* Search Dropdown Popover */}
        {searchFocused && queryText.trim().length >= 2 ? (
          <div
            role="region" aria-label="Resultados da busca"
            style={{
              position: isCompact ? 'fixed' : 'absolute',
              top: isCompact ? 56 : 42,
              left: isCompact ? 8 : 0,
              right: isCompact ? 8 : 0,
              maxHeight: 'min(480px, 58dvh)',
              overflowY: 'auto',
              overscrollBehavior: 'contain',
              backgroundColor: palette.surface,
              borderWidth: 1,
              borderColor: palette.border,
              borderRadius: 8,
              padding: 6,
              zIndex: 100,
              boxShadow: '0 6px 20px rgba(0,0,0,0.18)',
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
                  <View style={{ flexDirection: isCompact ? 'column' : 'row', alignItems: isCompact ? 'stretch' : 'center', gap: 4, marginBottom: 2 }}>
                    <Text style={{ color: palette.accent, fontSize: 11, fontWeight: '700' }}>
                      {hit.trackTitle} · {hit.moduleTitle}
                    </Text>
                    <Text
                      numberOfLines={isCompact ? 2 : 1}
                      style={{ color: palette.text, fontSize: isCompact ? 14 : 13, fontWeight: '600', flex: isCompact ? undefined : 1 }}
                    >
                      {hit.lessonTitle}
                    </Text>
                  </View>
                  {!isCompact && <Text numberOfLines={1} style={{ color: palette.muted, fontSize: 11.5 }}>
                    {hit.matchSnippet}
                  </Text>}
                </Pressable>
              ))
            )}
          </div>
        ) : null}
      </View>

      <View style={{ flex: isCompact ? 0 : 1 }} />
      <Pressable accessibilityRole="button" onPress={onOpenProfileOrAuth}
        accessibilityLabel={user ? 'Meu perfil' : 'Entrar ou criar conta'}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: isCompact ? 44 : 36 }}>
        {user ? (
          <>
            <FramedAvatar frame={progress.equippedFrame} size={40} photo={identity.avatar} initials={initials} />
            {!isCompact && <View>
              <Text numberOfLines={1} style={{ color: palette.text, fontSize: 13, fontWeight: '600', maxWidth: 170 }}>{identity.tag ? '@' + identity.tag : user.fullName}</Text>
              <Text style={{ color: palette.muted, fontSize: 11 }}>{titleItem?.previewToken} · Nível {levelInfo.level}</Text>
            </View>}
            {!isCompact && <Medal badge={progress.equippedBadge} size={23}/>}
          </>
        ) : (
          <Text style={{ fontSize: 14, fontWeight: '600', color: palette.text, paddingHorizontal: 6 }}>Entrar</Text>
        )}
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Configurações"
        onPress={onOpenSettings}
        style={{
          minWidth: isCompact ? 44 : 32,
          minHeight: isCompact ? 44 : 34,
          borderRadius: 6,
          backgroundColor: palette.surface,
          borderWidth: 0,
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
