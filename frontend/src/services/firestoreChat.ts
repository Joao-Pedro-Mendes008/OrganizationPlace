import {
  collection, doc, FieldPath, limitToLast, orderBy, getDoc, getDocsFromServer, onSnapshot, query, runTransaction,
  serverTimestamp, setDoc, updateDoc, where, type Firestore,
} from 'firebase/firestore';
import type { ChatRoom, EncryptedChatFrame, UserProfile } from '../types/domain.ts';

export class InviteError extends Error {}

export function normalizeInvite(input: string) {
  const compact = input.toUpperCase().replace(/\s/g, '');
  const match = /^(?:ORG-?)?([A-Z0-9]{6})$/.exec(compact);
  if (!match) throw new InviteError('Use o código de seis caracteres do colega, por exemplo ORG-ABC123.');
  return 'ORG-' + match[1];
}

// The private profile owns the canonical code, including for accounts created on another device.
export async function publishInvite(db: Firestore, uid: string, profile: UserProfile) {
  if (!profile.publicKeyJwk || !profile.keyFingerprint) throw new InviteError('Aguarde a preparação do chat.');
  const owner = await getDoc(doc(db, 'users', uid));
  const code = normalizeInvite(owner.data()?.inviteCode || profile.inviteCode);
  const ref = doc(db, 'invites', code);
  await runTransaction(db, async transaction => {
    const invite = await transaction.get(ref);
    if (invite.exists() && invite.data().ownerUid !== uid) {
      throw new InviteError('Esse código já pertence a outra conta. Entre novamente para conferir seu convite.');
    }
    transaction.set(ref, {
      inviteCode: code, ownerUid: uid, displayName: profile.fullName.slice(0, 120),
      publicKeyJwk: profile.publicKeyJwk, keyFingerprint: profile.keyFingerprint,
      preferredLang: profile.preferredLang, createdAt: invite.data()?.createdAt ?? serverTimestamp(),
    });
  });
  // A new browser may have published a new invitation key while existing rooms
  // still point to the old device. Never overwrite the other member's key.
  const rooms = await getDocsFromServer(memberRooms(db, uid));
  await Promise.all(rooms.docs.map(room => {
    if (room.data().memberPublicKeys[uid] !== profile.publicKeyJwk) {
      return updateDoc(room.ref, new FieldPath('memberPublicKeys', uid), profile.publicKeyJwk);
    }
  }));
  return code;
}

function memberRooms(db: Firestore, uid: string) {
  return query(collection(db, 'rooms'), where('memberIds', 'array-contains', uid));
}

export async function acceptInviteViaFirestore(
  db: Firestore, myUid: string, profile: UserProfile, input: string
): Promise<ChatRoom | null> {
  const code = normalizeInvite(input);
  const invite = await getDoc(doc(db, 'invites', code));
  if (!invite.exists()) return null;
  const peer = invite.data();
  if (peer.ownerUid === myUid) throw new InviteError('Você não pode usar seu próprio convite.');
  if (!peer.publicKeyJwk || !profile.publicKeyJwk) {
    throw new InviteError('Peça ao colega que abra o chat e tente novamente.');
  }

  const pair = [myUid, peer.ownerUid as string].sort();
  const roomId = 'room_' + pair.join('_');
  const ref = doc(db, 'rooms', roomId);
  const name = (profile.fullName + ' e ' + peer.displayName).slice(0, 160);

  // Reading a missing room directly is forbidden. Only query rooms the caller belongs to.
  const findRoom = async () => (await getDocsFromServer(memberRooms(db, myUid)))
    .docs.find(snapshot => snapshot.id === roomId);
  let existing = await findRoom();
  if (!existing) {
    try {
      await setDoc(ref, {
        roomId, name, memberIds: pair,
        memberNames: { [myUid]: profile.fullName, [peer.ownerUid]: peer.displayName },
        memberPublicKeys: { [myUid]: profile.publicKeyJwk, [peer.ownerUid]: peer.publicKeyJwk },
        memberLanguages: { [myUid]: profile.preferredLang, [peer.ownerUid]: peer.preferredLang },
        createdBy: myUid, createdAt: serverTimestamp(), lastMessageAt: serverTimestamp(),
      });
    } catch (error) {
      // Simultaneous accepts can race. The immutable creator and timestamp protect the winning write.
      existing = await findRoom();
      if (!existing) throw error;
    }
  }
  if (existing) {
    const data = existing.data();
    if (data.memberIds.length !== 2 || !data.memberIds.includes(peer.ownerUid)) {
      throw new InviteError('Os participantes desta conversa não correspondem ao convite.');
    }
    if (data.memberPublicKeys[myUid] !== profile.publicKeyJwk ||
        data.memberPublicKeys[peer.ownerUid] !== peer.publicKeyJwk) {
      await updateDoc(ref, {
        memberPublicKeys: { [myUid]: profile.publicKeyJwk, [peer.ownerUid]: peer.publicKeyJwk },
      });
    }
  }
  return {
    roomId, name, ownPublicKeyJwk: profile.publicKeyJwk, peerUid: peer.ownerUid, peerName: peer.displayName, peerInviteCode: code,
    peerPublicKeyJwk: peer.publicKeyJwk, peerKeyFingerprint: peer.keyFingerprint,
    peerLang: peer.preferredLang, createdAt: new Date().toISOString(),
  };
}

export function subscribeUserRooms(
  db: Firestore, uid: string, receive: (rooms: ChatRoom[]) => void, onError: () => void
) {
  return onSnapshot(memberRooms(db, uid), snapshot => {
    receive(snapshot.docs.map(room => {
      const data = room.data();
      const peer = (data.memberIds as string[]).find(id => id !== uid)!;
      return {
        roomId: room.id, ownPublicKeyJwk: data.memberPublicKeys[uid], peerUid: peer, name: data.name, peerName: data.memberNames[peer],
        peerInviteCode: '', peerPublicKeyJwk: data.memberPublicKeys[peer],
        peerKeyFingerprint: '', peerLang: data.memberLanguages[peer],
        createdAt: data.createdAt?.toDate()?.toISOString() ?? new Date().toISOString(),
      };
    }));
  }, onError);
}

export function subscribeRoomMessages(
  db: Firestore, roomId: string, receive: (frame: EncryptedChatFrame) => void, onError: () => void,
) {
  const messages = query(collection(db, 'rooms', roomId, 'messages'), orderBy('sentAt'), limitToLast(100));
  return onSnapshot(messages, { includeMetadataChanges: true }, snapshot => {
    for (const change of snapshot.docChanges({ includeMetadataChanges: true })) {
      if (change.type === 'removed' || change.doc.metadata.hasPendingWrites) continue;
      const data = change.doc.data();
      if (data.roomId !== roomId || !data.ciphertext || !data.iv) continue;
      receive({
        messageId: change.doc.id, roomId, senderId: data.senderId,
        senderName: data.senderName || 'Colega', ciphertext: data.ciphertext, iv: data.iv,
        keyFingerprint: data.keyFingerprint, sourceLang: data.sourceLang,
        sentAt: data.sentAt?.toDate()?.toISOString() ?? new Date().toISOString(),
      });
    }
  }, onError);
}

export class ChatKeyChangedError extends Error {}

export async function publishEncryptedFrameToFirestore(
  db: Firestore, uid: string, frame: EncryptedChatFrame,
  keys: { own: string; peer: string; peerUid: string },
) {
  const room = doc(db, 'rooms', frame.roomId);
  const ref = doc(room, 'messages', frame.messageId);
  // If a device changed after encryption, do not acknowledge an unreadable message.
  await runTransaction(db, async transaction => {
    const data = (await transaction.get(room)).data();
    if (!data || data.memberPublicKeys[uid] !== keys.own ||
        data.memberPublicKeys[keys.peerUid] !== keys.peer) {
      throw new ChatKeyChangedError();
    }
    transaction.set(ref, {
      messageId: frame.messageId, roomId: frame.roomId, senderId: uid,
      senderName: frame.senderName.slice(0, 120), ciphertext: frame.ciphertext,
      iv: frame.iv, keyFingerprint: frame.keyFingerprint, sourceLang: frame.sourceLang,
      sentAt: serverTimestamp(),
    });
  });
}
