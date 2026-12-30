import React, { useEffect, useState } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { ThemeAndA11yProvider, useThemeAndA11y } from './context/ThemeAndA11yContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { StudyProvider, useStudy } from './context/StudyContext';
import { CollapsibleLeftDrawer, type ActiveRoute } from './components/CollapsibleLeftDrawer';
import { HeaderBar } from './components/HeaderBar';
import { DashboardView } from './components/DashboardView';
import { TrackLessonView } from './components/TrackLessonView';
import { ProjectsView } from './components/ProjectsView';
import { E2eeChatView } from './components/E2eeChatView';
import { ProfileShopModal } from './components/ProfileShopModal';
import { AuthModal } from './components/AuthModal';
import { SettingsModal } from './components/SettingsModal';
import { TRACKS } from './data/curriculum';

function AppShell() {
  const { palette } = useThemeAndA11y();
  const { user } = useAuth();
  const { lastToast, clearToast } = useStudy();
  const { width } = useWindowDimensions();

  const [drawerExpanded, setDrawerExpanded] = useState(() => width >= 1024);
  const [activeRoute, setActiveRoute] = useState<ActiveRoute>({ kind: 'dashboard' });
  const [shopVisible, setShopVisible] = useState(false);
  const [authVisible, setAuthVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);

  // Update document title dynamically per Modern Web Guidance WCAG 2.4.2
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (activeRoute.kind === 'dashboard') {
      document.title = 'Meus estudos | OrganizationPlace';
    } else if (activeRoute.kind === 'projects') {
      document.title = 'Projetos | OrganizationPlace';
    } else if (activeRoute.kind === 'chat') {
      document.title = 'Conversas | OrganizationPlace';
    } else {
      const tr = TRACKS.find((t) => t.id === activeRoute.trackId);
      document.title = `${tr?.title || 'Trilha'} | OrganizationPlace`;
    }
  }, [activeRoute]);

  useEffect(() => {
    if (!lastToast) return;
    const timer = setTimeout(() => clearToast(), 4200);
    return () => clearTimeout(timer);
  }, [lastToast, clearToast]);

  return (
    <View
      style={{
        flex: 1,
        height: '100%',
        flexDirection: 'row',
        backgroundColor: palette.bg,
      }}
    >
      {/* Left Collapsible Drawer: Icons ONLY when reduced, Icons + Track Names when expanded */}
      <CollapsibleLeftDrawer
        expanded={drawerExpanded}
        onToggleExpanded={() => setDrawerExpanded((prev) => !prev)}
        activeRoute={activeRoute}
        onNavigate={setActiveRoute}
      />

      {/* Right Column: Strict Minimal Header + Main Study Landmark */}
      <View style={{ flex: 1, minWidth: 0, height: '100%', overflow: 'hidden' }}>
        <HeaderBar
          onOpenMenu={() => setDrawerExpanded(true)}
          onSelectSearchResult={(trackId, lessonId) =>
            setActiveRoute({ kind: 'track', trackId, lessonId })
          }
          onOpenProfileOrAuth={() => {
            if (user) setShopVisible(true);
            else setAuthVisible(true);
          }}
          onOpenSettings={() => setSettingsVisible(true)}
        />

        <View
          nativeID="main-study-content"
          accessibilityRole={'main' as never}
          {...({ tabIndex: -1 } as Record<string, unknown>)}
          style={{ flex: 1 }}
        >
          {activeRoute.kind === 'dashboard' ? (
            <DashboardView
              onOpenTrackLesson={(trackId, lessonId) =>
                setActiveRoute({ kind: 'track', trackId, lessonId })
              }
              onOpenShop={() => setShopVisible(true)}
              onOpenChat={() => setActiveRoute({ kind: 'chat' })}
              onOpenAuth={() => setAuthVisible(true)}
            />
          ) : activeRoute.kind === 'projects' ? (
            <ProjectsView key={user?.userId} onLogin={() => setAuthVisible(true)} />
          ) : activeRoute.kind === 'chat' ? (
            <E2eeChatView key={user?.userId} onOpenAuth={() => setAuthVisible(true)} />
          ) : (
            <TrackLessonView
              trackId={activeRoute.trackId}
              initialLessonId={activeRoute.lessonId}
              onSelectLesson={(lessonId) =>
                setActiveRoute({ kind: 'track', trackId: activeRoute.trackId, lessonId })
              }
              onBackToDashboard={() => setActiveRoute({ kind: 'dashboard' })}
            />
          )}
        </View>
      </View>

      {/* Centralized Polite ARIA Live-Region Toast Banner */}
      {lastToast ? (
        <View
          accessibilityLiveRegion="polite"
          style={{
            position: 'fixed' as unknown as 'absolute',
            bottom: 18,
            right: 18,
            maxWidth: 380,
            paddingHorizontal: 14,
            paddingVertical: 10,
            borderRadius: 8,
            backgroundColor: palette.surface,
            borderWidth: 1,
            borderColor: palette.success,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            zIndex: 120,
          }}
        >
          <Text style={{ color: palette.text, fontSize: 13, fontWeight: '600', flex: 1 }}>
            {lastToast}
          </Text>
          <Pressable accessibilityRole="button" onPress={clearToast}>
            <Text style={{ color: palette.muted, fontSize: 13, fontWeight: '700' }}>×</Text>
          </Pressable>
        </View>
      ) : null}

      <ProfileShopModal
        visible={shopVisible}
        onClose={() => setShopVisible(false)}
        onOpenAuth={() => {
          setShopVisible(false);
          setAuthVisible(true);
        }}
      />

      <AuthModal visible={authVisible} onClose={() => setAuthVisible(false)} />

      <SettingsModal
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
        onOpenAuth={() => {
          setSettingsVisible(false);
          setAuthVisible(true);
        }}
      />
    </View>
  );
}

export default function App() {
  return (
    <ThemeAndA11yProvider>
      <AuthProvider>
        <StudyProvider>
          <AppShell />
        </StudyProvider>
      </AuthProvider>
    </ThemeAndA11yProvider>
  );
}
