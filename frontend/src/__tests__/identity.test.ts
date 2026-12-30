import test from 'node:test';
import assert from 'node:assert/strict';
import { initializeApp, deleteApp } from 'firebase/app';
import { connectFirestoreEmulator, doc, getDoc, getFirestore, serverTimestamp, updateDoc } from 'firebase/firestore';
import { interval, normalizeTag, updateIdentity } from '../services/identity.ts';

test('nametag aceita @ opcional e controla tamanho e caracteres', () => {
  assert.equal(normalizeTag(' @Ana_23 '), 'ana_23');
  for (const invalid of ['ab', 'a'.repeat(21), 'ana lu', 'Olá!', '@@ana']) {
    assert.throws(() => normalizeTag(invalid));
  }
  assert.equal(interval, 1209600000);
});

const emulator = process.env.FIRESTORE_EMULATOR_HOST;
test('regras impedem alterar a nametag antes de 14 dias, mas liberam a foto', {
  skip: !emulator, timeout: 30000,
}, async t => {
  assert.match(emulator!, /^(127\.0\.0\.1|localhost):\d+$/);
  const [host, port] = emulator!.split(':');
  const projectId = 'demo-organizationplace';
  const uid = crypto.randomUUID();
  function session(user: string) {
    const app = initializeApp({ projectId }, user);
    t.after(() => deleteApp(app));
    const db = getFirestore(app);
    connectFirestoreEmulator(db, host, Number(port), { mockUserToken: { sub: user } });
    return db;
  }
  const db = session(uid);
  const other = session(crypto.randomUUID());
  const ref = doc(db, 'identities', uid);
  const photo = 'data:image/jpeg;base64,/9j/2Q==';
  await updateIdentity(db, uid, photo, '');
  await updateIdentity(db, uid, photo, 'ana');
  const before = (await getDoc(ref)).data()!.changedAt;
  await updateIdentity(db, uid, '', 'ana');
  assert.ok(before.isEqual((await getDoc(ref)).data()!.changedAt));
  await assert.rejects(updateIdentity(db, uid, '', 'outra'), /locked/);
  const denied = { code: 'permission-denied' };
  await assert.rejects(updateDoc(ref, { tag: 'outra', changedAt: serverTimestamp() }), denied);
  await assert.rejects(updateDoc(ref, { tag: '', changedAt: null }), denied);
  await assert.rejects(updateDoc(ref, { changedAt: new Date(0) }), denied);
  await assert.rejects(updateDoc(ref, { avatar: 'https://example.org' }), denied);
  await assert.rejects(updateDoc(doc(other, 'identities', uid), { avatar: photo }), denied);

  // Seed an expired timestamp using the loopback emulator's administrative API.
  const url = 'http://' + emulator + '/v1/projects/' + projectId +
    '/databases/(default)/documents/identities/' + uid + '?updateMask.fieldPaths=changedAt';
  const response = await fetch(url, {
    method: 'PATCH', headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: { changedAt: { timestampValue: new Date(Date.now() - interval - 5000).toISOString() } } }),
  });
  assert.equal(response.status, 200);
  await updateIdentity(db, uid, photo, 'outra');
  assert.equal((await getDoc(ref)).data()!.tag, 'outra');
});
