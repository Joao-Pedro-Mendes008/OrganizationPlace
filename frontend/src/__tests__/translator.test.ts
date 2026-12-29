import test from 'node:test';
import assert from 'node:assert/strict';
import { translatePostDecryption } from '../utils/translator.ts';

test('returns original message untouched when sourceLang matches targetLang', async () => {
  const res = await translatePostDecryption(
    'O pipeline ETL processa lotes com paralelismo seguro.',
    'pt-BR',
    'pt-BR'
  );
  assert.equal(res.wasTranslated, false);
  assert.equal(res.translatedText, 'O pipeline ETL processa lotes com paralelismo seguro.');
});

test('translates foreign peer technical study message locally post-decryption without breaking code identifiers', async () => {
  const resEnToPt = await translatePostDecryption(
    'Hello! How does Spring Boot validate JWT tokens and prevent SQL injection in MySQL?',
    'en',
    'pt-BR'
  );
  assert.equal(resEnToPt.wasTranslated, true);
  assert.ok(resEnToPt.translatedText.includes('JWT'));
  assert.ok(resEnToPt.translatedText.includes('MySQL'));
  assert.notEqual(resEnToPt.translatedText, resEnToPt.originalText);

  const resPtToEn = await translatePostDecryption(
    'Olá! Vamos estudar segurança no backend, WebSockets e banco de dados hoje?',
    'pt-BR',
    'en'
  );
  assert.equal(resPtToEn.wasTranslated, true);
  assert.ok(
    resPtToEn.translatedText.toLowerCase().includes('security') ||
      resPtToEn.translatedText.toLowerCase().includes('backend')
  );
});
