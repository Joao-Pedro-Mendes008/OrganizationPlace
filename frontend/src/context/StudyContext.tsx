import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ShopItem, StudyProgressState, TrackId } from '../types/domain';
import {
  applyActivityCompletion,
  buildLast7DaysSkeleton,
  createInitialProgressState,
  equipCustomization,
  getProgressStorageKey,
  purchaseCustomization,
} from '../utils/gamification';
import { SHOP_CATALOG } from '../data/shopCatalog';
import { TRACKS } from '../data/curriculum';
import {
  callSpringApi,
  loadProgressFromFirestore,
  syncProgressToFirestore,
  syncUserAndInviteToFirestore,
} from '../services/apiClient';
import { useAuth } from './AuthContext';

interface StudyContextValue {
  progress: StudyProgressState;
  lastToast: string | null;
  clearToast: () => void;
  completeLesson: (lessonId: string, trackId: TrackId, expReward: number) => Promise<void>;
  completeChallenge: (challengeId: string, trackId: TrackId, expReward: number) => Promise<void>;
  buyShopItem: (item: ShopItem) => Promise<{ ok: boolean; reason?: string }>;
  equipShopItem: (item: ShopItem) => Promise<void>;
}

const StudyContext = createContext<StudyContextValue | null>(null);

function loadScopedProgress(accountId: string | null): StudyProgressState {
  try {
    const raw = localStorage.getItem(getProgressStorageKey(accountId));
    if (raw) {
      const parsed = JSON.parse(raw) as StudyProgressState;
      if (parsed && typeof parsed.totalExp === 'number') {
        return {
          ...createInitialProgressState(),
          ...parsed,
          weeklyHistory:
            Array.isArray(parsed.weeklyHistory) && parsed.weeklyHistory.length === 7
              ? parsed.weeklyHistory
              : buildLast7DaysSkeleton(),
        };
      }
    }
  } catch {}
  return createInitialProgressState();
}

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const { user, firebaseUid } = useAuth();
  const activeAccountId = firebaseUid || user?.userId || null;

  const [lastToast, setLastToast] = useState<string | null>(null);
  const [progress, setProgress] = useState<StudyProgressState>(() =>
    loadScopedProgress(activeAccountId)
  );

  const persistAll = useCallback(
    async (next: StudyProgressState) => {
      setProgress(next);
      try {
        localStorage.setItem(getProgressStorageKey(activeAccountId), JSON.stringify(next));
      } catch {}
      if (firebaseUid) {
        await syncProgressToFirestore(firebaseUid, next);
        if (user) {
          await syncUserAndInviteToFirestore(firebaseUid, user, '', next);
        }
      }
    },
    [activeAccountId, firebaseUid, user]
  );

  // Switch scoped local progress immediately on account change and adopt remote Firestore record cleanly
  useEffect(() => {
    let cancelled = false;
    const localForAccount = loadScopedProgress(activeAccountId);
    setProgress(localForAccount);

    async function hydrateRemote() {
      if (firebaseUid) {
        const remote = await loadProgressFromFirestore(firebaseUid);
        if (cancelled) return;
        if (remote && typeof remote.totalExp === 'number') {
          const base = createInitialProgressState();
          const adopted: StudyProgressState = {
            ...base,
            ...localForAccount,
            ...remote,
            ownedShopItems: remote.ownedShopItems || base.ownedShopItems,
            completedActivities: remote.completedActivities || [],
          };
          setProgress(adopted);
          try {
            localStorage.setItem(getProgressStorageKey(firebaseUid), JSON.stringify(adopted));
          } catch {}
        } else {
          // Brand-new account: seed Firestore with this account's clean or guest-upgraded progress
          await syncProgressToFirestore(firebaseUid, localForAccount);
        }
      }
    }
    hydrateRemote();
    return () => {
      cancelled = true;
    };
  }, [activeAccountId, firebaseUid]);

  const showToast = useCallback((msg: string) => setLastToast(msg), []);
  const clearToast = useCallback(() => setLastToast(null), []);

  const checkTrackMasteryBonus = (
    state: StudyProgressState,
    trackId: TrackId
  ): { state: StudyProgressState; bonusAwardedKey?: string } => {
    const track = TRACKS.find((t) => t.id === trackId);
    if (!track) return { state };
    const bonusKey = `track_mastery:${trackId}`;
    if (state.completedActivities.includes(bonusKey)) return { state };

    const allDone = track.lessons.every(
      (l) =>
        state.completedActivities.includes(`lesson:${l.id}`) &&
        state.completedActivities.includes(l.challenge.id)
    );
    if (!allDone) return { state };

    const withBonus = applyActivityCompletion(state, bonusKey, 500);
    if (withBonus.awarded) {
      showToast(`Trilha ${track.shortName} 100% dominada! Bônus +500 EXP concedido.`);
      return { state: withBonus.state, bonusAwardedKey: bonusKey };
    }
    return { state };
  };

  const completeLesson = useCallback(
    async (lessonId: string, trackId: TrackId, expReward: number) => {
      const activityKey = `lesson:${lessonId}`;
      const res = applyActivityCompletion(progress, activityKey, expReward);
      if (!res.awarded) {
        showToast('Aula já concluída anteriormente (EXP garantido de forma idempotente).');
        return;
      }
      showToast(`Aula concluída! +${expReward} EXP adicionados ao seu perfil.`);
      const mastery = checkTrackMasteryBonus(res.state, trackId);
      await persistAll(mastery.state);

      await callSpringApi('/api/progress/complete', {
        method: 'POST',
        body: JSON.stringify({ activityId: activityKey, type: 'LESSON', trackId }),
      });
      if (mastery.bonusAwardedKey) {
        await callSpringApi('/api/progress/complete', {
          method: 'POST',
          body: JSON.stringify({
            activityId: mastery.bonusAwardedKey,
            type: 'TRACK_BONUS',
            trackId,
          }),
        });
      }
    },
    [progress, persistAll, showToast]
  );

  const completeChallenge = useCallback(
    async (challengeId: string, trackId: TrackId, expReward: number) => {
      const res = applyActivityCompletion(progress, challengeId, expReward);
      if (!res.awarded) {
        showToast('Desafio já superado anteriormente!');
        return;
      }
      showToast(`Desafio técnico aprovado! +${expReward} EXP conquistados.`);
      const mastery = checkTrackMasteryBonus(res.state, trackId);
      await persistAll(mastery.state);

      await callSpringApi('/api/progress/complete', {
        method: 'POST',
        body: JSON.stringify({ activityId: challengeId, type: 'CHALLENGE', trackId }),
      });
      if (mastery.bonusAwardedKey) {
        await callSpringApi('/api/progress/complete', {
          method: 'POST',
          body: JSON.stringify({
            activityId: mastery.bonusAwardedKey,
            type: 'TRACK_BONUS',
            trackId,
          }),
        });
      }
    },
    [progress, persistAll, showToast]
  );

  const buyShopItem = useCallback(
    async (item: ShopItem): Promise<{ ok: boolean; reason?: string }> => {
      const catalogItem = SHOP_CATALOG.find((c) => c.id === item.id) || item;
      const bought = purchaseCustomization(progress, catalogItem);
      if (!bought.ok) {
        return { ok: false, reason: bought.reason };
      }
      const equipped = equipCustomization(bought.state, catalogItem);
      await persistAll(equipped);
      showToast(`"${catalogItem.name}" desbloqueado e equipado no seu perfil!`);

      callSpringApi('/api/shop/purchase', {
        method: 'POST',
        body: JSON.stringify({ itemId: catalogItem.id }),
      });
      return { ok: true };
    },
    [progress, persistAll, showToast]
  );

  const equipShopItem = useCallback(
    async (item: ShopItem) => {
      const next = equipCustomization(progress, item);
      await persistAll(next);
      showToast(`"${item.name}" equipado no perfil.`);

      callSpringApi('/api/shop/equip', {
        method: 'POST',
        body: JSON.stringify({ itemId: item.id }),
      });
    },
    [progress, persistAll, showToast]
  );

  const value = useMemo(
    () => ({
      progress,
      lastToast,
      clearToast,
      completeLesson,
      completeChallenge,
      buyShopItem,
      equipShopItem,
    }),
    [progress, lastToast, clearToast, completeLesson, completeChallenge, buyShopItem, equipShopItem]
  );

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error('useStudy must be used inside StudyProvider');
  return ctx;
}
