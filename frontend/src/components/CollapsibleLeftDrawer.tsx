import React from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import {
  Coffee,
  Code2,
  Database,
  GitBranch,
  LayoutDashboard,
  MessageSquare,
  Columns3,
  PanelLeftClose,
  PanelLeftOpen,
  Terminal,
} from 'lucide-react';
import { TRACKS } from '../data/studyCatalog';
import type { Track, TrackId } from '../types/domain';
import { useThemeAndA11y } from '../context/ThemeAndA11yContext';
import { useStudy } from '../context/StudyContext';

export type ActiveRoute =
  | { kind: 'dashboard' }
  | { kind: 'track'; trackId: TrackId; lessonId?: string }
  | { kind: 'projects' }
  | { kind: 'chat' };

interface CollapsibleLeftDrawerProps {
  expanded: boolean;
  onToggleExpanded: () => void;
  activeRoute: ActiveRoute;
  onNavigate: (route: ActiveRoute) => void;
}

export function renderTrackIcon(iconKey: Track['iconKey'], color: string, size = 20) {
  switch (iconKey) {
    case 'java':
      return <Coffee size={size} color={color} aria-hidden="true" />;
    case 'python':
      return <Terminal size={size} color={color} aria-hidden="true" />;
    case 'javascript':
      return <Code2 size={size} color={color} aria-hidden="true" />;
    case 'database':
      return <Database size={size} color={color} aria-hidden="true" />;
    case 'github':
      return <GitBranch size={size} color={color} aria-hidden="true" />;
  }
}

export const CollapsibleLeftDrawer = React.memo(function CollapsibleLeftDrawer({
  expanded,
  onToggleExpanded,
  activeRoute,
  onNavigate,
}: CollapsibleLeftDrawerProps) {
  const { palette } = useThemeAndA11y();
  const { progress } = useStudy();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  if (isMobile && !expanded) return null;
  const drawerWidth = expanded ? 238 : isMobile ? 50 : 66;

  const handleSelect = (route: ActiveRoute) => {
    onNavigate(route);
    if (isMobile && expanded) {
      onToggleExpanded();
    }
  };

  return (
    <>
      {isMobile && expanded ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Fechar menu lateral de trilhas"
          onPress={onToggleExpanded}
          style={{
            position: 'fixed' as unknown as 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(1, 4, 9, 0.65)',
            zIndex: 35,
          }}
        />
      ) : null}

      <View
        accessibilityRole={'navigation' as never}
        aria-label="Menu lateral de trilhas e estudos"
        style={{
          width: drawerWidth,
          backgroundColor: palette.surface,
          borderRightWidth: 1,
          borderRightColor: palette.border,
          zIndex: 40,
          ...(isMobile && expanded
            ? {
                position: 'fixed' as unknown as 'absolute',
                top: 0,
                bottom: 0,
                left: 0,
              }
            : {}),
        }}
      >
        {/* Top Drawer Expand / Collapse Header */}
        <View
          style={{
            height: 62,
            paddingHorizontal: expanded ? 14 : 0,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: expanded ? 'space-between' : 'center',
            borderBottomWidth: 1,
            borderBottomColor: palette.border,
          }}
        >
          {expanded ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <img alt="" width={26} height={26} src="/mark.svg" />
              <Text
                style={{
                  color: palette.text,
                  fontWeight: '700',
                  fontSize: 15,
                  letterSpacing: -0.2,
                }}
              >
                OrganizationPlace
              </Text>
            </View>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={expanded ? 'Reduzir menu lateral de trilhas' : 'Ampliar menu lateral de trilhas'}
            aria-expanded={expanded}
            onPress={onToggleExpanded}
            style={{
              minWidth: 30,
              minHeight: 32,
              borderRadius: 6,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 0,
              borderColor: palette.border,
              backgroundColor: 'transparent',
            }}
          >
            {expanded ? (
              <PanelLeftClose size={18} color={palette.text} aria-hidden="true" />
            ) : (
              <PanelLeftOpen size={18} color={palette.text} aria-hidden="true" />
            )}
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={{ paddingVertical: 10, paddingHorizontal: 8, gap: 4 }}>
          {/* Primary Overview */}
          <DrawerNavButton
            expanded={expanded}
            active={activeRoute.kind === 'dashboard'}
            label="Visão geral"
            badgeText={undefined}
            palette={palette}
            icon={
              <LayoutDashboard
                size={20}
                color={activeRoute.kind === 'dashboard' ? palette.success : palette.muted}
                aria-hidden="true"
              />
            }
            onPress={() => handleSelect({ kind: 'dashboard' })}
          />

          {/* Divider for Study Tracks */}
          <View
            style={{
              marginVertical: 12,
              paddingHorizontal: expanded ? 8 : 0,
              borderTopWidth: 1,
              borderTopColor: palette.border,
              paddingTop: 10,
            }}
          >
            {expanded ? (
              <Text
                style={{
                  color: palette.muted,
                  fontSize: 11,
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: 1.1,
                  marginBottom: 4,
                }}
              >
                Trilhas
              </Text>
            ) : null}
          </View>

          {/* All 5 Tracks: Icons ONLY when collapsed, Icons + Language Names when expanded */}
          {TRACKS.map((track) => {
            const isActive = activeRoute.kind === 'track' && activeRoute.trackId === track.id;
            const completedCount = track.lessons.filter((l) =>
              progress.completedActivities.includes(`lesson:${l.id}`)
            ).length;

            return (
              <DrawerNavButton
                key={track.id}
                expanded={expanded}
                active={isActive}
                label={track.shortName}
                badgeText={`${completedCount}/${track.lessons.length}`}
                palette={palette}
                icon={renderTrackIcon(
                  track.iconKey,
                  isActive ? track.accentColor : palette.muted,
                  17
                )}
                onPress={() =>
                  handleSelect({
                    kind: 'track',
                    trackId: track.id,
                    lessonId: track.lessons[0]?.id,
                  })
                }
              />
            );
          })}

          {/* Divider for E2EE Study Chat */}
          <View
            style={{
              marginVertical: 12,
              paddingHorizontal: expanded ? 8 : 0,
              borderTopWidth: 1,
              borderTopColor: palette.border,
              paddingTop: 10,
            }}
          >
            {expanded ? (
              <Text
                style={{
                  color: palette.muted,
                  fontSize: 11,
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: 1.1,
                  marginBottom: 4,
                }}
              >
                Comunidade
              </Text>
            ) : null}
          </View>

          <DrawerNavButton
            expanded={expanded}
            active={activeRoute.kind === 'chat'}
            label="Conversas"
            badgeText={undefined}
            palette={palette}
            icon={
              <MessageSquare
                size={19}
                color={activeRoute.kind === 'chat' ? palette.success : palette.muted}
                aria-hidden="true"
              />
            }
            onPress={() => handleSelect({ kind: 'chat' })}
          />
          <DrawerNavButton
            expanded={expanded}
            active={activeRoute.kind === 'projects'}
            label="Projetos"
            badgeText={undefined}
            palette={palette}
            icon={<Columns3 size={19} color={activeRoute.kind === 'projects' ? palette.success : palette.muted} />}
            onPress={() => handleSelect({ kind: 'projects' })}
          />
        </ScrollView>
      </View>
    </>
  );
});

interface DrawerNavButtonProps {
  expanded: boolean;
  active: boolean;
  label: string;
  badgeText?: string;
  palette: ReturnType<typeof useThemeAndA11y>['palette'];
  icon: React.ReactNode;
  onPress: () => void;
}

function DrawerNavButton({
  expanded,
  active,
  label,
  badgeText,
  palette,
  icon,
  onPress,
}: DrawerNavButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={{
        minHeight: 39,
        paddingHorizontal: expanded ? 10 : 0,
        borderRadius: 6,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: expanded ? 'space-between' : 'center',
        backgroundColor: active ? palette.inset : 'transparent',
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          justifyContent: expanded ? 'flex-start' : 'center',
          flex: expanded ? 1 : undefined,
        }}
      >
        {icon}
        {expanded ? (
          <Text
            numberOfLines={1}
            style={{
              color: palette.text,
              fontWeight: active ? '600' : '500',
              fontSize: 14,
              flex: 1,
            }}
          >
            {label}
          </Text>
        ) : null}
      </View>

      {expanded && badgeText ? (
        <View
          style={{
            paddingHorizontal: 2,
            paddingVertical: 1,
            borderRadius: 10,
            backgroundColor: 'transparent',
            borderWidth: 0,
            borderColor: palette.border,
          }}
        >
          <Text
            style={{
              color: palette.muted,
              fontSize: 11,
              fontWeight: '600',
            }}
          >
            {badgeText}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}
