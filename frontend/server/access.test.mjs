import { test } from 'node:test';
import assert from 'node:assert/strict';
import { protectedTracks } from './access.mjs';

function response() {
  return {
    statusCode: 200,
    headers: {},
    setHeader(name, value) {
      this.headers[name] = value;
    },
    end(body) {
      this.body = body;
    },
  };
}
test('trilhas recusam sessão ausente ou inválida antes de ler o conteúdo', async () => {
  let reads = 0;
  const route = protectedTracks(() => {
    reads++;
    return 'private';
  }, {});
  for (const authorization of [undefined, 'Bearer invalid', 'Spring invalid']) {
    const res = response();
    await route({ headers: { authorization }, method: 'GET' }, res);
    assert.equal(res.statusCode, 401);
    assert.equal(res.body, '{}');
    assert.match(res.headers['Cache-Control'], /no-store/);
  }
  assert.equal(reads, 0);
});
test('trilhas são entregues somente após confirmação da sessão', async () => {
  const res = response();
  await protectedTracks(
    () => 'private',
    {},
    async (auth) => auth === 'valid',
  )({ headers: { authorization: 'valid' }, method: 'GET' }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body, 'private');
  assert.match(res.headers['Cache-Control'], /no-store/);
});
test('erro do serviço de autenticação mantém conteúdo fechado', async () => {
  const res = response();
  await protectedTracks(
    () => 'private',
    {},
    async () => {
      throw Error();
    },
  )({ headers: {}, method: 'GET' }, res);
  assert.equal(res.statusCode, 503);
  assert.equal(res.body, '{}');
});

test('função de produção entrega aulas e glossários com sessão Firebase válida sem arquivos de build', async (t) => {
  const { generateKeyPair, exportJWK, SignJWT } = await import('jose');
  const { default: handler } = await import('../api/tracks.mjs');
  const { privateKey, publicKey } = await generateKeyPair('RS256');
  const kid = 'local-test';
  const key = { ...(await exportJWK(publicKey)), kid, alg: 'RS256' };
  t.mock.method(globalThis, 'fetch', async (url) => {
    assert.equal(
      String(url),
      'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com',
    );
    return Response.json({ keys: [key] });
  });
  const project = process.env.VITE_FIREBASE_PROJECT_ID || 'organization-place-2026';
  for (const provider of ['password', 'google.com', 'anonymous']) {
    const token = await new SignJWT({
      firebase: { sign_in_provider: provider },
      auth_time: Math.floor(Date.now() / 1000),
    })
      .setProtectedHeader({ alg: 'RS256', kid })
      .setSubject('test-user')
      .setIssuer('https://securetoken.google.com/' + project)
      .setAudience(project)
      .setIssuedAt()
      .setExpirationTime('2m')
      .sign(privateKey);
    const res = response();
    await handler({ method: 'GET', headers: { authorization: 'Bearer ' + token } }, res);
    if (provider === 'anonymous') {
      assert.equal(res.statusCode, 401);
      assert.equal(res.body, '{}');
      continue;
    }
    assert.equal(res.statusCode, 200);
    const tracks = JSON.parse(res.body);
    assert.equal(tracks.length, 5);
    const lessons = tracks.flatMap((track) => track.lessons);
    assert.ok(lessons.length >= 83);
    assert.ok(lessons.every((l) => l.primer?.glossary?.length && l.challenge));
  }
});
