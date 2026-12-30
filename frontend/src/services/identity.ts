import { doc, onSnapshot, runTransaction, serverTimestamp, type Firestore } from 'firebase/firestore';

export const interval = 14 * 24 * 60 * 60 * 1000;
export type Identity = { tag: string; avatar: string; changedAt: number };
export const emptyIdentity: Identity = { tag: '', avatar: '', changedAt: 0 };

export function normalizeTag(input: string) {
  const tag = input.trim().replace(/^@/, '').toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(tag)) throw new Error('invalid-tag');
  return tag;
}

const localKey = (uid: string) => 'orgplace_identity_' + uid;
export function localIdentity(uid: string): Identity {
  try {
    return JSON.parse(localStorage.getItem(localKey(uid)) || 'null') || emptyIdentity;
  } catch { return emptyIdentity; }
}

export function watchIdentity(db: Firestore, uid: string, receive: (data: Identity, local: boolean) => void, own: boolean) {
  return onSnapshot(doc(db, 'identities', uid), snapshot => {
    const data = snapshot.data({ serverTimestamps: 'estimate' });
    receive(data ? { tag: data.tag, avatar: data.avatar, changedAt: data.changedAt?.toMillis() ?? 0 } : emptyIdentity, false);
  }, () => {
    if (own) receive(localIdentity(uid), true);
  });
}

export async function updateIdentity(db: Firestore, uid: string, avatar: string, input: string) {
  const ref = doc(db, 'identities', uid);
  const tag = input ? normalizeTag(input) : '';
  await runTransaction(db, async tx => {
    const previous = (await tx.get(ref)).data();
    const changed = tag !== (previous?.tag ?? '');
    if (changed && (!tag || (previous?.changedAt && Date.now() < previous.changedAt.toMillis() + interval))) {
      throw new Error('locked');
    }
    tx.set(ref, { tag, avatar, changedAt: changed ? serverTimestamp() : previous?.changedAt ?? null });
  });
}

export function saveLocalIdentity(uid: string, avatar: string, tag: string) {
  const old = localIdentity(uid);
  if (tag) tag = normalizeTag(tag);
  if (tag !== old.tag && (!tag || (old.changedAt && Date.now() < old.changedAt + interval))) throw new Error('locked');
  const data = { avatar, tag, changedAt: tag === old.tag ? old.changedAt : Date.now() };
  localStorage.setItem(localKey(uid), JSON.stringify(data));
  return data;
}
