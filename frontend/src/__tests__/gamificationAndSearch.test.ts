import { AccountError, accountMessage } from '../utils/accountError.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeLevelInfo,
  createInitialProgressState,
  applyActivityCompletion,
  purchaseCustomization,
  equipCustomization,
  getProgressStorageKey,
} from '../utils/gamification.ts';
import { hmacPiiClient } from '../utils/totpClient.ts';
import { TRACKS, searchCurriculum } from '../data/curriculum.ts';
import { SHOP_CATALOG } from '../data/shopCatalog.ts';
import { getPrimer } from '../data/primers.ts';

test('every lesson has a beginner primer (analogy, glossary, common mistake)', () => {
  for (const track of TRACKS) {
    for (const lesson of track.lessons) {
      const pr = getPrimer(lesson.id);
      assert.ok(pr, `Missing primer for ${lesson.id}`);
      assert.ok(pr!.analogy.length > 20 && pr!.glossary.length >= 3 && pr!.commonMistake.length > 5);
    }
  }
});

test('idempotent EXP engine awards EXP once and refuses duplicate EXP farming', () => {
  const initial = createInitialProgressState();
  const afterFirst = applyActivityCompletion(initial, 'lesson:java-1', 120);
  assert.equal(afterFirst.awarded, true);
  assert.equal(afterFirst.state.totalExp, initial.totalExp + 120);
  assert.equal(afterFirst.state.availableExp, initial.availableExp + 120);

  const afterDuplicate = applyActivityCompletion(afterFirst.state, 'lesson:java-1', 120);
  assert.equal(afterDuplicate.awarded, false);
  assert.equal(afterDuplicate.state.totalExp, afterFirst.state.totalExp);
  assert.equal(afterDuplicate.state.availableExp, afterFirst.state.availableExp);
});

test('profile customization store enforces balance checks, prevents double purchase, and equips unlocked items', () => {
  let state = createInitialProgressState();
  state = applyActivityCompletion(state, 'lesson:1', 200).state;
  state = applyActivityCompletion(state, 'challenge:1', 250).state;

  const targetItem = SHOP_CATALOG.find((i) => i.costExp <= 300 && i.costExp > 0)!;
  assert.ok(targetItem);

  const bought = purchaseCustomization(state, targetItem);
  assert.equal(bought.ok, true);
  assert.equal(bought.state.availableExp, state.availableExp - targetItem.costExp);
  assert.equal(bought.state.totalExp, state.totalExp, 'Purchasing spends availableExp but preserves totalExp level');

  const doubleBuy = purchaseCustomization(bought.state, targetItem);
  assert.equal(doubleBuy.ok, false);

  const equipped = equipCustomization(bought.state, targetItem);
  assert.ok(equipped.ownedShopItems.includes(targetItem.id));

  const levelInfo = computeLevelInfo(equipped.totalExp);
  assert.ok(levelInfo.level >= 1);
});

test('curriculum covers all 5 mandatory tracks and deep-dive topics (Security, ETL, WebSockets, Parallelism, MySQL, GitHub)', () => {
  const trackIds = TRACKS.map((t) => t.id);
  assert.deepEqual(trackIds, [
    'java-backend',
    'python-backend',
    'js-backend',
    'databases-mysql',
    'github-workflow',
  ]);

  for (const track of TRACKS) {
    const levels = ['Iniciante', 'Intermediário', 'Avançado'];
    if (track.id === 'java-backend') levels.push('Avançado', 'Avançado');
    assert.deepEqual(
      track.modules.map((m) => m.level),
      levels,
      `Track ${track.id} must progress from Iniciante -> Intermediário -> Avançado`
    );
    assert.ok(track.lessons.length >= 9, `Track ${track.id} must have at least 9 deep lessons (3 per module)`);
    for (const mod of track.modules) {
      assert.ok(mod.lessons.length >= 3, `Module ${mod.id} must have at least 3 lessons`);
    }
    for (const lesson of track.lessons) {
      assert.ok(lesson.moduleId.length > 0, `Lesson ${lesson.id} must belong to a module`);
      assert.ok(lesson.codeExamples.length >= 1, `Lesson ${lesson.id} must include real production code`);
      assert.ok(lesson.officialDocs.length >= 1, `Lesson ${lesson.id} must cite official documentation`);
      assert.ok(lesson.challenge.options.length >= 3, `Lesson ${lesson.id} must have an interactive challenge`);
    }
  }

  assert.ok(searchCurriculum('ETL').length >= 1, 'Must explain ETL with examples');
  const ws = searchCurriculum('WebSockets').filter(hit => hit.trackId === 'java-backend');
  assert.deepEqual(ws.map(hit => hit.lessonId), ['java-ws-servidor', 'java-ws-cliente', 'java-ws-confiabilidade']);
  assert.ok(searchCurriculum('Paralelismo').length >= 1, 'Must explain Parallelism with examples');
  assert.ok(searchCurriculum('MySQL').length >= 1, 'Must cover MySQL deeply');
  assert.ok(searchCurriculum('BCrypt').length >= 1, 'Must cover BCrypt & backend security');
});

test('keyed HMAC-SHA256 PII blind index differs across UIDs (anti-rainbow-table) and storage keys isolate accounts', async () => {
  const hashUserA = await hmacPiiClient('uid_alice', '+5511987654321');
  const hashUserB = await hmacPiiClient('uid_bob', '+5511987654321');
  assert.equal(hashUserA.length, 64);
  assert.notEqual(hashUserA, hashUserB, 'Keyed HMAC must prevent global unsalted rainbow-table reversal');

  assert.notEqual(getProgressStorageKey('uid_alice'), getProgressStorageKey('uid_bob'));
  assert.notEqual(getProgressStorageKey('uid_alice'), getProgressStorageKey(null));
});


test('Java preserves progression, challenge identity, rewards and searchable practice', () => {
  const java = TRACKS.find(track => track.id === 'java-backend')!;
  assert.equal(java.lessons.length, 50);
  assert.equal(java.lessons[0].id, 'java-primeiro-programa');
  assert.equal(java.lessons.at(-1)?.id, 'java-desafio-backend');
  const activities = new Set<string>();
  for (const module of java.modules) {
    for (const lesson of module.lessons) {
      assert.equal(lesson.trackId, java.id);
      assert.equal(lesson.moduleId, module.id);
      assert.equal(java.lessons[lesson.order - 1], lesson);
      assert.equal(lesson.expReward, 120);
      assert.equal(lesson.challenge.expReward, 250);
      for (const id of ['lesson:' + lesson.id, lesson.challenge.id]) {
        assert.ok(!activities.has(id), id);
        activities.add(id);
      }
      const { options, correctOptionId } = lesson.challenge;
      assert.equal(options.filter(option => option.id === correctOptionId).length, 1);
      assert.ok(lesson.practice?.hint, lesson.id);
      assert.ok(lesson.practice.solution);
      assert.ok(searchCurriculum(lesson.practice.prompt).some(hit => hit.lessonId === lesson.id));
      for (const example of lesson.codeExamples) {
        assert.ok(example.usage?.trim(), example.id);
        assert.ok(example.explanationSteps && example.explanationSteps.length >= 2, example.id);
        assert.ok(example.explanationSteps.every(step => step.trim() && step !== example.description));
      }
    }
  }
});

test('Each Java lesson introduces its subject with a searchable definition and example', () => {
  const lessons = TRACKS.find(track => track.id === 'java-backend')!.lessons;
  for (const lesson of lessons) {
    assert.ok(lesson.review, lesson.id);
    assert.ok(lesson.review.question.trim() && lesson.review.answer.trim(), lesson.id);
    assert.ok(searchCurriculum(lesson.review.question).some(hit => hit.lessonId === lesson.id));
    const intro = lesson.introduction;
    assert.ok(intro, lesson.id);
    assert.ok(intro.question.endsWith('?'), lesson.id);
    assert.ok(intro.definition.trim() && intro.example.trim(), lesson.id);
    assert.notEqual(intro.definition, lesson.summary);
    assert.notEqual(intro.example, intro.definition);
  }
  assert.equal(new Set(lessons.map(l => l.introduction?.definition)).size, lessons.length);
  for (const query of ['O que são Generics', 'Generics, ou tipos genéricos', 'lista de nomes declarada']) {
    assert.ok(searchCurriculum(query).some(hit => hit.lessonId === 'java-generics'), query);
  }
});

test('Java introduces tools before using them and indexes practical guidance', () => {
  const lessons = TRACKS.find(track => track.id === 'java-backend')!.lessons;
  for (const [intro, next] of [
    ['java-ler-chamadas', 'java-entrada'],
    ['java-criar-metodos', 'java-metodos'],
    ['java-bibliotecas', 'java-maven'],
    ['java-maven', 'java-testes'],
    ['java-mvc', 'java-ddd'],
    ['java-ddd', 'java-04-spring-di-arquitetura'],
    ['java-rn-typescript', 'java-rn-tela'],
  ]) {
    const index = lessons.findIndex(lesson => lesson.id === intro);
    assert.ok(index >= 0);
    assert.equal(lessons[index + 1]?.id, next);
  }
  const examples = lessons.flatMap(lesson => lesson.codeExamples);
  assert.equal(examples.length, 112);
  assert.equal(new Set(examples.map(example => example.usage)).size, examples.length);
  assert.ok(searchCurriculum('uma senha, preserve').some(hit => hit.lessonId === 'java-ler-chamadas'));
  assert.ok(searchCurriculum('um recibo simples').some(hit => hit.lessonId === 'java-primeiro-programa'));
});

test('Every Java code walkthrough starts on line one and covers the full source in order', () => {
  const examples = TRACKS.find(track => track.id === 'java-backend')!.lessons.flatMap(l => l.codeExamples);
  for (const example of examples) {
    const guide = example.lineGuide;
    assert.ok(guide, example.id);
    const lines = example.code.split('\n');
    assert.equal(guide[0][0], 1, example.id);
    const covered = guide.flatMap(([start, text], index) => {
      const end = guide[index + 1]?.[0] ?? lines.length + 1;
      assert.ok(Number.isInteger(start) && start < end && lines[start - 1]?.trim(), example.id);
      assert.ok(text.trim() && text !== example.description, example.id);
      return lines.slice(start - 1, end - 1);
    });
    assert.deepEqual(covered, lines, example.id);
  }
  assert.ok(searchCurriculum('cada inteiro').some(hit => hit.lessonId === 'java-generics'));
});

test('React Native guides lead from the original Java API to a complete backend challenge', () => {
  const java = TRACKS.find(track => track.id === 'java-backend')!;
  const integration = java.modules.at(-1)!;
  assert.equal(java.modules[2].lessons.at(-1)?.id, 'java-projeto-diario');
  assert.equal(integration.id, 'java-mod-4');
  assert.equal(integration.lessons.filter(lesson => lesson.practice).length, 8);
  assert.ok(integration.lessons.some(lesson => lesson.httpWalkthrough));
  assert.ok(searchCurriculum('onChangeText').some(hit => hit.lessonId === 'java-rn-estado'));
  const examples = java.lessons.flatMap(lesson => lesson.codeExamples);
  assert.equal(new Set(examples.map(example => example.id)).size, examples.length);
  const files = integration.lessons.at(-1)!.codeExamples.map(example => example.title);
  for (const file of ['pom.xml', 'DiarioApplication.java', 'ApiTest.java', 'SessoesController.java', 'application.properties']) {
    assert.ok(files.some(path => path.endsWith(file)), file);
  }
});

test('account notices only expose messages written for the interface', () => {
  const fallback = 'Tente novamente.';
  assert.equal(accountMessage(new Error('service failure: internal id'), fallback), fallback);
  assert.equal(accountMessage({ message: 'private' }, fallback), fallback);
  assert.equal(accountMessage(new AccountError('Confira a senha.'), fallback), 'Confira a senha.');
});

test('weekly progress rolls forward before crediting a new activity', () => {
  const initial = createInitialProgressState();
  const today = initial.weeklyHistory[6].isoDate;
  initial.weeklyHistory.pop();
  initial.weeklyHistory[5].expEarned = 80;
  initial.weeklyHistory.unshift({ ...initial.weeklyHistory[0], isoDate: '2000-01-01' });
  const { state } = applyActivityCompletion(initial, 'lesson:java-entrada', 120);
  assert.equal(state.weeklyHistory.length, 7);
  assert.equal(state.weeklyHistory[5].expEarned, 80);
  assert.equal(state.weeklyHistory[6].isoDate, today);
  assert.equal(state.weeklyHistory[6].expEarned, 120);
});

test('each Java lab includes two runnable examples with explanations and expected output', () => {
  const java = TRACKS.find(track => track.id === 'java-backend')!;
  const labs = java.lessons.filter(lesson =>
    lesson.codeExamples.some(example => example.id === lesson.id + '-main') || lesson.moduleId === 'java-websockets');
  assert.equal(labs.length, 29);
  for (const lab of labs) {
    assert.ok(lab.codeExamples[0].expectedOutput, lab.title);
    const runnable = lab.codeExamples.filter(example =>
      example.language === 'java' && example.code.includes('public static void main') &&
      example.description && example.expectedOutput
    );
    assert.ok(runnable.length >= 2, lab.title);
  }
});

test('Java diagrams connect the build, interface and business rules to searchable lessons', () => {
  const java = TRACKS.find(track => track.id === 'java-backend')!;
  const illustrated = java.lessons.filter(l => l.diagram);
  assert.ok(illustrated.length >= 25);
  for (const id of ['java-maven', 'java-mvc', 'java-ddd', 'java-04-spring-di-arquitetura']) {
    const diagram = illustrated.find(l => l.id === id)?.diagram;
    assert.ok(diagram && diagram.steps.length >= 3);
    assert.ok(searchCurriculum(diagram.title).some(hit => hit.lessonId === id));
    assert.ok(diagram.steps.every(([, title, detail]) => title && detail.length > 20));
  }
});

test('Each illustrated Java lesson has its own drawing, explanation and HTTP context', () => {
  const lessons = TRACKS.find(track=>track.id==='java-backend')!.lessons;
  const diagrams = lessons.flatMap(lesson=>lesson.diagram?[lesson.diagram]:[]);
  const layouts=diagrams.map(d=>d.steps.flatMap(([marks])=>marks.flatMap(mark=>'d' in mark?[mark.d]:[])).join(' '));
  assert.equal(new Set(layouts).size,diagrams.length);
  assert.equal(new Set(diagrams.map(d=>d.title)).size,diagrams.length);
  const explanations=diagrams.flatMap(d=>d.steps.map(([marks,,detail])=>{
    assert.ok(marks.length);
    return detail;
  }));
  assert.equal(new Set(explanations).size,explanations.length);
  for(const topic of ['post','lista','diagnostico']){
    assert.equal(lessons.find(l=>l.id==='java-rn-'+topic)?.httpWalkthrough,topic);
  }
  for(const [slug,term] of [['http','GET /sessoes'],['04-spring-di-arquitetura','/api/courses/java'],['ws-servidor','Eco oi'],['jdbc','rollback'],['testes','29'],['jvm','1024'],['rn-post','salvar(30)']]){
    const drawing=lessons.find(l=>l.id==='java-'+slug)?.diagram;
    assert.ok(drawing?.steps.some(([marks])=>marks.some(mark=>'label' in mark && mark.label.includes(term))),slug);
  }
});

test('Java illustrations follow a unique visible example, a section or the exercise solution', () => {
  const lessons = TRACKS.find(track => track.id === 'java-backend')!.lessons;
  for (const lesson of lessons) {
    const anchor = lesson.diagram?.after;
    if (!anchor) continue;
    if (anchor === 'solution') {
      assert.ok(lesson.practice?.solution, lesson.id);
    } else if ('sectionHeading' in anchor) {
      const sections = lesson.deepDiveSections.filter(section => section.heading === anchor.sectionHeading);
      assert.equal(sections.length, 1, lesson.id);
      if (lesson.id === 'java-pacotes') assert.match(sections[0].content, /curso\.jar/);
    } else {
      const examples = lesson.codeExamples.filter(example => example.id === anchor.exampleId);
      assert.equal(examples.length, 1, lesson.id);
      assert.ok(!examples[0].hideSolution, lesson.id);
    }
  }
  const position = (id: string) => lessons.find(lesson => lesson.id === 'java-' + id)?.diagram?.after;
  assert.deepEqual(position('jdbc'), { exampleId: 'java-jdbc-h2' });
  assert.deepEqual(position('jvm'), { exampleId: 'java-jvm-extra' });
  assert.deepEqual(position('desafio-backend'), { exampleId: 'diario-curl' });
  assert.equal(position('03-collections-generics-streams'), 'solution');
});
