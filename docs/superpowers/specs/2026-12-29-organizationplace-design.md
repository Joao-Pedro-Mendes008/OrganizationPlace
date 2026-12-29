# OrganizationPlace — Design Specification

**Date:** 2026-12-29  
**Repository:** `Joao-Pedro-Mendes008/OrganizationPlace`  
**Execution Mode:** Autonomous end-to-end delivery (explicitly requested by user)

---

## 1. Intent & The Why

Developers entering the backend job market frequently encounter shallow tutorials that skip production realities: secure authentication, PII protection, relational indexing, concurrency/parallelism, ETL data pipelines, WebSocket backpressure, and frontend-backend contract integration.

**OrganizationPlace** is a GitHub-inspired study organization and developer mastery platform focused on backend engineering and frontend-backend integration. It combines:
1. **Market-ready curriculum** across **5 tracks** (Backend Java, Backend Python, Backend JavaScript/TypeScript, Relational MySQL & Multi-Model Databases, and Git/GitHub Market Workflows) plus deep interactive modules on **Backend Security, ETL, WebSockets, and Parallelism**—each with real production code, official documentation links, architectural anti-patterns vs. production patterns ("macetes seguros"), and interactive challenges.
2. **GitHub-inspired study ergonomics**: weekly performance dashboard, contribution & challenge matrix, EXP progression, and a profile customization store where earned EXP unlocks developer frames, titles, banners, and badges.
3. **Peer study rooms with End-to-End Encrypted (E2EE) WebSockets & Automatic Translation**: invite-based contact/room system using client-side ECDH P-256 + AES-256-GCM encryption so the server never sees plaintext, paired with post-decryption automatic translation for cross-language collaboration.

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
- Deliver a responsive, cross-platform **React Native + Tailwind CSS** (`Expo` + `React Native Web` + `NativeWind`) frontend deployable directly to **Vercel**, optimized for older/low-end mobile and desktop devices.
- Deliver a hardened **Spring Boot 3 (Java 21)** backend deployable on **Render Free Tier** (`512 MB RAM`, `0.1 vCPU`), integrating **BCrypt**, **JWT (Access + Refresh)**, **HMAC-SHA256 PII blind-index hashing + AES-256-GCM PII encryption**, **Optional TOTP 2FA**, **Password Recovery**, **Google Sign-In**, security middlewares, and **WebSockets (`/ws/chat`)**.
- Provision and integrate **Firebase** (**Cloud Firestore** + **Firebase Authentication** with Email/Password & Google Sign-In) with production-grade `firestore.rules`.
- Enforce strict UI structure requested by user:
  - **Left Collapsible Drawer**: shows **only track/navigation icons when collapsed**, and **icons alongside track/language names when expanded**.
  - **Minimal Header**: contains **ONLY** user profile info (avatar/customization/EXP), global search input, and settings icon.
  - **Dark Mode + Accessibility Suite**: light/dark/system theme (`color-scheme`, zero FOUC), font scaling (`100%`–`130%`), high-contrast mode, reduced motion, comfortable line spacing, keyboard skip-links, and WCAG AA semantics.
  - **Registration Form**: requests **ONLY** Full Name (`fullName`), Email (`email`), Password (`password`), and Phone Number (`phone`), plus 1-click Google Sign-In.

### Non-Goals
- Video hosting or heavy media streaming (hurts low-end devices and bandwidth; interactive code labs, architecture diagrams, and runnable code challenges deliver higher learning density).
- Public uninvited chat discovery (all chat connections require an explicit invite code/handshake).

### Anti-Goals (Failure Modes Even If Technically Functional)
- **No "AI Slop" aesthetics**: zero purple-pink neon gradients, zero glassmorphic blur soup, zero fake marketing fluff, zero decorative emoji clutter. Use authentic GitHub Primer-inspired developer aesthetics (`#0d1117` / `#161b22` / `#30363d` dark tokens, `#ffffff` / `#f6f8fa` / `#d0d7de` light tokens, crisp 1px borders, monospace code typography, high-contrast status indicators).
- **No server-side plaintext in E2EE chat**: the backend WebSocket relay and Firestore messages collection must never receive or store plaintext chat bodies.
- **No Render OOM crashes or cold-start lockups**: backend JVM memory must remain well below 512 MB, and the Vercel frontend must remain responsive via dual-transport Firebase sync even while Render spins up from idle.

---

## 3. Approaches Considered

### Approach A: Pure Spring-Only Monolith Gateway (Frontend fails during Render 50s cold start)
- *Trade-off*: Every lesson read and auth flow blocks for 45–60 seconds whenever Render's free container sleeps after 15 minutes of idle time. Poor UX on mobile and low-end networks.

### Approach B: Pure Serverless Firebase Without Spring Backend
- *Trade-off*: Violates the explicit architectural requirement for a Spring Boot backend with JWT, BCrypt, security middlewares, and WebSockets on Render.

### Approach C (Selected): Dual-Transport Hybrid Spring Boot (Render) + Firebase (Auth & Firestore) + Expo React Native Web (Vercel)
- *How it works*:
  - **Spring Boot 3 Backend (`backend/`)** implements the full security and realtime stack: `BCryptPasswordEncoder`, `JwtService` (HMAC-SHA256 access/refresh tokens), `PiiCryptoService` (`HMAC-SHA256` deterministic blind index for email/phone lookup + `AES-256-GCM` authenticated encryption for PII & 2FA secrets), `TotpService` (RFC 6238 2FA), `RateLimitFilter`, `SecurityHeadersFilter`, REST controllers (`/api/auth/**`, `/api/tracks/**`, `/api/dashboard/**`, `/api/shop/**`, `/api/chat/**`), WebSocket E2EE relay (`/ws/chat`), and a `FirestoreStoreAdapter` syncing state with Cloud Firestore (with in-memory store fallback for fast offline JUnit TDD).
  - **React Native + Tailwind Frontend (`frontend/`)** connects to Spring Boot REST + WebSockets when reachable (`EXPO_PUBLIC_API_URL`) and seamlessly falls back/syncs with Firebase Auth + Cloud Firestore directly during Render cold-starts, displaying a live connection indicator in Settings.
- *Why selected*: Satisfies 100% of Spring Boot + Render + Vercel + Firebase requirements while guaranteeing instant <1s interactive load times on Vercel and low-end devices.

---

## 4. Technical Architecture & Security Design

### 4.1 Authentication, PII Protection & Middlewares
- **Signup Fields**: Strictly `fullName`, `email`, `password`, `phone`.
- **Password Storage**: `BCryptPasswordEncoder(10)` (cost factor 10 balances OWASP brute-force resistance with ~75ms hashing latency on Render's 0.1 vCPU).
- **Personal Information Hashing & Encryption**:
  - `emailHash = HMAC-SHA256(pepper, lowercase(trim(email)))`
  - `phoneHash = HMAC-SHA256(pepper, digitsOnly(phone))`
  - `phoneEncrypted = AES-256-GCM(encryptionKey, iv, phone)`
  - Raw phone numbers and TOTP secrets are never persisted in plaintext.
- **JWT Architecture**:
  - `accessToken`: 15-minute TTL, signed with `HS256` (256-bit secret), carries `sub` (userId), `role`, `twoFactorVerified`, `tokenVersion`.
  - `refreshToken`: 7-day TTL, rotated on refresh; password reset increments `tokenVersion` to revoke active tokens immediately.
  - When a user enables Optional 2FA, primary login issues a short-lived `preAuthToken` (`scope: "2fa_pending"`, 5-minute TTL) that is rejected by protected API routes until `/api/auth/2fa/verify` validates the 6-digit RFC 6238 TOTP code (or single-use hashed backup code).
- **Google OAuth Login**:
  - Frontend authenticates via Firebase `GoogleAuthProvider` (`signInWithPopup` / `signInWithCredential`), pulling `displayName`, `email`, and `photoURL` directly from Google, then exchanges the Google/Firebase ID token with `/api/auth/google` (verified against Google/Firebase public keys/tokeninfo) and syncs the Firestore user profile.
- **Password Recovery**:
  - Dual support: Firebase Auth `sendPasswordResetEmail` + Spring `/api/auth/password/forgot` & `/api/auth/password/reset` with single-use SHA-256 hashed expiring reset tokens (15-minute TTL).
- **Middlewares**:
  - `SecurityHeadersFilter`: `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
  - `RateLimitFilter`: Bounded LRU/sliding-window token bucket (strict limit on `/api/auth/**` to stop credential stuffing, generous limit on read APIs, periodic eviction to cap memory).
  - `JwtAuthenticationFilter`: Stateless Bearer validation enforcing `scope == "full"`.

### 4.2 End-to-End Encrypted (E2EE) WebSocket Chat + Invites + Auto-Translation
1. **Key Generation & Invite Handshake**:
   - Each client generates an **ECDH P-256** keypair locally (`WebCrypto subtle` with pure-TS fallback). The public key JWK/base64 + 8-char SHA-256 fingerprint is published to the user's profile; the private key stays strictly in local secure storage.
   - Users share a unique **Invite Code** (e.g., `ORG-8K4M2P`). Accepting an invite creates a 1:1 or study-group room where each participant derives the shared **AES-256-GCM** room key via `ECDH(myPrivateKey, peerPublicKey) -> HKDF-SHA256`.
2. **Encrypted Framing over WebSocket (`/ws/chat`) & Firestore**:
   - Wire frame:
     ```json
     {
       "type": "CHAT_CIPHERTEXT",
       "roomId": "room_abc123",
       "messageId": "msg_01...",
       "senderId": "usr_...",
       "senderName": "Ana Silva",
       "ciphertext": "<base64-aes-256-gcm>",
       "iv": "<base64-96bit-nonce>",
       "keyFingerprint": "9F2C-44A1",
       "sourceLang": "en",
       "sentAt": "2026-12-29T23:10:00Z"
     }
     ```
   - Spring's `E2eeChatWebSocketHandler` validates JWT ownership, enforces `16 KB` max payload size, verifies `ciphertext` & `iv` non-emptiness, rejects any frame containing a `plaintext` field, and fans out only to authorized room members (with 25s ping/pong heartbeat for Render's proxy).
3. **Post-Decryption Automatic Translation**:
   - Decryption occurs exclusively on the recipient's client.
   - If `autoTranslate` is active and `frame.sourceLang !== userPreferredLang`, the client translates the decrypted text locally (using Browser Built-in Translator API when available, falling back to an offline technical phrase/dictionary engine + optional user-consented translation API), displaying both the translated message and an accessible `<span lang={sourceLang}>` toggle for the original text.

### 4.3 Curriculum Architecture (5 Tracks + Core Engineering Deep Dives)
Every track includes **Foundations**, **Framework/Library Implementation**, **Production Code & Security Tricks ("Macetes de Produção")**, **Official Documentation Links**, and an **Interactive Verification Challenge** awarding EXP:
1. **Backend Java** (`java-backend`):
   - *Aula 1*: Fundamentos da JVM, Records, Pattern Matching & Paralelismo com Virtual Threads (`Executors.newVirtualThreadPerTaskExecutor()`, `CompletableFuture`).
   - *Aula 2*: Ecossistema Spring Boot 3, Spring Data JPA (resolvendo N+1, HikariCP) & Bean Validation.
   - *Aula 3*: Segurança com Spring Security 6, Filtros JWT, BCrypt, Hashing de PII & Integração Segura com Frontend (CORS, RFC 9457 `ProblemDetail`).
2. **Backend Python** (`python-backend`):
   - *Aula 1*: Fundamentos Python 3.12+, Tipagem Forte, Pydantic v2, GIL vs `multiprocessing` (Paralelismo CPU) vs `asyncio` (Concorrência I/O).
   - *Aula 2*: FastAPI Assíncrono, Dependency Injection, SQLAlchemy 2.0 Async & Segurança OAuth2/Argon2/BCrypt.
   - *Aula 3*: Engenharia de Dados & Pipeline **ETL** em Produção (Extract paginado/streaming, Transform com sanitização e anonimização LGPD, Load idempotente em lote com Dead-Letter Queue).
3. **Backend JavaScript / TypeScript** (`js-backend`):
   - *Aula 1*: Fundamentos do V8 Event Loop, Streams com Backpressure, `worker_threads` (Paralelismo) & Validação Runtime com TypeScript + Zod.
   - *Aula 2*: Arquitetura com Fastify / NestJS, Middlewares de Segurança (`helmet`, Rate Limiting Token Bucket), Prisma/Prepared Statements.
   - *Aula 3*: **WebSockets** em Tempo Real, Criptografia Ponta a Ponta (E2EE), Heartbeats & Integração Resiliente Frontend-Backend (`Idempotency-Key`, Refresh Queue).
4. **Bancos de Dados — MySQL Relacional & Poliglota** (`databases-mysql`):
   - *Aula 1*: Modelagem Relacional & **MySQL 8 InnoDB** Profundo (Chaves, Normalização 1NF–3NF, Índices Compostos B+Tree, Regra do Prefixo à Esquerda e `EXPLAIN ANALYZE`).
   - *Aula 2*: Transações ACID, Níveis de Isolamento, MVCC, `SELECT ... FOR UPDATE`, Prevenção Total de SQL Injection & Dimensionamento de Connection Pool.
   - *Aula 3*: Além do MySQL — Comparativo Prático com **PostgreSQL** (JSONB/RLS), **Firebase Cloud Firestore** (Modelagem NoSQL orientada a leitura) e **Redis** (Cache-Aside & Anti-Stampede).
5. **Git & GitHub no Mercado de Trabalho** (`github-workflow`):
   - *Aula 1*: Fundamentos Internos do Git (DAG, Commits Atômicos, Branches, `rebase` vs `merge`, `stash`, `cherry-pick` e `bisect`).
   - *Aula 2*: Fluxos de Trabalho Reais (GitHub Flow vs Trunk-Based Development, Conventional Commits, Pull Requests Profissionais, `CODEOWNERS` e Code Review).
   - *Aula 3*: Segurança em Repositórios & CI/CD com **GitHub Actions** (Branch Protection, Secret Scanning, Testes Automatizados e Deploy Contínuo Vercel + Render).

### 4.4 Weekly Dashboard, EXP & Profile Customization Store
- **Weekly Performance Dashboard**:
  - Tracks daily EXP earned, lessons completed, and challenges solved across the last 7 days (`Seg`–`Dom`) plus a 28-day GitHub-style activity grid, current study streak, and track completion rings/bars.
- **EXP Rewards (Idempotent per activity ID)**:
  - Completing a Lesson: `+120 EXP`
  - Passing a Track Code/Architecture Challenge: `+250 EXP`
  - Completing 100% of a Track: `+500 EXP` bonus
- **Profile Customization Store**:
  - Users spend earned `availableExp` (while retaining `totalExp` for level calculation!) to unlock and equip:
    - **Avatar Frames** (`frame-commit-green` 150 EXP, `frame-jvm-amber` 300 EXP, `frame-zerotrust-cyan` 450 EXP, `frame-staff-gold` 800 EXP)
    - **Developer Titles** (`title-backend-dev` 120 EXP, `title-mysql-dba` 280 EXP, `title-sec-ops` 400 EXP, `title-distributed-arch` 750 EXP)
    - **Profile Banners** (`banner-primer-matrix` 200 EXP, `banner-sql-blueprint` 350 EXP, `banner-cipher-grid` 500 EXP)
    - **Status Badges** (`badge-bug-hunter` 180 EXP, `badge-e2ee-pioneer` 320 EXP)

### 4.5 Render Free Tier & Weak Device Optimizations
- **Backend (`backend/Dockerfile` & `application.yml`)**:
  - Multi-stage build (`eclipse-temurin:21-jdk-alpine` -> `eclipse-temurin:21-jre-alpine`).
  - `JAVA_TOOL_OPTIONS="-XX:+UseSerialGC -XX:MaxRAMPercentage=68.0 -XX:TieredStopAtLevel=1 -Xss256k -XX:MaxMetaspaceSize=96m -Dspring.jmx.enabled=false"`.
  - Lazy bean initialization (`spring.main.lazy-initialization=true`), max Tomcat threads `15`, GZIP compression enabled, lightweight `/api/health` endpoint (<2ms).
- **Frontend (`frontend/`)**:
  - Split lightweight contexts/stores so typing in Search or Chat never re-renders the Drawer or Curriculum view.
  - Memoized Lesson/Code blocks, lightweight custom syntax highlighter (zero 600KB Prism/Monaco bundle bloat!), `FlatList` virtualization for chat lists, and automatic animation disabling when `reducedMotion` or low-power mode is active.
