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
