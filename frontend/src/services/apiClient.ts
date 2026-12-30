import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { firestoreDb } from '../config/firebase';
import type { StudyProgressState, UserProfile } from '../types/domain';
import { computeLevelInfo, createInitialProgressState } from '../utils/gamification';
import { hmacPiiClient } from '../utils/totpClient';

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
export const SPRING_API_BASE_URL = (env.VITE_API_BASE_URL || (env.DEV ? 'http://localhost:8080' : '')).replace(/\/$/, '');

let accessTokenMemory: string | null = null;
let refreshTokenMemory: string | null = null;
let inflightRefreshPromise: Promise<string | null> | null = null;

export function setSpringTokens(access: string | null, refresh: string | null) {
  accessTokenMemory = access;
  refreshTokenMemory = refresh;
  try {
    if (access) localStorage.setItem('orgplace_jwt_access', access);
    else localStorage.removeItem('orgplace_jwt_access');
    if (refresh) localStorage.setItem('orgplace_jwt_refresh', refresh);
    else localStorage.removeItem('orgplace_jwt_refresh');
  } catch {}
}

export function loadSpringTokensFromStorage() {
  try {
    accessTokenMemory = localStorage.getItem('orgplace_jwt_access');
    refreshTokenMemory = localStorage.getItem('orgplace_jwt_refresh');
  } catch {}
  return { accessToken: accessTokenMemory, refreshToken: refreshTokenMemory };
}

async function tryRefreshSpringToken(): Promise<string | null> {
  if (!refreshTokenMemory || !SPRING_API_BASE_URL) return null;
  const previous = refreshTokenMemory;
  try {
    const res = await fetch(`${SPRING_API_BASE_URL}/api/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: previous }),
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data.accessToken && previous === refreshTokenMemory) {
      setSpringTokens(data.accessToken, data.refreshToken || refreshTokenMemory);
      return data.accessToken as string;
    }
    return null;
  } catch {
    return null;
  }
}

export async function callSpringApi<T>(
  path: string,
  options: RequestInit = {},
  timeoutMs = 3800
): Promise<{ ok: boolean; status: number; data?: T; error?: string; offline?: boolean }> {
  if (!SPRING_API_BASE_URL) return {ok: false, status: 0, offline: true};
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...((options.headers as Record<string, string>) || {}),
    };
    if (accessTokenMemory && !headers.Authorization) {
      headers.Authorization = `Bearer ${accessTokenMemory}`;
    }

    let res = await fetch(`${SPRING_API_BASE_URL}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    if (res.status === 401 && refreshTokenMemory && (path === '/api/auth/me' || !path.includes('/api/auth/'))) {
      if (!inflightRefreshPromise) {
        inflightRefreshPromise = tryRefreshSpringToken().finally(() => {
          inflightRefreshPromise = null;
        });
      }
      const fresh = await inflightRefreshPromise;
      if (fresh) {
        headers.Authorization = `Bearer ${fresh}`;
        res = await fetch(`${SPRING_API_BASE_URL}${path}`, {
          ...options,
          headers,
          signal: controller.signal,
        });
      }
    }

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: json.error || `HTTP ${res.status}`,
      };
    }
    return { ok: true, status: res.status, data: json as T };
  } catch {
    return { ok: false, status: 0, offline: true, error: 'SPRING_BACKEND_SLEEPING_OR_UNREACHABLE' };
  } finally {
    clearTimeout(timer);
  }
}

// =========================================================================
// Cloud Firestore Direct Persistence (Compliant with deployed firestore.rules)
// =========================================================================
export async function fetchRemoteTwoFactorFlag(uid: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(firestoreDb, 'users', uid));
    return snap.exists() && Boolean(snap.data().twoFactorEnabled);
  } catch {
    return false;
  }
}

export async function syncUserProfileToFirestore(
  uid: string,
  profile: UserProfile,
  rawPhoneOrEmpty: string,
  progress?: StudyProgressState
): Promise<void> {
  try {
    const emailHash = await hmacPiiClient(uid, profile.email);
    const phoneDigits = rawPhoneOrEmpty.replace(/\D/g, '');
    const freshPhoneHash = phoneDigits.length >= 8 ? await hmacPiiClient(uid, phoneDigits) : '';

    const userRef = doc(firestoreDb, 'users', uid);
    const existingUserSnap = await getDoc(userRef);
    const existingUser = existingUserSnap.exists() ? existingUserSnap.data() : null;
    const baseCreatedAt = existingUser?.createdAt || serverTimestamp();
    const preservedPhoneHash = freshPhoneHash || existingUser?.phoneHash || '';

    await setDoc(userRef, {
      userId: uid,
      fullName: profile.fullName.slice(0, 120),
      emailHash: existingUser?.emailHash || emailHash,
      ...(preservedPhoneHash ? { phoneHash: preservedPhoneHash } : {}),
      photoUrl: profile.photoUrl || existingUser?.photoUrl || '',
      twoFactorEnabled: profile.twoFactorEnabled,
      preferredLang: profile.preferredLang,
      inviteCode: existingUser?.inviteCode || profile.inviteCode,
      publicKeyJwk: profile.publicKeyJwk,
      keyFingerprint: profile.keyFingerprint,
      createdAt: baseCreatedAt,
      updatedAt: serverTimestamp(),
    });

    // Preserve existing progress cosmetics & level when progress is omitted
    let effectiveProgress = progress;
    if (!effectiveProgress) {
      const existingPub = await getDoc(doc(firestoreDb, 'publicProfiles', uid));
      if (existingPub.exists()) {
        const pd = existingPub.data();
        const defaults = createInitialProgressState();
        effectiveProgress = {
          ...defaults,
          totalExp: ((pd.level || 1) - 1) * 350,
          equippedFrame: pd.equippedFrame || defaults.equippedFrame,
          equippedTitle: pd.equippedTitle || defaults.equippedTitle,
          equippedBanner: pd.equippedBanner || defaults.equippedBanner,
          equippedBadge: pd.equippedBadge || defaults.equippedBadge,
        };
      } else {
        effectiveProgress = createInitialProgressState();
      }
    }

    const level = computeLevelInfo(effectiveProgress.totalExp).level;
    await setDoc(doc(firestoreDb, 'publicProfiles', uid), {
      userId: uid,
      displayName: profile.fullName.slice(0, 120),
      photoUrl: profile.photoUrl || '',
      inviteCode: existingUser?.inviteCode || profile.inviteCode,
      publicKeyJwk: profile.publicKeyJwk,
      keyFingerprint: profile.keyFingerprint,
      level,
      equippedFrame: effectiveProgress.equippedFrame,
      equippedTitle: effectiveProgress.equippedTitle,
      equippedBanner: effectiveProgress.equippedBanner,
      equippedBadge: effectiveProgress.equippedBadge,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking when guest/offline
  }
}

export async function syncProgressToFirestore(uid: string, state: StudyProgressState): Promise<void> {
  try {
    const weeklyMap: Record<string, number> = {};
    for (const d of state.weeklyHistory.slice(-7)) {
      weeklyMap[d.isoDate] = d.expEarned;
    }
    await setDoc(doc(firestoreDb, 'progress', uid), {
      userId: uid,
      totalExp: state.totalExp,
      availableExp: state.availableExp,
      streakDays: state.streakDays,
      completedActivities: state.completedActivities.slice(0, 500),
      ownedShopItems: state.ownedShopItems.slice(0, 100),
      weeklyExp: weeklyMap,
      equippedFrame: state.equippedFrame,
      equippedTitle: state.equippedTitle,
      equippedBanner: state.equippedBanner,
      equippedBadge: state.equippedBadge,
      updatedAt: serverTimestamp(),
    });
  } catch {}
}

export async function loadProgressFromFirestore(uid: string): Promise<Partial<StudyProgressState> | null> {
  try {
    const snap = await getDoc(doc(firestoreDb, 'progress', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      totalExp: typeof d.totalExp === 'number' ? d.totalExp : 0,
      availableExp: typeof d.availableExp === 'number' ? d.availableExp : 0,
      streakDays: typeof d.streakDays === 'number' ? d.streakDays : 1,
      completedActivities: Array.isArray(d.completedActivities) ? d.completedActivities : [],
      ownedShopItems: Array.isArray(d.ownedShopItems) ? d.ownedShopItems : undefined,
      equippedFrame: d.equippedFrame,
      equippedTitle: d.equippedTitle,
      equippedBanner: d.equippedBanner,
      equippedBadge: d.equippedBadge,
    };
  } catch {
    return null;
  }
}
