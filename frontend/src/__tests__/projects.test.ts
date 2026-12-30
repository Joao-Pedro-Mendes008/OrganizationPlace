import test from 'node:test';
import assert from 'node:assert/strict';
import { initializeApp, deleteApp } from 'firebase/app';
import { connectFirestoreEmulator, doc, getDocFromServer, getFirestore, updateDoc } from 'firebase/firestore';
import {
  answerInvite,
  createProject,
  inviteMember,
  watchTickets,
  writeTask,
  type Board,
  type Task,
  type Ticket,
} from '../services/projects.ts';
import { publishInvite } from '../services/firestoreChat.ts';
import { generateIdentityKeyPair } from '../utils/e2eeCrypto.ts';

const emulator = process.env.FIRESTORE_EMULATOR_HOST;
test(
  'projeto exige convite, limita administração e rejeita edições antigas',
  { skip: !emulator, timeout: 30000 },
  async (t) => {
    assert.match(emulator!, /^(127\.0\.0\.1|localhost):\d+$/);
    const [host, port] = emulator!.split(':');
    function participant() {
      const uid = crypto.randomUUID();
      const app = initializeApp({ projectId: 'demo-organizationplace' }, uid);
      t.after(() => deleteApp(app));
      const db = getFirestore(app);
      connectFirestoreEmulator(db, host, +port, { mockUserToken: { sub: uid } });
      return { db, uid };
    }
    const owner = participant(),
      guest = participant(),
      other = participant();
    const keys = await generateIdentityKeyPair();
    const code = await publishInvite(guest.db, guest.uid, {
      userId: guest.uid,
      fullName: 'Bia',
      email: '',
      phoneMasked: '',
      twoFactorEnabled: false,
      authProvider: 'local',
      inviteCode: guest.uid.slice(0, 6),
      preferredLang: 'pt-BR',
      publicKeyJwk: keys.publicKeyJwk,
      keyFingerprint: keys.fingerprint,
    });
    const id = crypto.randomUUID();
    const task: Task = {
      title: 'Tela',
      notes: '',
      assignee: owner.uid,
      stage: 'todo',
      id: crypto.randomUUID(),
      revision: 1,
      start: '2026-01-01',
      end: '2026-01-02',
    };
    const board: Board = {
      title: 'Diário',
      members: [owner.uid],
      owner: owner.uid,
      id,
      names: { [owner.uid]: 'Ana' },
      tasks: [task],
    };
    await createProject(owner.db, board);
    const path = 'projects/' + id + '/tasks/' + task.id;
    const denied = { code: 'permission-denied' };
    await assert.rejects(getDocFromServer(doc(guest.db, path)), denied);
    const inbox = new Promise<Ticket>((resolve, reject) => {
      const stop = watchTickets(
        guest.db,
        guest.uid,
        (items) => {
          if (items.length) resolve(items[0]);
        },
        reject,
      );
      t.after(stop);
    });
    await inviteMember(owner.db, board, code);
    const ticket = await inbox;
    await assert.rejects(getDocFromServer(doc(guest.db, path)), denied);
    await assert.rejects(answerInvite(other.db, ticket, true), denied);
    await answerInvite(guest.db, ticket, true);
    await writeTask(guest.db, id, { ...task, stage: 'doing', revision: 2 });
    assert.equal((await getDocFromServer(doc(owner.db, path))).data()?.stage, 'doing');
    await assert.rejects(writeTask(owner.db, id, { ...task, revision: 2 }), denied);
    await assert.rejects(writeTask(other.db, id, { ...task, revision: 3 }), denied);
    await assert.rejects(updateDoc(doc(guest.db, 'projects', id), { owner: guest.uid }), denied);
    await assert.rejects(writeTask(owner.db, id, { ...task, revision: 3, end: '2025-12-31' }), denied);
    await writeTask(owner.db, id, task, true);
  },
);
