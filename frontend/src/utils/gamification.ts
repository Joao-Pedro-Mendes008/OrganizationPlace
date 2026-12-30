import type { DailyPerformance, ShopItem, StudyProgressState } from '../types/domain.ts';

const DAY_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function getProgressStorageKey(userId: string | null | undefined): string {
  const clean = userId && userId.trim().length > 0 ? userId.trim() : 'guest';
  return `orgplace_study_progress_v2_${clean}`;
}

export function buildLast7DaysSkeleton(): DailyPerformance[] {
  const days: DailyPerformance[] = [];
  const now = new Date();
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(now);
    d.setDate(now.getDate() - offset);
    const isoDate = d.toISOString().slice(0, 10);
    days.push({
      dayLabel: DAY_LABELS[d.getDay()],
      isoDate,
      expEarned: 0,
      lessonsCompleted: 0,
      challengesSolved: 0,
    });
  }
  return days;
}

export function createInitialProgressState(): StudyProgressState {
  return {
    totalExp: 0,
    availableExp: 0,
    streakDays: 1,
    completedActivities: [],
    ownedShopItems: [
      'frame-primer-default',
      'title-initiate',
      'banner-primer-dark',
      'badge-starter-commit',
    ],
    equippedFrame: 'frame-primer-default',
    equippedTitle: 'title-initiate',
    equippedBanner: 'banner-primer-dark',
    equippedBadge: 'badge-starter-commit',
    weeklyHistory: buildLast7DaysSkeleton(),
  };
}

export function computeLevelInfo(totalExp: number): {
  level: number;
  currentLevelExp: number;
  nextLevelExp: number;
  progressPercent: number;
  rankLabel: string;
} {
  const expPerLevel = 350;
  const level = Math.floor(Math.max(0, totalExp) / expPerLevel) + 1;
  const currentLevelExp = Math.max(0, totalExp) % expPerLevel;
  const progressPercent = Math.min(100, Math.round((currentLevelExp / expPerLevel) * 100));

  let rankLabel = 'Junior Backend I';
  if (level >= 8) rankLabel = 'Staff Backend Architect';
  else if (level >= 5) rankLabel = 'Senior Backend Engineer';
  else if (level >= 3) rankLabel = 'Mid-Level Backend Developer';

  return {
    level,
    currentLevelExp,
    nextLevelExp: expPerLevel,
    progressPercent,
    rankLabel,
  };
}

export function applyActivityCompletion(
  current: StudyProgressState,
  activityId: string,
  rewardExp: number
): { awarded: boolean; state: StudyProgressState } {
  if (!activityId || rewardExp <= 0 || current.completedActivities.includes(activityId)) {
    return { awarded: false, state: current };
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  const isChallenge = activityId.startsWith('challenge:');
  const baseHistory =
    current.weeklyHistory && current.weeklyHistory.length === 7
      ? current.weeklyHistory
      : buildLast7DaysSkeleton();

  let matchedToday = false;
  const updatedHistory = baseHistory.map((day, idx) => {
    if (day.isoDate === todayIso || (idx === baseHistory.length - 1 && !matchedToday)) {
      matchedToday = true;
      return {
        ...day,
        expEarned: day.expEarned + rewardExp,
        lessonsCompleted: day.lessonsCompleted + (isChallenge ? 0 : 1),
        challengesSolved: day.challengesSolved + (isChallenge ? 1 : 0),
      };
    }
    return day;
  });

  return {
    awarded: true,
    state: {
      ...current,
      totalExp: current.totalExp + rewardExp,
      availableExp: current.availableExp + rewardExp,
      completedActivities: [...current.completedActivities, activityId],
      weeklyHistory: updatedHistory,
    },
  };
}

export function purchaseCustomization(
  current: StudyProgressState,
  item: ShopItem
): { ok: boolean; reason?: string; state: StudyProgressState } {
  if (current.ownedShopItems.includes(item.id)) {
    return { ok: false, reason: 'Item já desbloqueado no seu perfil.', state: current };
  }
  if (current.availableExp < item.costExp) {
    return {
      ok: false,
      reason: `EXP insuficiente (${current.availableExp}/${item.costExp} EXP).`,
      state: current,
    };
  }

  return {
    ok: true,
    state: {
      ...current,
      availableExp: current.availableExp - item.costExp,
      ownedShopItems: [...current.ownedShopItems, item.id],
    },
  };
}

export function equipCustomization(
  current: StudyProgressState,
  item: ShopItem
): StudyProgressState {
  if (!current.ownedShopItems.includes(item.id)) {
    return current;
  }
  switch (item.category) {
    case 'frame':
      return { ...current, equippedFrame: item.id };
    case 'title':
      return { ...current, equippedTitle: item.id };
    case 'banner':
      return { ...current, equippedBanner: item.id };
    case 'badge':
      return { ...current, equippedBadge: item.id };
    default:
      return current;
  }
}
