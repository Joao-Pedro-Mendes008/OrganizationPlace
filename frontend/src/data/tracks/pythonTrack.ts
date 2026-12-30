import type { Track, TrackModule } from '../../types/domain.ts';

const modules: TrackModule[] = [
  // =========================================================================
  // MÓDULO 1 — INICIANTE
  // =========================================================================
  {
    id: 'python-mod-1',
    order: 1,
    level: 'Iniciante',
    title: 'Módulo 1: Fundamentos do Python Moderno (Do Zero à Tipagem Forte)',
    description:
      'Estruturas de dados nativas, mutabilidade, funções, decorators, context managers, ambientes virtuais e validação rigorosa com Pydantic v2.',
    lessons: [
      {
        id: 'python-01-estruturas-mutabilidade',
        trackId: 'python-backend',
        moduleId: 'python-mod-1',
        order: 1,
        title: 'Estruturas de Dados Python (List, Dict, Set, Tuple), Comprehensions e Mutabilidade',
        category: 'Fundamentos',
        estimatedMinutes: 20,
        expReward: 120,
        summary:
          'Domine a base do Python 3.12+: como escolher `list`, `tuple`, `set` e `dict` pensando em performance Big-O, evitar bugs clássicos de argumentos mutáveis e escrever comprehensions legíveis.',
        deepDiveSections: [
          {
            heading: 'Mutabilidade e Complexidade das Estruturas Nativas',
            content:
              'Em Python, tudo é objeto. `tuple`, `str` e `int` são **imutáveis**, enquanto `list`, `dict` e `set` são **mutáveis**. Um dos bugs mais famosos de iniciantes em backend Python é colocar um valor padrão mutável em uma função (`def add_role(roles=[])`) — essa lista é criada **uma única vez** na importação do módulo e compartilhada entre requisições de usuários diferentes! Use sempre `roles: list[str] | None = None`. Para buscas rápidas por ID, `dict` e `set` usam tabelas hash `O(1)`.',
            keyTakeaways: [
              'Jamais use `[]` ou `{}` como valor padrão de parâmetro de função em Python.',
              'Use `set` para checagens de pertencimento (`if token in revoked_set:`) em tempo `O(1)`.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'python-basics-safe-defaults',
            title: 'Estruturas Seguras, Dict Comprehension e Proteção contra Mutação Compartilhada',
            language: 'python',
            description: 'Padrões fundamentais de Python 3.12+ limpo e seguro para código de servidor.',
            code: `from decimal import Decimal

def build_user_permissions(
    base_roles: tuple[str, ...] = ("student",),
    extra_roles: list[str] | None = None,
) -> frozenset[str]:
    # Evita o bug clássico de lista padrão mutável compartilhada entre requisições
    combined = set(base_roles)
    if extra_roles:
        allowed_extras = {"mentor", "reviewer"}
        combined.update(r for r in extra_roles if r in allowed_extras)
    return frozenset(combined)

# Dict comprehension O(n) para indexação rápida por slug
tracks = [{"slug": "python", "exp": 120}, {"slug": "mysql", "exp": 150}]
exp_by_slug = {t["slug"]: Decimal(str(t["exp"])) for t in tracks}`,
            securityTip: 'Usar `frozenset` para permissões impede que código downstream adicione `"admin"` acidentalmente em tempo de execução.',
          },
        ],
        proTips: [
          'Sempre fixe a versão do Python e isole dependências por projeto com `venv` ou `uv` (`requirements.txt` / `pyproject.toml` com lockfile).',
        ],
        officialDocs: [
          {
            title: 'Python 3.12 Official Tutorial — Data Structures',
            url: 'https://docs.python.org/3/tutorial/datastructures.html',
            provider: 'Python Docs',
          },
        ],
        challenge: {
          id: 'challenge:python-01',
          prompt: 'O que acontece em produção se uma função backend for definida como `def registrar_tags(tag: str, tags: list[str] = []): tags.append(tag); return tags`?',
          codeContext: 'registrar_tags("java") # -> ["java"]\nregistrar_tags("sql")  # -> ???',
          options: [
            {
              id: 'a',
              text: 'A mesma lista é reutilizada entre todas as chamadas, vazando tags de um usuário para outro!',
              explanation: 'Exato! Valores default em Python são avaliados uma única vez na definição da função. Use `tags: list[str] | None = None`.',
            },
            {
              id: 'b',
              text: 'O Python cria uma nova lista vazia a cada chamada automaticamente.',
              explanation: 'Incorreto: esse é exatamente o mito que causa bugs de vazamento de estado em Python.',
            },
            {
              id: 'c',
              text: 'O interpretador lança SyntaxError.',
              explanation: 'Incorreto: é sintaticamente válido, porém perigoso.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
      {
        id: 'python-02-funcoes-decorators-context',
        trackId: 'python-backend',
        moduleId: 'python-mod-1',
        order: 2,
        title: 'Funções, Decorators, Context Managers (`with`) e Generators',
        category: 'Fundamentos',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Domine as ferramentas idiomáticas que sustentam frameworks Python: Decorators (`@wraps`), Context Managers para fechar conexões sem vazamentos e Generators (`yield`) para memória constante.',
        deepDiveSections: [
          {
            heading: 'Context Managers (`with`) e Generators (`yield`) em Backends Reais',
            content:
              'Abrir arquivos, sockets ou conexões MySQL sem garantir fechamento em caso de exceção esgota rapidamente os file descriptors do Linux (`Too many open files`). **Context Managers** (`with` / `@contextmanager`) garantem que o bloco `finally` sempre execute. Já **Generators** (`yield`) produzem um item por vez sob demanda, permitindo ler arquivos CSV de 10 GB usando apenas ~2 MB de memória RAM!',
            keyTakeaways: [
              'Ao criar Decorators, sempre use `@functools.wraps(func)` para preservar nome, docstring e assinatura (essencial para FastAPI/pytest).',
              'Use Generators (`yield`) em vez de retornar listas gigantes em memória.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'python-decorator-context-code',
            title: 'Decorator de Auditoria + Context Manager Seguro para Recursos',
            language: 'python',
            description: 'Mede latência de operações de backend preservando metadados e garante fechamento de recursos.',
            code: `import functools
import time
from contextlib import contextmanager
from typing import Iterator

def measure_latency(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        started = time.perf_counter()
        try:
            return func(*args, **kwargs)
        finally:
            elapsed_ms = (time.perf_counter() - started) * 1000
            print(f"[metrics] {func.__name__} completed in {elapsed_ms:.2f}ms")
    return wrapper

@contextmanager
def managed_audit_stream(file_path: str) -> Iterator[object]:
    handle = open(file_path, "r", encoding="utf-8")
    try:
        yield handle
    finally:
        handle.close()`,
            securityTip: 'Nunca confie em caminhos de arquivo enviados pelo usuário em `open(file_path)` sem validar contra Path Traversal (`Path.resolve().is_relative_to(SAFE_DIR)`).',
          },
        ],
        proTips: [
          'Use `time.perf_counter()` (relógio monotônico) em vez de `time.time()` para medir durações — `time.time()` pode andar para trás durante ajustes NTP.',
        ],
        officialDocs: [
          {
            title: 'Python contextlib — Utilities for with-statement contexts',
            url: 'https://docs.python.org/3/library/contextlib.html',
            provider: 'Python Docs',
          },
        ],
        challenge: {
          id: 'challenge:python-02',
          prompt: 'Qual a principal vantagem de processar um export de 5 milhões de registros usando um Generator (`yield`) em vez de `[transform(r) for r in rows]`?',
          codeContext: 'def stream_rows(cursor):\n    while batch := cursor.fetchmany(500):\n        yield from batch',
          options: [
            {
              id: 'a',
              text: 'Consumo de RAM constante O(1) porque os registros são processados sob demanda sem carregar os 5 milhões simultaneamente na memória.',
              explanation: 'Correto! Essencial para evitar OOM em containers enxutos.',
            },
            {
              id: 'b',
              text: 'Converte automaticamente SQL em NoSQL.',
              explanation: 'Incorreto.',
            },
            {
              id: 'c',
              text: 'Desativa a verificação de tipos no Python.',
              explanation: 'Incorreto.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
      {
        id: 'python-03-poo-pydantic-v2',
        trackId: 'python-backend',
        moduleId: 'python-mod-1',
        order: 3,
        title: 'POO em Python, Dataclasses, Type Hints e Validação Estrita com Pydantic v2',
        category: 'Fundamentos',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Combine Type Hints modernas (`str | None`), `@dataclass(frozen=True, slots=True)` para economia de RAM e validação de borda em Rust com Pydantic v2.',
        deepDiveSections: [
          {
            heading: 'Economia de Memória com `slots=True` e Blindagem com Pydantic v2',
            content:
              'Objetos Python comuns guardam atributos em um dicionário dinâmico `__dict__` (~104 bytes extras por instância). Em `@dataclass(frozen=True, slots=True)`, eliminamos `__dict__` reduzindo até 40% de RAM e garantindo imutabilidade. Na fronteira HTTP, o **Pydantic v2** (escrito em Rust) valida tipos, limites de tamanho (`max_length`), formatos de e-mail e bloqueia campos desconhecidos (`extra="forbid"`).',
            keyTakeaways: [
              'Sempre configure `ConfigDict(extra="forbid")` em DTOs de API para impedir Mass Assignment.',
              'Use `SecretStr` para senhas e API keys para impedir exposição acidental em logs.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'python-pydantic-strict-code',
            title: 'Schema Pydantic v2 Blindado contra Poluição de Payload e Logs de Senha',
            language: 'python',
            description: 'Valida o cadastro mínimo de 4 campos com segurança estrita em runtime.',
            code: `from pydantic import BaseModel, ConfigDict, EmailStr, Field, SecretStr

class RegisterPayload(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: SecretStr = Field(min_length=8, max_length=128)
    phone: str = Field(min_length=8, max_length=30, pattern=r"^[0-9+()\\s-]+$")

# Ao imprimir ou logar payload.model_dump(), password aparece como SecretStr('**********')!`,
            securityTip: 'Sem `extra="forbid"`, um atacante pode enviar `{"role": "admin"}` junto no cadastro; com Pydantic estrito, a requisição é rejeitada imediatamente com HTTP 422.',
          },
        ],
        proTips: [
          'Combine `mypy` ou `pyright` no CI com Pydantic v2 em runtime para ter segurança estática + validação dinâmica.',
        ],
        officialDocs: [
          {
            title: 'Pydantic v2 Strict Validation & ConfigDict',
            url: 'https://docs.pydantic.dev/latest/concepts/config/',
            provider: 'Pydantic Docs',
          },
        ],
        challenge: {
          id: 'challenge:python-03',
          prompt: 'O que `model_config = ConfigDict(extra="forbid")` garante em um modelo Pydantic v2 de entrada de API?',
          codeContext: 'class UpdateProfile(BaseModel):\n    model_config = ConfigDict(extra="forbid")\n    full_name: str',
          options: [
            {
              id: 'a',
              text: 'Rejeita automaticamente a requisição se o cliente enviar qualquer campo não declarado no schema (como `is_admin` ou `total_exp`).',
              explanation: 'Correto! Fecha a porta para Mass Assignment e poluição de schema.',
            },
            {
              id: 'b',
              text: 'Aceita qualquer campo extra e salva direto no banco.',
              explanation: 'Incorreto: esse seria o comportamento oposto (`extra="allow"`).',
            },
            {
              id: 'c',
              text: 'Impede que o modelo tenha mais de 2 campos.',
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
  // MÓDULO 2 — INTERMEDIÁRIO
  // =========================================================================
  {
    id: 'python-mod-2',
    order: 2,
    level: 'Intermediário',
    title: 'Módulo 2: FastAPI Assíncrono, SQLAlchemy 2.0 & Segurança de APIs',
    description:
      'Rotas REST de alta performance com FastAPI, Dependency Injection, persistência assíncrona com SQLAlchemy 2.0 + Alembic e autenticação segura com Argon2/BCrypt e JWT.',
    lessons: [
      {
        id: 'python-04-fastapi-di-openapi',
        trackId: 'python-backend',
        moduleId: 'python-mod-2',
        order: 4,
        title: 'APIs REST Profissionais com FastAPI, Dependency Injection e OpenAPI',
        category: 'Implementação & Frameworks',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Estruture uma API FastAPI modular com `APIRouter`, `Depends(...)`, `response_model` para filtragem de saída e geração automática de contratos OpenAPI 3.1 para o frontend.',
        deepDiveSections: [
          {
            heading: 'Por Que `response_model` é Uma Camada de Segurança no FastAPI',
            content:
              'Definir `response_model=UserPublicResponse` nas rotas do FastAPI não serve apenas para documentar o Swagger: o FastAPI **filtra e descarta** automaticamente qualquer atributo extra (como `password_hash` ou `totp_secret`) antes de serializar o JSON para o frontend. Além disso, o sistema de `Depends()` permite compor middlewares reutilizáveis (sessão de banco, autenticação JWT, verificação de permissões) de forma limpa e substituível em testes via `app.dependency_overrides`.',
            keyTakeaways: [
              'Organize rotas por domínio (`routers/auth.py`, `routers/tracks.py`) usando `APIRouter(prefix=...)`.',
              'Desative `/docs` em produção quando a API for privada (`docs_url=None`).',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'python-fastapi-router-code',
            title: 'FastAPI Router com Response Model Seguro e Dependency Injection',
            language: 'python',
            description: 'Separa claramente o modelo interno do banco da resposta pública enviada ao React Native.',
            code: `from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel

router = APIRouter(prefix="/api/profile", tags=["profile"])

class PublicProfileOut(BaseModel):
    user_id: str
    full_name: str
    invite_code: str

@router.get("/me", response_model=PublicProfileOut)
async def get_my_profile(current_uid: str = Depends(require_verified_user)):
    user_row = await user_repo.find_by_id(current_uid)
    if not user_row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Usuário não encontrado")
    # Mesmo que user_row contenha password_hash, response_model filtra apenas os 3 campos públicos!
    return user_row`,
            securityTip: 'Sempre declare `response_model` explícito nas rotas FastAPI para impedir vazamento acidental de colunas sensíveis do banco.',
          },
        ],
        proTips: [
          'Use `openapi-typescript` no frontend para gerar tipos TypeScript diretamente do `/openapi.json` do FastAPI.',
        ],
        officialDocs: [
          {
            title: 'FastAPI Dependencies & Security Official Guide',
            url: 'https://fastapi.tiangolo.com/tutorial/dependencies/',
            provider: 'FastAPI Docs',
          },
        ],
        challenge: {
          id: 'challenge:python-04',
          prompt: 'Qual benefício de segurança o parâmetro `response_model=UserPublicOut` entrega em um endpoint FastAPI?',
          codeContext: '@router.get("/me", response_model=UserPublicOut)',
          options: [
            {
              id: 'a',
              text: 'Filtra e valida os dados de saída, removendo automaticamente campos sensíveis como `password_hash` antes de enviar o JSON.',
              explanation: 'Correto! Atua como uma barreira estrutural contra Excessive Data Exposure (OWASP API3).',
            },
            {
              id: 'b',
              text: 'Criptografa o tráfego HTTPS substituindo o certificado TLS.',
              explanation: 'Incorreto.',
            },
            {
              id: 'c',
              text: 'Cria tabelas automaticamente no MySQL.',
              explanation: 'Incorreto.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
      {
        id: 'python-sqlalchemy-auth-integration',
        trackId: 'python-backend',
        moduleId: 'python-mod-2',
        order: 5,
        title: 'SQLAlchemy 2.0 Async, Migrations Alembic e Pool Resiliente',
        category: 'Implementação & Frameworks',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Transações assíncronas seguras com SQLAlchemy 2.0 (`select()`), gerenciamento de sessão por requisição, `pool_pre_ping=True` e versionamento de schema com Alembic.',
        deepDiveSections: [
          {
            heading: 'SQLAlchemy 2.0 Async e Sessões Isoladas por Requisição',
            content:
              'Cada requisição recebe sua própria `AsyncSession` via `Depends(get_db)`. Jamais compartilhe uma `Session` global entre requisições concorrentes — isso mistura transações de usuários diferentes! Configure `pool_pre_ping=True` e `pool_recycle=1800` para descartar conexões TCP fechadas silenciosamente pelo firewall do banco na nuvem.',
            keyTakeaways: [
              '`pool_pre_ping=True` evita o famoso erro `MySQL server has gone away` após períodos ociosos.',
              'Versione todas as alterações de tabela com **Alembic** em vez de rodar `Base.metadata.create_all()` em produção.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'python-sqlalchemy-async-deps',
            title: 'Engine Assíncrona Resiliente + Middleware de Sessão no FastAPI',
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
            securityTip: 'Use `expire_on_commit=False` no `async_sessionmaker` para evitar tentativas de lazy-load síncrono implícito após o commit (que causam `MissingGreenlet` em código async).',
          },
        ],
        proTips: [
          'Revise sempre os scripts gerados pelo `alembic revision --autogenerate` antes de aplicar em produção — migrations destrutivas exigem estratégia expand-and-contract.',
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
          prompt: 'Por que `pool_pre_ping=True` e `pool_recycle=1800` são indispensáveis ao conectar um backend Python a um banco MySQL na nuvem?',
          codeContext: 'create_async_engine(DB_URL, pool_pre_ping=True, pool_recycle=1800)',
          options: [
            {
              id: 'a',
              text: 'Para desativar SSL no MySQL.',
              explanation: 'Incorreto.',
            },
            {
              id: 'b',
              text: 'Porque proxies de nuvem encerram conexões TCP ociosas; o pre_ping testa e renova conexões mortas antes da query falhar em produção.',
              explanation: 'Correto! Elimina erros 500 intermitentes após minutos sem tráfego.',
            },
            {
              id: 'c',
              text: 'Para compartilhar a mesma AsyncSession global entre todas as rotas.',
              explanation: 'Incorreto.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
      {
        id: 'python-06-seguranca-argon2-jwt',
        trackId: 'python-backend',
        moduleId: 'python-mod-2',
        order: 6,
        title: 'Segurança Python: Argon2/BCrypt, JWT, Proteção contra SSRF e Pickle RCE',
        category: 'Segurança & Produção',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Conheça as armadilhas clássicas de segurança em Python (`pickle.loads`, `eval`, `yaml.load` inseguro, SSRF em webhooks) e implemente hashing de senhas e comparação em tempo constante.',
        deepDiveSections: [
          {
            heading: 'Vulnerabilidades Específicas de Python Que Derrubam Sistemas em Produção',
            content:
              'Em Python, **jamais** desserialize dados vindos da rede com `pickle.loads()` ou `yaml.load()` (use sempre `json.loads` ou `yaml.safe_load`) — um payload `pickle` malicioso executa código arbitrário no servidor (RCE) no exato momento da desserialização! Para comparar tokens/assinaturas de webhook, nunca use `==` (vulnerável a Timing Attacks); use **`hmac.compare_digest(a, b)`**. Para senhas, use `argon2-cffi` ou `bcrypt`.',
            keyTakeaways: [
              'Substitua `==` por `hmac.compare_digest` ao validar assinaturas HMAC ou tokens secretos.',
              'Em chamadas HTTP para URLs informadas por usuários (webhooks), bloqueie IPs privados (`127.0.0.1`, `169.254.169.254` metadata cloud) para prevenir **SSRF**.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'python-security-hmac-code',
            title: 'Validação de Assinatura de Webhook em Tempo Constante (Anti-Timing Attack)',
            language: 'python',
            description: 'Verifica autenticidade de payloads recebidos com HMAC-SHA256 e `hmac.compare_digest`.',
            code: `import hashlib
import hmac

def verify_webhook_signature(raw_body: bytes, header_sig: str, webhook_secret: bytes) -> bool:
    if not header_sig or not header_sig.startswith("sha256="):
        return False
    expected = "sha256=" + hmac.new(webhook_secret, raw_body, hashlib.sha256).hexdigest()
    # Comparação em tempo constante impede inferência byte-a-byte da assinatura!
    return hmac.compare_digest(expected, header_sig)`,
            securityTip: 'Sempre assine o `raw_body` em bytes exatos recebidos na requisição — re-serializar o JSON alterado quebra a verificação criptográfica.',
          },
        ],
        proTips: [
          'Rode `bandit -r src/` e `pip-audit` no GitHub Actions para detectar automaticamente chamadas perigosas (`eval`, `pickle`, `shell=True`) e CVEs.',
        ],
        officialDocs: [
          {
            title: 'OWASP Server-Side Request Forgery (SSRF) Prevention',
            url: 'https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html',
            provider: 'OWASP',
          },
        ],
        challenge: {
          id: 'challenge:python-06',
          prompt: 'Por que você NUNCA deve usar `pickle.loads(cookie_bytes)` para ler sessões enviadas pelo navegador em um backend Python?',
          codeContext: 'session = pickle.loads(base64.b64decode(request.cookies["sid"]))',
          options: [
            {
              id: 'a',
              text: 'Porque `pickle` executa instruções arbitrárias durante a desserialização, permitindo Execução Remota de Código (RCE) total no servidor!',
              explanation: 'Correto! Use JSON assinado (JWT / itsdangerous) — nunca `pickle` em dados não confiáveis.',
            },
            {
              id: 'b',
              text: 'Porque `pickle` só funciona no Windows.',
              explanation: 'Incorreto.',
            },
            {
              id: 'c',
              text: 'Porque `pickle` apaga o banco de dados MySQL.',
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
  // MÓDULO 3 — AVANÇADO
  // =========================================================================
  {
    id: 'python-mod-3',
    order: 3,
    level: 'Avançado',
    title: 'Módulo 3: Paralelismo (GIL), Engenharia de Dados (ETL) & Workers',
    description:
      'GIL vs `asyncio` vs `ProcessPoolExecutor`, pipeline ETL completo com streaming, LGPD/HMAC, Dead-Letter Queue, Upsert idempotente e arquitetura de filas assíncronas.',
    lessons: [
      {
        id: 'python-gil-async-parallelism',
        trackId: 'python-backend',
        moduleId: 'python-mod-3',
        order: 7,
        title: 'GIL, Concorrência (`asyncio`) vs Paralelismo Real (`ProcessPoolExecutor`)',
        category: 'Segurança & Produção',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Entenda por que o GIL existe no CPython, quando usar `asyncio` (I/O-bound) vs `ProcessPoolExecutor` (Paralelismo CPU) e como não congelar o Event Loop do FastAPI.',
        deepDiveSections: [
          {
            heading: 'O GIL (Global Interpreter Lock): Concorrência vs Paralelismo Multi-Core',
            content:
              'Na implementação padrão CPython, o **GIL** permite que apenas 1 thread execute bytecodes Python por vez no mesmo processo. Para **I/O de rede e banco**, usamos `async/await` com `asyncio`; para **Paralelismo de CPU** (transformação pesada de dados, criptografia, parsing), usamos `concurrent.futures.ProcessPoolExecutor` ou bibliotecas em Rust/C (`Pydantic v2`, `Polars`) que liberam o GIL!',
            keyTakeaways: [
              'Jamais chame `time.sleep()` ou `requests.get()` síncrono dentro de `async def` no FastAPI — use `httpx.AsyncClient`.',
              'Ajuste `max_workers` ao limite real de vCPUs do container para não estourar RAM.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'python-parallelism-fastapi',
            title: 'FastAPI: Offload de Paralelismo CPU sem Bloquear o Event Loop Async',
            language: 'python',
            description: 'Combina I/O assíncrono não-bloqueante com ProcessPoolExecutor para cálculo pesado.',
            code: `import asyncio
from concurrent.futures import ProcessPoolExecutor
from fastapi import FastAPI
from pydantic import BaseModel, ConfigDict, Field

app = FastAPI()
cpu_pool = ProcessPoolExecutor(max_workers=2)

class BatchReportInput(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    tenant_id: str = Field(min_length=3, max_length=40, pattern=r"^[a-zA-Z0-9_-]+$")
    values: list[float] = Field(min_length=1, max_length=50_000)

def heavy_statistical_checksum(values: list[float]) -> float:
    return round(sum((abs(v) * 1.0731) ** 0.5 for v in values), 4)

@app.post("/api/reports/compute")
async def compute_report(payload: BatchReportInput):
    loop = asyncio.get_running_loop()
    score = await loop.run_in_executor(cpu_pool, heavy_statistical_checksum, payload.values)
    return {"tenantId": payload.tenant_id, "checksumScore": score}`,
            securityTip: 'Limitar `max_length=50_000` na lista Pydantic impede ataques de Resource Exhaustion (envio de arrays gigantes para derrubar a RAM).',
          },
        ],
        proTips: [
          'Em containers de 512 MB, prefira `--workers 1` ou `2` no Uvicorn — cada processo Python adicional multiplica o consumo base de RAM.',
        ],
        officialDocs: [
          {
            title: 'FastAPI Concurrency and async / await Official Guide',
            url: 'https://fastapi.tiangolo.com/async/',
            provider: 'FastAPI Docs',
          },
        ],
        challenge: {
          id: 'challenge:python-1',
          prompt: 'O que acontece se você chamar `requests.get()` síncrono (demorando 4s) diretamente dentro de uma rota `async def` no FastAPI com 1 worker?',
          codeContext: '@app.get("/dados")\nasync def buscar():\n    return requests.get("https://api.lenta/v1").json()',
          options: [
            {
              id: 'a',
              text: 'O Python cria automaticamente uma nova thread invisível.',
              explanation: 'Falso em rotas `async def`!',
            },
            {
              id: 'b',
              text: 'O Event Loop inteiro do worker fica congelado por 4 segundos, bloqueando todas as outras requisições simultâneas.',
              explanation: 'Exato! Em `async def`, toda operação de I/O deve ser assíncrona (`await httpx_client.get(...)`).',
            },
            {
              id: 'c',
              text: 'O GIL cancela a requisição após 100ms.',
              explanation: 'Incorreto.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
      {
        id: 'python-etl-data-security',
        trackId: 'python-backend',
        moduleId: 'python-mod-3',
        order: 8,
        title: 'Engenharia de Dados & ETL Seguro em Produção (Extract, Transform, Load)',
        category: 'Dados, ETL & Tempo Real',
        estimatedMinutes: 35,
        expReward: 120,
        summary:
          'Construa um pipeline ETL real com streaming em chunks (memória constante), sanitização anti-CSV Injection, anonimização LGPD via HMAC-SHA256, Dead-Letter Queue e Load idempotente em MySQL.',
        deepDiveSections: [
          {
            heading: 'O Que é ETL de Verdade no Mercado (e Por Que Scripts Ingênuos Quebram)',
            content:
              '**ETL (Extract, Transform, Load)** extrai dados brutos de fontes heterogêneas, transforma (valida contrato, normaliza UTC, anonimiza PII) e carrega no destino. Um pipeline profissional processa em **micro-lotes (chunks/generators)**, isola linhas corrompidas numa **Dead-Letter Queue (DLQ)** e usa **UPSERT idempotente** (`INSERT ... ON DUPLICATE KEY UPDATE`) para que reexecuções jamais dupliquem registros.',
            keyTakeaways: [
              'Previna CSV Formula Injection: sanitize strings iniciadas por `=`, `+`, `-` ou `@`.',
              'Pseudonimize e-mails/CPFs na etapa Transform com `HMAC-SHA256` antes de gravar em tabelas analíticas.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'python-production-etl-code',
            title: 'Pipeline ETL Completo: Streaming, Anonimização HMAC, DLQ e Upsert Idempotente MySQL',
            language: 'python',
            description: 'Código real de produção demonstrando Extract em chunks, Transform LGPD e Load transacional em lote.',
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
    while rows := cursor.fetchmany(batch_size):
        yield rows

def sanitize_text(value: str) -> str:
    normalized = unicodedata.normalize("NFKC", value.strip())
    return ("'" + normalized) if normalized.startswith(("=", "+", "-", "@")) else normalized

def pseudonymize_email(email: str) -> str:
    return hmac.new(PII_PEPPER, email.strip().lower().encode("utf-8"), hashlib.sha256).hexdigest()

def transform_batch(raw_rows: Iterable[dict]) -> tuple[list[tuple], list[dict]]:
    valid_records, dlq = [], []
    for row in raw_rows:
        try:
            evt = RawCustomerEvent.model_validate(row)
            if evt.amount_cents < 0:
                raise ValueError("amount_cents negativo")
            utc_ts = evt.event_ts.astimezone(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
            valid_records.append((sanitize_text(evt.external_id), pseudonymize_email(evt.email), evt.amount_cents, utc_ts))
        except (ValidationError, ValueError) as err:
            dlq.append({"raw_id": row.get("external_id"), "reason": str(err)})
    return valid_records, dlq

def load_idempotent_mysql(mysql_conn, valid_records: list[tuple]) -> int:
    if not valid_records:
        return 0
    sql = """
        INSERT INTO fact_customer_events (external_id, email_hmac, amount_cents, event_utc)
        VALUES (%s, %s, %s, %s)
        ON DUPLICATE KEY UPDATE amount_cents = VALUES(amount_cents), event_utc = VALUES(event_utc)
    """
    with mysql_conn.cursor() as cur:
        cur.executemany(sql, valid_records)
    mysql_conn.commit()
    return len(valid_records)`,
            securityTip: 'O e-mail nunca chega ao Data Warehouse em texto claro (HMAC-SHA256) e `executemany` com placeholders `%s` erradica SQL Injection.',
          },
        ],
        proTips: [
          'Salve o último `watermark` (`max(updated_at)`) apenas após o `commit()` do lote para garantir semântica At-Least-Once sem perder eventos.',
        ],
        officialDocs: [
          {
            title: 'Python hmac — Keyed-Hashing for Message Authentication',
            url: 'https://docs.python.org/3/library/hmac.html',
            provider: 'Python Docs',
          },
        ],
        challenge: {
          id: 'challenge:python-2',
          prompt: 'Durante um job ETL noturno de 2 milhões de transações, 3 linhas vêm inválidas e a rede cai na metade. Qual arquitetura garante resiliência?',
          codeContext: '# Escolha a arquitetura ETL de produção correta',
          options: [
            {
              id: 'a',
              text: 'Carregar 2 milhões em RAM e rodar TRUNCATE TABLE antes do INSERT.',
              explanation: 'Perigoso: estoura RAM e apaga dados históricos em falha parcial.',
            },
            {
              id: 'b',
              text: 'Leitura em chunks (streaming), envio das 3 linhas inválidas para Dead-Letter Queue (DLQ) e Load idempotente com UPSERT por chave natural.',
              explanation: 'Correto! Memória constante O(chunk), isolamento de erros na DLQ e reexecução segura.',
            },
            {
              id: 'c',
              text: 'Ignorar exceções com `except: pass` e concatenar SQL manualmente.',
              explanation: 'Péssima prática e vulnerável a SQL Injection.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
      {
        id: 'python-09-filas-workers-resiliencia',
        trackId: 'python-backend',
        moduleId: 'python-mod-3',
        order: 9,
        title: 'Filas Assíncronas (Workers), Backoff Exponencial e Idempotência em Background',
        category: 'Dados, ETL & Tempo Real',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Desacople tarefas demoradas (envio de e-mails, PDFs, ETL) da resposta HTTP usando filas com retries exponenciais + jitter e chaves de idempotência.',
        deepDiveSections: [
          {
            heading: 'Desacoplamento com Filas e Retries Seguros',
            content:
              'Uma API nunca deve fazer o usuário esperar 15 segundos na requisição HTTP enquanto envia e-mail ou processa um relatório. A API valida o pedido, grava o evento e enfileira a tarefa (`202 Accepted`) para um **Worker** (Celery, Dramatiq ou Vercel Queues). Como filas entregam mensagens com garantia **At-Least-Once** (uma mensagem pode ser entregue duas vezes em falhas de rede), toda task de worker precisa ser **idempotente** e usar **Exponential Backoff com Jitter** em retries.',
            keyTakeaways: [
              'Configure sempre `max_retries` e uma fila de mensagens mortas (DLQ) para tarefas que falham repetidamente.',
              'Passe apenas o `entity_id` na fila em vez de objetos gigantes contendo PII.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'python-worker-backoff-code',
            title: 'Cálculo de Exponential Backoff com Jitter e Verificação de Idempotência',
            language: 'python',
            description: 'Evita tempestades de retentativas (Thundering Herd) contra serviços externos instáveis.',
            code: `import random

def compute_retry_delay_seconds(attempt: int, base: float = 2.0, cap: float = 300.0) -> float:
    """Full Jitter Backoff recomendado pela AWS Architecture para evitar Thundering Herd."""
    exp_delay = min(cap, base * (2 ** max(0, attempt)))
    return round(random.uniform(0.5, exp_delay), 2)

async def process_welcome_email_job(job_id: str, user_id: str, processed_store) -> str:
    if await processed_store.already_done(job_id):
        return "SKIPPED_IDEMPOTENT"
    await send_email_provider(user_id)
    await processed_store.mark_done(job_id)
    return "SENT"`,
            securityTip: 'Não coloque senhas, tokens de recuperação ou dados pessoais sensíveis no payload da fila em texto claro — busque pelo `user_id` dentro do worker autenticado.',
          },
        ],
        proTips: [
          'Use o padrão **Transactional Outbox** quando precisar garantir que a gravação no MySQL e a publicação na fila ocorram atomicamente.',
        ],
        officialDocs: [
          {
            title: 'AWS Architecture Blog — Exponential Backoff And Jitter',
            url: 'https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/',
            provider: 'AWS Architecture',
          },
        ],
        challenge: {
          id: 'challenge:python-09',
          prompt: 'Por que tarefas em filas assíncronas (Celery/SQS/Queues) com entrega At-Least-Once precisam de lógica idempotente?',
          codeContext: 'if await processed_store.already_done(job_id): return "SKIPPED"',
          options: [
            {
              id: 'a',
              text: 'Porque em quedas de rede ou timeout do worker a mesma mensagem pode ser reentregue; sem idempotência o usuário receberia cobranças ou e-mails duplicados.',
              explanation: 'Correto! Idempotência torna reentregas 100% seguras.',
            },
            {
              id: 'b',
              text: 'Porque filas assíncronas apagam o banco de dados se o job rodar uma vez.',
              explanation: 'Incorreto.',
            },
            {
              id: 'c',
              text: 'Para forçar o frontend a bloquear por 30 segundos.',
              explanation: 'Incorreto.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
    ],
  },
];

export const pythonTrack: Track = {
  id: 'python-backend',
  shortName: 'Python',
  title: 'Backend Python, FastAPI & Pipelines ETL',
  subtitle:
    'Do zero do Python 3.12+ (Estruturas, Decorators, Pydantic v2) até FastAPI Async, SQLAlchemy 2.0, Segurança, Paralelismo (GIL) e Pipelines ETL em produção.',
  accentColor: '#3fb950',
  badgeLabel: '3 Módulos • 9 Aulas',
  iconKey: 'python',
  marketFocus: 'APIs de alta produtividade, Engenharia de Dados (ETL/ELT), Fintechs e backends integrados a IA.',
  coreTechnologies: ['Python 3.12+', 'FastAPI', 'Pydantic v2', 'SQLAlchemy 2.0', 'ProcessPoolExecutor', 'ETL & Workers'],
  modules,
  lessons: modules.flatMap((m) => m.lessons),
};
