import { useCallback, useEffect, useMemo, useState } from 'react';
import { firestoreDb } from '../config/firebase';
import { emptyIdentity, saveLocalIdentity, updateIdentity, watchIdentity, type Identity } from '../services/identity';

export function useIdentity(uid?: string, own = false) {
  const [state, setState] = useState<{ uid: string; data: Identity; local: boolean }>();
  useEffect(() => {
    if (!uid) return;
    return watchIdentity(firestoreDb, uid, (data, local) => setState({ uid, data, local }), own);
  }, [uid, own]);
  const ready = !!uid && state?.uid === uid;
  const local = ready && state.local;
  const save = useCallback(async (avatar: string, tag: string) => {
    if (!uid || !own) throw new Error('unavailable');
    if (local) setState({ uid, data: saveLocalIdentity(uid, avatar, tag), local });
    else await updateIdentity(firestoreDb, uid, avatar, tag);
  }, [uid, own, local]);
  const data = ready ? state.data : emptyIdentity;
  return useMemo(() => ({ ...data, ready, local, save }), [data, ready, local, save]);
}
