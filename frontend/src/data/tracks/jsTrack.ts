import type { Track, TrackModule } from '../../types/domain.ts';

const modules: TrackModule[] = [
  // =========================================================================
  // MÓDULO 1 — INICIANTE
  // =========================================================================
  {
    id: 'js-mod-1',
    order: 1,
    level: 'Iniciante',
    title: 'Módulo 1: Fundamentos de JS Moderno, TypeScript & Node.js',
    description:
      'ES2024, Closures, Promises/`async-await`, TypeScript strict com Zod em runtime, Event Loop V8, Streams e controle de Backpressure.',
    lessons: [
      {
        id: 'js-01-es2024-promises-async',
        trackId: 'js-backend',
        moduleId: 'js-mod-1',
        order: 1,
        title: 'JavaScript Moderno no Servidor: Closures, Map/Set, Promises e Async/Await',
        category: 'Fundamentos',
        estimatedMinutes: 20,
        expReward: 120,
        summary:
          'Construa base sólida em JavaScript para backend: `const`/`let`, imutabilidade, Closures para encapsulamento, `Map`/`Set` seguros contra Prototype Pollution e paralelismo assíncrono com `Promise.allSettled`.',
        deepDiveSections: [
          {
            heading: 'Por Que `Map` Vence Objetos Literais `{}` Como Dicionário no Backend',
            content:
              'Quando um iniciante usa `const cache = {}; cache[userInput] = valor;`, chaves especiais como `__proto__`, `constructor` ou `toString` colidem com o protótipo do objeto (porta de entrada para **Prototype Pollution**). No backend JavaScript moderno, use **`new Map()`** e **`new Set()`** para dicionários dinâmicos: além de imunes a colisão de protótipo, têm inserção/remoção mais rápida sob alta rotatividade. Para múltiplas chamadas assíncronas independentes, use `Promise.all()` ou `Promise.allSettled()` em vez de `await` sequencial (eliminando waterfalls).',
            keyTakeaways: [
              'Prefira `Promise.all` para I/O independente — reduz latência pela metade ou mais.',
              'Sempre trate rejeições de Promises para evitar crashes por `UnhandledPromiseRejection`.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'js-map-promise-all-code',
            title: 'Eliminando Waterfalls com Promise.allSettled + Cache Seguro com Map',
            language: 'typescript',
            description: 'Carrega perfil e métricas em paralelo com isolamento de falha e dicionário livre de colisão de protótipo.',
            code: `const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export async function loadUserDashboardParallel(userId: string) {
  // Executa as 2 operações independentes em paralelo (zero waterfall!)
  const [profileRes, statsRes] = await Promise.allSettled([
    fetchProfileFromDb(userId),
    fetchWeeklyStatsFromCache(userId),
  ]);

  if (profileRes.status === 'rejected') {
    throw new Error('Falha crítica ao carregar perfil');
  }

  return {
    profile: profileRes.value,
    stats: statsRes.status === 'fulfilled' ? statsRes.value : { exp: 0, fallback: true },
  };
}`,
            securityTip: 'Usar `Map` no lugar de `{}` para contadores indexados por IP ou chave do usuário elimina ataques de colisão com `Object.prototype`.',
          },
        ],
        proTips: [
          'Use `structuredClone(obj)` nativo do Node.js 18+ para cópias profundas imutáveis em vez de hacks com `JSON.parse(JSON.stringify(...))`.',
        ],
        officialDocs: [
          {
            title: 'MDN — Using Promises & Promise.allSettled',
            url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises',
            provider: 'MDN Web Docs',
          },
        ],
        challenge: {
          id: 'challenge:js-01',
          prompt: 'Em uma rota backend Node.js que precisa consultar 2 serviços independentes (cada um levando 150ms), qual abordagem entrega menor tempo de resposta?',
          codeContext: '// Serviço A: 150ms | Serviço B: 150ms',
          options: [
            {
              id: 'a',
              text: 'Disparar ambos juntos com `Promise.all([fetchA(), fetchB()])`, concluindo em ~150ms em vez de 300ms.',
              explanation: 'Correto! Elimina o waterfall sequencial e aproveita o I/O não-bloqueante do Node.js.',
            },
            {
              id: 'b',
              text: 'Usar dois `await` sequenciais dentro de um `while(true)`.',
              explanation: 'Incorreto: dobra a latência sem necessidade.',
            },
            {
              id: 'c',
              text: 'Usar `fs.readFileSync` antes de cada requisição.',
              explanation: 'Incorreto: operações síncronas travam o Event Loop.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
      {
        id: 'js-02-typescript-strict-zod',
        trackId: 'js-backend',
        moduleId: 'js-mod-1',
        order: 2,
        title: 'TypeScript Strict no Backend: Generics, Utility Types e Zod em Runtime',
        category: 'Fundamentos',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Configure `strict: true` no `tsconfig.json`, domine `Pick`/`Omit`/`Record`/Discriminated Unions e valide toda entrada HTTP em runtime com **Zod `.strict()`**.',
        deepDiveSections: [
          {
            heading: 'Tipos em Tempo de Compilação vs Validação Real em Runtime',
            content:
              'TypeScript elimina classes inteiras de bugs durante o desenvolvimento, mas **todos os tipos desaparecem** quando o código vira JavaScript no Node.js. Portanto, jamais faça cast cego (`req.body as UserInput`). Combine TypeScript `strict: true` com **Zod**: você escreve o schema uma única vez, valida o payload em runtime rejeitando campos maliciosos com `.strict()` e infere o tipo estático com `z.infer<typeof Schema>`!',
            keyTakeaways: [
              'Use `unknown` em blocos `catch (err: unknown)` e trate o tipo antes de acessar `err.message`.',
              'Discriminated Unions (`{ ok: true; data: T } | { ok: false; error: string }`) tornam erros explícitos e checáveis pelo compilador.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'node-zod-middleware-code',
            title: 'Validação Estrita com Zod + Inferência TypeScript Automática',
            language: 'typescript',
            description: 'Valida contratos HTTP em runtime garantindo tipos estáticos e sanitização contra chaves maliciosas.',
            code: `import { z } from 'zod';
import type { FastifyInstance } from 'fastify';

// .strict() rejeita qualquer campo extra (__proto__, constructor, isAdmin, etc.)
const CreateStudyInviteSchema = z
  .object({
    roomName: z.string().trim().min(3).max(80),
    maxMembers: z.number().int().min(2).max(10).default(4),
    peerLanguage: z.enum(['pt-BR', 'en', 'es', 'fr', 'de']),
  })
  .strict();

export type CreateStudyInviteInput = z.infer<typeof CreateStudyInviteSchema>;

export async function registerInviteRoutes(app: FastifyInstance) {
  app.post('/api/invites', async (request, reply) => {
    const parsed = CreateStudyInviteSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: 'VALIDATION_ERROR',
        issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      });
    }
    return reply.status(201).send(parsed.data);
  });
}`,
            securityTip: 'Usar `.strict()` no Zod evita Mass Assignment e Prototype Pollution em merges de objetos no JavaScript!',
          },
        ],
        proTips: [
          'Ative `"noUncheckedIndexedAccess": true` no `tsconfig.json` para evitar acessar elementos `undefined` em arrays e dicionários.',
        ],
        officialDocs: [
          {
            title: 'Zod TypeScript-First Schema Validation',
            url: 'https://zod.dev/',
            provider: 'Zod Docs',
          },
        ],
        challenge: {
          id: 'challenge:js-1',
          prompt: 'Por que usar apenas `const body = req.body as CreateUserDto` no TypeScript NÃO protege um backend Node.js contra payloads maliciosos?',
          codeContext: 'const body = req.body as { email: string; role?: "user" };',
          options: [
            {
              id: 'a',
              text: 'Porque `as` é apagado na compilação para JS; em runtime um atacante pode enviar tipos errados ou campos extras sem qualquer checagem.',
              explanation: 'Exato! Tipos TypeScript existem apenas em compilação; em runtime valide sempre com Zod/Ajv.',
            },
            {
              id: 'b',
              text: 'Porque o operador `as` desativa o HTTPS.',
              explanation: 'Incorreto.',
            },
            {
              id: 'c',
              text: 'Porque o V8 converte objetos em arrays.',
              explanation: 'Incorreto.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
      {
        id: 'js-event-loop-workers-zod',
        trackId: 'js-backend',
        moduleId: 'js-mod-1',
        order: 3,
        title: 'Runtime Node.js: Event Loop V8, Libuv, Streams e Backpressure',
        category: 'Fundamentos',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Entenda as fases do Event Loop (`timers`, `poll`, `check`, microtasks), por que Streams com `pipeline()` economizam 95% de RAM e como evitar Event Loop Blocking.',
        deepDiveSections: [
          {
            heading: 'Streams e Backpressure em Servidores com Pouca RAM',
            content:
              'Ler um arquivo de 200 MB com `fs.promises.readFile()` em um servidor de 512 MB derruba o processo com `FATAL ERROR: Reached heap limit` se 3 usuários baixarem ao mesmo tempo. Usando **`stream.pipeline(source, transform, response)`**, o Node.js lê pequenos pedaços (64 KB) e aplica **Backpressure** automático: se a internet do cliente for lenta, o Node pausa a leitura do disco até o buffer de rede esvaziar!',
            keyTakeaways: [
              'Use `stream/promises` (`pipeline`) em vez de `.pipe()` antigo, pois `pipeline` propaga erros e fecha descritores automaticamente.',
              'Nunca use funções `*Sync` (`readFileSync`, `pbkdf2Sync`) dentro de rotas HTTP.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'node-stream-pipeline-code',
            title: 'Streaming GZIP com Backpressure Automático via stream/promises',
            language: 'typescript',
            description: 'Comprime e envia exports grandes com uso constante de poucos kilobytes de RAM.',
            code: `import { createReadStream } from 'node:fs';
import { createGzip } from 'node:zlib';
import { pipeline } from 'node:stream/promises';
import type { ServerResponse } from 'node:http';

export async function streamExportCsvGzip(safeFilePath: string, res: ServerResponse) {
  res.writeHead(200, {
    'Content-Type': 'text/csv; charset=utf-8',
    'Content-Encoding': 'gzip',
    'Cache-Control': 'private, no-store',
  });

  // Backpressure automático + limpeza de file descriptors em caso de abort do cliente
  await pipeline(createReadStream(safeFilePath), createGzip({ level: 6 }), res);
}`,
            securityTip: 'Sempre defina `Cache-Control: private, no-store` em downloads que contenham dados privados do usuário para impedir cache em proxies intermediários.',
          },
        ],
        proTips: [
          'Microtasks (`Promise.then`, `queueMicrotask`) rodam antes da próxima fase de I/O — recursão infinita de Promises trava o servidor por Starvation.',
        ],
        officialDocs: [
          {
            title: 'Node.js Official Guide: Don’t Block the Event Loop',
            url: 'https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop',
            provider: 'Node.js Docs',
          },
        ],
        challenge: {
          id: 'challenge:js-03',
          prompt: 'O que o mecanismo de **Backpressure** em `stream.pipeline()` faz quando o cliente está em uma conexão 3G muito lenta?',
          codeContext: 'await pipeline(createReadStream(path), createGzip(), res);',
          options: [
            {
              id: 'a',
              text: 'Pausa temporariamente a leitura da fonte até o buffer de escrita esvaziar, mantendo o consumo de RAM baixo e estável.',
              explanation: 'Correto! Impede que dados não enviados se acumulem na memória até causar OOM.',
            },
            {
              id: 'b',
              text: 'Descarta metade das linhas do arquivo silenciosamente.',
              explanation: 'Incorreto: nenhum dado é perdido.',
            },
            {
              id: 'c',
              text: 'Carrega o arquivo inteiro na RAM antes de enviar o primeiro byte.',
              explanation: 'Incorreto: esse é o anti-padrão de `readFile`.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
    ],
  },

  // =========================================================================
  // MÓDULO 2 — INTERMEDIÁRIO
  // =========================================================================
  {
    id: 'js-mod-2',
    order: 2,
    level: 'Intermediário',
    title: 'Módulo 2: Fastify/NestJS, Bancos de Dados & Segurança Node.js',
    description:
      'Arquitetura modular com Fastify/NestJS, ORM seguro (Prisma/Drizzle), prevenção de SQLi, Helmet, Rate Limiting Token Bucket e defesa contra ReDoS.',
    lessons: [
      {
        id: 'js-04-fastify-nestjs-arquitetura',
        trackId: 'js-backend',
        moduleId: 'js-mod-2',
        order: 4,
        title: 'Arquitetura com Fastify & NestJS: Plugins, Hooks e Error Handling',
        category: 'Implementação & Frameworks',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Compare Express, Fastify e NestJS com critérios de engenharia: encapsulamento de plugins, serialização acelerada com JSON Schema e shutdown gracioso (`SIGTERM`).',
        deepDiveSections: [
          {
            heading: 'Fastify vs NestJS e Graceful Shutdown em Containers',
            content:
              '**Fastify** entrega até 2x–3x mais throughput e menos uso de CPU que Express graças ao `fast-json-stringify` e validação compilada via Ajv. Já o **NestJS** oferece arquitetura opinativa inspirada em Spring/Angular (Modules, Guards, Interceptors, DI) e pode inclusive rodar **sobre o FastifyAdapter**! Em nuvens como Render, ao fazer novo deploy o Linux envia `SIGTERM`: implementar **Graceful Shutdown** (`app.close()`) garante que requisições em andamento terminem sem corromper gravações no banco.',
            keyTakeaways: [
              'Trate `SIGTERM` e `SIGINT` fechando o servidor HTTP e o pool de banco de dados ordenadamente.',
              'Centralize erros no `setErrorHandler` (Fastify) ou `ExceptionFilter` (NestJS).',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'node-graceful-shutdown-code',
            title: 'Fastify Bootstrap com Logging Estruturado e Graceful Shutdown (SIGTERM)',
            language: 'typescript',
            description: 'Evita derrubar requisições ativas durante deploys contínuos no Render ou Kubernetes.',
            code: `import Fastify from 'fastify';

export function buildServer() {
  const app = Fastify({
    logger: { level: process.env.LOG_LEVEL ?? 'info', redact: ['req.headers.authorization'] },
    bodyLimit: 256 * 1024, // 256KB teto global contra payloads gigantes
  });

  app.get('/api/health', async () => ({ status: 'UP' }));

  const shutdown = async (signal: string) => {
    app.log.info({ signal }, 'Iniciando graceful shutdown...');
    await app.close();
    process.exit(0);
  };

  process.once('SIGTERM', () => void shutdown('SIGTERM'));
  process.once('SIGINT', () => void shutdown('SIGINT'));
  return app;
}`,
            securityTip: 'Configure `redact: ["req.headers.authorization", "req.body.password"]` no logger (Pino) para garantir que tokens JWT nunca sejam gravados em logs!',
          },
        ],
        proTips: [
          'Sempre defina `bodyLimit` no servidor HTTP para impedir ataques de exaustão de memória via JSONs de 50 MB.',
        ],
        officialDocs: [
          {
            title: 'Fastify Official Documentation — Getting Started & Lifecycle',
            url: 'https://fastify.dev/docs/latest/Reference/Lifecycle/',
            provider: 'Fastify Docs',
          },
        ],
        challenge: {
          id: 'challenge:js-04',
          prompt: 'Por que configurar `redact: ["req.headers.authorization"]` no logger estruturado (Pino/Winston) é uma medida crítica de segurança?',
          codeContext: 'logger: { redact: ["req.headers.authorization", "req.body.password"] }',
          options: [
            {
              id: 'a',
              text: 'Impede que tokens JWT Bearer e senhas vazem em texto claro para sistemas de observabilidade/logs acessados por terceiros.',
              explanation: 'Correto! Logs vazados com JWTs ativos permitem sequestro imediato de sessão.',
            },
            {
              id: 'b',
              text: 'Remove o cabeçalho Authorization antes de autenticar o usuário.',
              explanation: 'Incorreto: `redact` afeta apenas a saída de log, não a requisição real.',
            },
            {
              id: 'c',
              text: 'Desabilita o CORS.',
              explanation: 'Incorreto.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
      {
        id: 'js-05-prisma-drizzle-sqli',
        trackId: 'js-backend',
        moduleId: 'js-mod-2',
        order: 5,
        title: 'Persistência Tipada com Prisma / Drizzle ORM e Prevenção de SQL Injection',
        category: 'Implementação & Frameworks',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Consultas 100% tipadas no MySQL/PostgreSQL, transações interativas, seleção explícita de colunas (`select`) e cuidados ao usar `$queryRaw` sem abrir SQL Injection.',
        deepDiveSections: [
          {
            heading: 'Raw Queries Seguras (`Prisma.sql` Tagged Template) vs `$queryRawUnsafe`',
            content:
              'ORMs modernos como **Prisma** e **Drizzle** parametrizam consultas automaticamente. O perigo surge quando o desenvolvedor precisa de SQL avançado e chama `$queryRawUnsafe("SELECT ... " + userInput)` — reabrindo SQL Injection! Use sempre o tagged template **`prisma.$queryRaw\`SELECT ... WHERE id = ${userId}\`**`, que converte automaticamente `${userId}` em parâmetro bind (`?` / `$1`). Além disso, use `select: { id: true, fullName: true }` para nunca trazer `passwordHash` do banco sem necessidade.',
            keyTakeaways: [
              'Instancie o `PrismaClient` como singleton no módulo (nunca dê `new PrismaClient()` dentro de cada rota, senão o pool de conexões explode!).',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'node-prisma-safe-raw-code',
            title: 'Transação Atômica e Raw Query Parametrizada Segura no Prisma',
            language: 'typescript',
            description: 'Debita EXP com segurança contra Race Condition e consulta analítica parametrizada.',
            code: `import { Prisma, type PrismaClient } from '@prisma/client';

export async function debitExpAtomic(prisma: PrismaClient, userId: string, costExp: number) {
  return prisma.$transaction(async (tx) => {
    const updated = await tx.studyProgress.updateMany({
      where: { userId, availableExp: { gte: costExp } },
      data: { availableExp: { decrement: costExp } },
    });

    if (updated.count !== 1) {
      throw new Error('INSUFFICIENT_EXP');
    }

    // Tagged template parametriza userId automaticamente (ZERO SQL Injection!)
    const summary = await tx.$queryRaw<{ available_exp: number }[]>(
      Prisma.sql\`SELECT available_exp FROM study_progress WHERE user_id = \${userId}\`
    );
    return summary[0];
  });
}`,
            securityTip: 'Banir `$queryRawUnsafe` via regra de ESLint impede que SQL Injection entre acidentalmente em revisões futuras.',
          },
        ],
        proTips: [
          'Em ambientes serverless (Vercel Functions), limite o tamanho do pool (`connection_limit=5`) ou use um pooler (ProxySQL / PgBouncer).',
        ],
        officialDocs: [
          {
            title: 'Prisma Raw Database Access & SQL Injection Prevention',
            url: 'https://www.prisma.io/docs/orm/prisma-client/using-raw-sql/raw-queries',
            provider: 'Prisma Docs',
          },
        ],
        challenge: {
          id: 'challenge:js-05',
          prompt: 'Qual a diferença crítica entre `prisma.$queryRaw\`SELECT * FROM users WHERE email = ${email}\`` e `prisma.$queryRawUnsafe(\`SELECT * FROM users WHERE email = "${email}"\`)`?',
          codeContext: '// Ambas usam template literal, mas uma é segura e a outra é vulnerável!',
          options: [
            {
              id: 'a',
              text: '`$queryRaw` usa Tagged Template que transforma `${email}` em Prepared Statement parametrizado; `$queryRawUnsafe` concatena texto puro permitindo SQL Injection.',
              explanation: 'Correto! Nunca use `$queryRawUnsafe` com entrada do usuário.',
            },
            {
              id: 'b',
              text: 'Ambas são idênticas e igualmente seguras.',
              explanation: 'Falso: `$queryRawUnsafe` é vulnerável.',
            },
            {
              id: 'c',
              text: '`$queryRaw` só funciona com MongoDB.',
              explanation: 'Incorreto.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
      {
        id: 'js-06-seguranca-helmet-ratelimit-redos',
        trackId: 'js-backend',
        moduleId: 'js-mod-2',
        order: 6,
        title: 'Segurança Node.js: Helmet, Rate Limit Token Bucket e Defesa contra ReDoS',
        category: 'Segurança & Produção',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Blinde seu backend Node.js contra ataques de força bruta, headers ausentes, Regular Expression DoS (ReDoS) e XSS.',
        deepDiveSections: [
          {
            heading: 'ReDoS (Catastrophic Backtracking) e Rate Limiting na Prática',
            content:
              'Como o Event Loop do Node.js é single-threaded, uma única Regex vulnerável como `/^([a-zA-Z0-9]+)+@/` recebendo `"aaaaaaaaaaaaaaaaaaaaaaaaaaaa!"` pode travar a CPU por **horas**, derrubando todos os usuários conectados com apenas 1 requisição HTTP! Use validadores lineares (como `Zod` ou `validator.js`), cabeçalhos de segurança (`@fastify/helmet` / `helmet`) e **Rate Limiting** por IP/usuário com limites mais rígidos nas rotas de login/recuperação de senha.',
            keyTakeaways: [
              'Evite quantificadores aninhados (`(a+)+`, `(.*a){x}`) em expressões regulares aplicadas sobre entrada do usuário.',
              'Sempre configure `trustProxy: true` atrás de Render/Cloudflare para que o Rate Limit bloqueie o IP real do cliente e não o IP do proxy!',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'node-rate-limit-token-bucket',
            title: 'Rate Limiter Token Bucket Leve em Memória Limitada (Zero Leak)',
            language: 'typescript',
            description: 'Protege rotas de autenticação com limite rígido de memória para containers gratuitos.',
            code: `export function createBoundedRateLimiter(maxPerMinute: number, maxBuckets = 2048) {
  const buckets = new Map<string, { minute: number; hits: number }>();

  return function allowRequest(clientIp: string): { allowed: boolean; retryAfterSec: number } {
    const currentMinute = Math.floor(Date.now() / 60_000);

    if (buckets.size >= maxBuckets) {
      for (const [key, entry] of buckets) {
        if (entry.minute < currentMinute) buckets.delete(key);
      }
    }

    const existing = buckets.get(clientIp);
    if (!existing || existing.minute !== currentMinute) {
      buckets.set(clientIp, { minute: currentMinute, hits: 1 });
      return { allowed: true, retryAfterSec: 0 };
    }

    existing.hits += 1;
    return {
      allowed: existing.hits <= maxPerMinute,
      retryAfterSec: existing.hits <= maxPerMinute ? 0 : 60,
    };
  };
}`,
            securityTip: 'Limitar `maxBuckets` impede que um atacante usando milhares de IPs diferentes transforme seu próprio Rate Limiter em um vazamento de memória (OOM)!',
          },
        ],
        proTips: [
          'Com múltiplas instâncias em produção, mova o contador do Rate Limiter para Redis usando script Lua atômico (`INCR` + `EXPIRE`).',
        ],
        officialDocs: [
          {
            title: 'OWASP Regular Expression Denial of Service (ReDoS)',
            url: 'https://owasp.org/www-community/attacks/Regular_expression_Denial_of_Service_-_ReDoS',
            provider: 'OWASP',
          },
        ],
        challenge: {
          id: 'challenge:js-06',
          prompt: 'Por que um ataque ReDoS (Regex com backtracking exponencial) é ainda mais catastrófico em um backend Node.js do que em um servidor multi-thread tradicional?',
          codeContext: 'const badRegex = /^([a-z]+)+$/;',
          options: [
            {
              id: 'a',
              text: 'Porque trava a única thread do Event Loop V8, impedindo que qualquer outro usuário conectado receba resposta ou health-check.',
              explanation: 'Correto! Uma única requisição maliciosa congela o processo inteiro.',
            },
            {
              id: 'b',
              text: 'Porque o Node.js não suporta expressões regulares.',
              explanation: 'Incorreto.',
            },
            {
              id: 'c',
              text: 'Porque o ReDoS expõe o arquivo `.env` automaticamente.',
              explanation: 'Incorreto: ReDoS é um ataque de disponibilidade (DoS).',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
    ],
  },

  // =========================================================================
  // MÓDULO 3 — AVANÇADO
  // =========================================================================
  {
    id: 'js-mod-3',
    order: 3,
    level: 'Avançado',
    title: 'Módulo 3: Worker Threads, WebSockets E2EE & Integração Full-Stack',
    description:
      'Paralelismo multi-core com `worker_threads`, WebSockets RFC 6455 em produção com E2EE (ECDH + AES-256-GCM) e padrões resilientes de integração Frontend ↔ Backend.',
    lessons: [
      {
        id: 'js-07-worker-threads-paralelismo',
        trackId: 'js-backend',
        moduleId: 'js-mod-3',
        order: 7,
        title: 'Paralelismo Real no Node.js: `worker_threads` e Monitoramento do Event Loop',
        category: 'Segurança & Produção',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Descarregue cálculos pesados de CPU (criptografia, geração de relatórios, compressão) para threads reais com `node:worker_threads` e meça lag do loop com `monitorEventLoopDelay`.',
        deepDiveSections: [
          {
            heading: 'Quando Usar `worker_threads` em Vez do Event Loop Principal',
            content:
              'Diferente de I/O assíncrono, tarefas CPU-bound (redimensionamento de imagem, parsing pesado, cálculos criptográficos síncronos) bloqueiam o V8. O módulo nativo **`node:worker_threads`** executa código JavaScript em paralelo em múltiplos núcleos da CPU, cada um com seu próprio Event Loop isolado, comunicando-se via `postMessage` ou `SharedArrayBuffer`. Em produção, use um **pool fixo de workers** (ex: `piscina`) em vez de criar um novo Worker a cada requisição HTTP!',
            keyTakeaways: [
              'Criar `new Worker()` por requisição é caro (~30–50ms + RAM); reutilize um pool fixo dimensionado às vCPUs.',
              'Monitore `monitorEventLoopDelay({ resolution: 20 })` para alertar se p99 do loop passar de 50ms.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'node-worker-threads-code',
            title: 'Execução Paralela em Worker Thread + Monitor de Latência do Event Loop',
            language: 'typescript',
            description: 'Mantém o Event Loop principal livre (<5ms) enquanto uma tarefa pesada roda em paralelo.',
            code: `import { Worker } from 'node:worker_threads';
import { monitorEventLoopDelay } from 'node:perf_hooks';

const loopMonitor = monitorEventLoopDelay({ resolution: 20 });
loopMonitor.enable();

export function getEventLoopLagMs(): number {
  return Math.round(loopMonitor.percentile(99) / 1e6);
}

export function runCpuTaskInWorker<T>(workerScriptUrl: URL, payload: unknown): Promise<T> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(workerScriptUrl, { workerData: payload });
    worker.once('message', (result: T) => resolve(result));
    worker.once('error', reject);
    worker.once('exit', (code) => {
      if (code !== 0) reject(new Error(\`Worker finalizado com código \${code}\`));
    });
  });
}`,
            securityTip: 'Sempre defina um timeout para encerrar workers (`worker.terminate()`) caso um input malicioso cause loop infinito na thread secundária.',
          },
        ],
        proTips: [
          'Se o lag p99 do Event Loop subir acima de 100ms, investigue imediatamente logs de JSON grandes, Regexes ou criptografia síncrona.',
        ],
        officialDocs: [
          {
            title: 'Node.js Worker Threads Official API Documentation',
            url: 'https://nodejs.org/api/worker_threads.html',
            provider: 'Node.js Docs',
          },
        ],
        challenge: {
          id: 'challenge:js-07',
          prompt: 'Qual a forma recomendada de usar `worker_threads` em uma API Node.js de alto tráfego?',
          codeContext: '// Requisições concorrentes precisando de cálculo intensivo de CPU',
          options: [
            {
              id: 'a',
              text: 'Manter um pool reutilizável de workers limitado ao número de vCPUs disponíveis, com timeout de segurança.',
              explanation: 'Correto! Evita o custo repetido de inicializar instâncias V8 a cada requisição e protege a RAM.',
            },
            {
              id: 'b',
              text: 'Instanciar 500 `new Worker()` simultâneos em um container de 512 MB.',
              explanation: 'Causa OOM instantâneo.',
            },
            {
              id: 'c',
              text: 'Rodar tudo com `while` síncrono dentro do Event Loop principal.',
              explanation: 'Congela toda a API.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
      {
        id: 'js-websockets-e2ee-realtime',
        trackId: 'js-backend',
        moduleId: 'js-mod-3',
        order: 8,
        title: 'WebSockets (RFC 6455), Heartbeats 25s, Backpressure e Criptografia E2EE',
        category: 'Dados, ETL & Tempo Real',
        estimatedMinutes: 35,
        expReward: 120,
        summary:
          'Como o WebSocket faz upgrade HTTP 101, mantém conexões vivas no Render com Ping/Pong 25s, controla `bufferedAmount` e aplica Criptografia de Ponta a Ponta (ECDH P-256 + AES-256-GCM).',
        deepDiveSections: [
          {
            heading: 'WebSockets em Produção e Criptografia de Ponta a Ponta (E2EE)',
            content:
              'O WebSocket inicia com HTTP `101 Switching Protocols` mantendo um canal TCP full-duplex persistente. Em proxies como Render e Nginx, conexões ociosas caem após ~55s — por isso usamos **Heartbeat a cada 25s** e teto `maxPayload: 16 KB`. Na **Criptografia de Ponta a Ponta (E2EE)**, cada cliente gera chaves **ECDH P-256**, deriva a chave simétrica **AES-256-GCM** via **HKDF-SHA256** localmente e envia apenas `{ ciphertext, iv }` no WebSocket. O servidor nunca vê texto claro e a tradução automática roda **no cliente após a descriptografia**!',
            keyTakeaways: [
              'Nunca reutilize o mesmo IV (nonce de 96 bits) com a mesma chave no `AES-GCM`.',
              'Use reconexão com Exponential Backoff + Jitter no frontend.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'ws-server-heartbeat-e2ee-code',
            title: 'Servidor WebSocket Resiliente com Limite de Buffer, Heartbeat 25s e Relay E2EE',
            language: 'typescript',
            description: 'Implementação pronta para produção usando `ws` com proteção de memória, JWT e proibição de texto plano.',
            code: `import { WebSocketServer, WebSocket } from 'ws';
import type { IncomingMessage } from 'node:http';

interface AliveSocket extends WebSocket { isAlive: boolean; userId: string; }

export function attachHardenedWebSocket(server: import('node:http').Server) {
  const wss = new WebSocketServer({ server, path: '/ws/chat', maxPayload: 16 * 1024 });

  wss.on('connection', (rawWs: WebSocket, req: IncomingMessage) => {
    const ws = rawWs as AliveSocket;
    const url = new URL(req.url ?? '', 'http://localhost');
    const user = verifyJwtOrNull(url.searchParams.get('token'));
    if (!user) { ws.close(1008, 'Invalid JWT'); return; }

    ws.userId = user.sub;
    ws.isAlive = true;
    ws.on('pong', () => { ws.isAlive = true; });

    ws.on('message', (rawBuffer) => {
      const frame = JSON.parse(rawBuffer.toString('utf-8'));
      if ('plaintext' in frame || !frame.ciphertext || !frame.iv) {
        ws.send(JSON.stringify({ type: 'ERROR', reason: 'E2EE ciphertext & iv required' }));
        return;
      }
      for (const client of wss.clients as Set<AliveSocket>) {
        if (client.readyState === WebSocket.OPEN && client.bufferedAmount < 64 * 1024) {
          client.send(JSON.stringify({ ...frame, senderId: ws.userId }));
        }
      }
    });
  });

  const timer = setInterval(() => {
    for (const client of wss.clients as Set<AliveSocket>) {
      if (!client.isAlive) { client.terminate(); continue; }
      client.isAlive = false;
      client.ping();
    }
  }, 25_000);

  wss.on('close', () => clearInterval(timer));
}`,
            securityTip: 'Checar `client.bufferedAmount < 64KB` evita que um cliente com rede travada acumule megabytes na RAM do servidor!',
          },
        ],
        proTips: [
          'Vincule `roomId` e `senderId` como `additionalData` (AAD) no `AES-256-GCM` para impedir replay de cifra entre salas.',
        ],
        officialDocs: [
          {
            title: 'MDN WebSockets API & SubtleCrypto ECDH/AES-GCM',
            url: 'https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API',
            provider: 'MDN Web Docs',
          },
        ],
        challenge: {
          id: 'challenge:js-2',
          prompt: 'Em um chat com Criptografia de Ponta a Ponta (E2EE) e Tradução Automática, onde a descriptografia e a tradução devem ocorrer?',
          codeContext: '// Fluxo: Remetente -> WebSocket Server -> Destinatário',
          options: [
            {
              id: 'a',
              text: 'O servidor WebSocket guarda as chaves privadas e traduz tudo no backend.',
              explanation: 'Isso destrói o E2EE!',
            },
            {
              id: 'b',
              text: 'As chaves privadas nunca saem dos dispositivos; o servidor só retransmite { ciphertext, iv } e a tradução ocorre no cliente após descriptografar localmente.',
              explanation: 'Correto! O backend permanece criptograficamente cego ao conteúdo.',
            },
            {
              id: 'c',
              text: 'Usar apenas Base64 sem criptografia.',
              explanation: 'Incorreto.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
      {
        id: 'js-frontend-backend-security-middlewares',
        trackId: 'js-backend',
        moduleId: 'js-mod-3',
        order: 9,
        title: 'Integração Frontend ↔ Backend: Single-Flight Refresh Queue e Idempotency-Key',
        category: 'Segurança & Produção',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Coordene renovação silenciosa de JWT sem Race Conditions no React Native, use `Idempotency-Key` em mutações e otimize listas para celulares antigos e fracos.',
        deepDiveSections: [
          {
            heading: 'Single-Flight Refresh Promise e Otimização para Aparelhos Antigos',
            content:
              'Quando 4 requisições paralelas recebem `401` ao mesmo tempo porque o `accessToken` expirou, usar uma **Single-Flight Refresh Promise** garante que apenas **1** chamada renove o token enquanto as outras 3 aguardam o novo token sem corromper a rotação. Em celulares antigos (1–2GB RAM), use `FlatList` virtualizada, `React.memo`, contextos separados por domínio e respeite `prefers-reduced-motion`.',
            keyTakeaways: [
              'Sempre use `AbortController` com timeout em chamadas `fetch` em redes móveis instáveis.',
              'Envie `Idempotency-Key` em operações financeiras ou de resgate de EXP.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'ts-singleflight-refresh',
            title: 'Cliente HTTP Resiliente com Single-Flight JWT Refresh e Timeout',
            language: 'typescript',
            description: 'Padrão de produção que elimina corridas de concorrência ao renovar tokens JWT.',
            code: `let inflightRefresh: Promise<string | null> | null = null;

export async function fetchWithAuth(url: string, init: RequestInit, getTokens: () => { access: string; refresh: string }, saveAccess: (t: string) => void) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: { ...init.headers, Authorization: \`Bearer \${getTokens().access}\` },
    });

    if (res.status !== 401) return res;

    if (!inflightRefresh) {
      inflightRefresh = renewAccessToken(getTokens().refresh).finally(() => { inflightRefresh = null; });
    }
    const freshAccess = await inflightRefresh;
    if (!freshAccess) throw new Error('SESSION_EXPIRED');
    saveAccess(freshAccess);

    return fetch(url, { ...init, headers: { ...init.headers, Authorization: \`Bearer \${freshAccess}\` } });
  } finally {
    clearTimeout(timer);
  }
}`,
            securityTip: 'Limpar o `setTimeout` no `finally` evita vazamento de timers e memória em sessões longas no navegador/app.',
          },
        ],
        proTips: [
          'Combine cache local por usuário (`localStorage`/MMKV) com revalidação em background para tela instantânea em conexões lentas.',
        ],
        officialDocs: [
          {
            title: 'React Native Performance & FlatList Optimization',
            url: 'https://reactnative.dev/docs/performance',
            provider: 'React Native Docs',
          },
        ],
        challenge: {
          id: 'challenge:js-3',
          prompt: 'Quando 5 requisições paralelas recebem HTTP 401 porque o accessToken acabou de expirar, qual padrão evita que 4 delas falhem na rotação do refreshToken?',
          codeContext: 'if (res.status === 401) { /* ... */ }',
          options: [
            {
              id: 'a',
              text: 'Aumentar a validade do accessToken para 10 anos.',
              explanation: 'Inseguro.',
            },
            {
              id: 'b',
              text: 'Usar uma Promise compartilhada (Single-Flight Refresh Queue) para que apenas 1 chamada renove o token e as demais aguardem.',
              explanation: 'Correto! Elimina a condição de corrida e economiza rede.',
            },
            {
              id: 'c',
              text: 'Deslogar o usuário a cada 15 minutos.',
              explanation: 'Péssima UX.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
    ],
  },
];

export const jsTrack: Track = {
  id: 'js-backend',
  shortName: 'JavaScript / TS',
  title: 'Backend JS/TS, WebSockets & Integração Full-Stack',
  subtitle:
    'Do zero do JS/TS no servidor (ES2024, Zod, Event Loop, Streams) até Fastify/NestJS, Prisma, Segurança, Worker Threads, WebSockets E2EE e Integração Resiliente.',
  accentColor: '#2f81f7',
  badgeLabel: '3 Módulos • 9 Aulas',
  iconKey: 'javascript',
  marketFocus: 'Sistemas colaborativos em tempo real, BFFs (Backend-for-Frontend), SaaS modernos e gateways de baixa latência.',
  coreTechnologies: ['Node.js LTS', 'TypeScript Strict', 'Fastify / NestJS', 'Zod & Prisma', 'Worker Threads', 'WebSockets E2EE'],
  modules,
  lessons: modules.flatMap((m) => m.lessons),
};
