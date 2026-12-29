# OrganizationPlace Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (autonomous inline execution with specialist subagent delegation for Firestore Security Rules and final whole-branch code review) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build, test, verify, and deploy OrganizationPlace—a GitHub-inspired backend engineering learning platform with 5 market-ready tracks, weekly performance dashboard, EXP profile customization store, hardened Spring Boot 3 security (JWT, BCrypt, PII hashing/encryption, optional TOTP 2FA, password recovery, Google OAuth), Firebase Firestore persistence, and E2EE auto-translated WebSocket chat.

**Architecture:** Monorepo containing `backend/` (Spring Boot 3.4, Java 21 target, Spring Security 6, WebSocket E2EE relay, Firestore REST/Admin adapter, Render Docker Blueprint), `frontend/` (Expo React Native + React Native Web + NativeWind Tailwind CSS, deployed as a static SPA to Vercel with dual-transport Spring + Firebase sync), and root Firebase configuration (`firebase.json`, `firestore.rules`, `firestore.indexes.json`).

**Tech Stack:** React Native 0.76 / Expo SDK 52 (`react-native-web`), NativeWind / Tailwind CSS, TypeScript, WebCrypto ECDH P-256 + AES-256-GCM, Firebase Auth & Cloud Firestore, Java 21 (`--release 21`), Spring Boot 3.4, Spring Security 6, BCrypt, JJWT 0.12.6, Spring WebSocket, JUnit 5 + MockMvc, Jest/Node test runner, GitHub CLI, Vercel, Render Blueprint.

**Spec:** `docs/superpowers/specs/2026-12-29-organizationplace-design.md`

## Global Constraints

- Repository name on GitHub MUST be `OrganizationPlace` (`Joao-Pedro-Mendes008/OrganizationPlace`).
- Registration form MUST ask ONLY for Full Name (`fullName`), Email (`email`), Password (`password`), and Phone Number (`phone`), plus Google Sign-In option, Optional 2FA, and Password Recovery.
- Header MUST contain ONLY profile info, search box, and settings icon (`no header só terá informações do perfil, caixa de pesquisa e um ícone de configurações`).
- Left Drawer MUST show ONLY track/navigation icons when collapsed (`reduzido`) and icons + language/track names when expanded (`ampliado`).
- UI MUST look authentic, responsive, modern, GitHub Primer-inspired, with Dark Mode and Accessibility controls, and ZERO "AI Slop".
- Chat MUST use WebSockets with End-to-End Encryption (server rejects plaintext payloads) + invite system + automatic translation option for foreign peers.
- Backend MUST compile with `--release 21` (no Lombok annotation processors so JDK 27 builds cleanly) and use Render Free Tier memory/CPU optimizations (`UseSerialGC`, `MaxRAMPercentage=68.0`, `TieredStopAtLevel=1`).

## Review Focus

1. **Duplicate EXP farming on repeated lesson/challenge submission** — Submitting the same `activityId` twice MUST return current EXP without awarding duplicate EXP.
2. **2FA bypass using `preAuthToken` on protected routes** — A token issued before 2FA verification (`scope: "2fa_pending"`) MUST be rejected (`401/403`) on `/api/dashboard`, `/api/shop/**`, and `/ws/chat` until `/api/auth/2fa/verify` issues a full token.
3. **Plaintext leakage over E2EE WebSocket or Firestore** — Sending a WebSocket chat payload missing `ciphertext`/`iv` or containing a `plaintext` field MUST be rejected immediately by the server and blocked by `firestore.rules`.
4. **Insufficient EXP or duplicate purchase in Customization Store** — Attempting to purchase an item exceeding `availableExp` or already owned MUST fail gracefully (`400 Bad Request`) without negative balances.
5. **PII exposure in stored user records or API responses** — Stored user objects MUST hash email/phone via HMAC-SHA256 and encrypt raw phone/TOTP secret via AES-256-GCM; API profile responses MUST never leak `passwordHash`, `totpSecretEncrypted`, or raw encryption keys.

---

## File Structure

```text
OrganizationPlace/
├── firebase.json
├── .firebaserc
├── firestore.rules
├── firestore.indexes.json
├── render.yaml
├── README.md
├── docs/superpowers/
│   ├── specs/2026-12-29-organizationplace-design.md
│   └── plans/2026-12-29-organizationplace-plan.md
├── backend/
│   ├── Dockerfile
│   ├── mvnw.cmd
│   ├── mvnw
│   ├── .mvn/wrapper/maven-wrapper.properties
│   ├── pom.xml
│   └── src/
│       ├── main/
│       │   ├── resources/application.yml
│       │   └── java/com/organizationplace/
│       │       ├── OrganizationPlaceApplication.java
│       │       ├── config/ (SecurityConfig.java, WebSocketConfig.java, CorsConfig.java)
│       │       ├── security/ (PiiCryptoService.java, JwtService.java, TotpService.java, JwtAuthenticationFilter.java, RateLimitFilter.java, SecurityHeadersFilter.java)
│       │       ├── model/ (UserAccount.java, StudyProgress.java, ShopItem.java, ChatInvite.java, EncryptedChatFrame.java, CurriculumModels.java)
│       │       ├── repository/ (DataStore.java, InMemoryDataStore.java, FirestoreSyncService.java)
│       │       ├── service/ (AuthService.java, CurriculumService.java, GamificationService.java, ChatInviteService.java)
│       │       ├── controller/ (HealthController.java, AuthController.java, CurriculumController.java, GamificationController.java, ChatController.java, ApiExceptionHandler.java)
│       │       └── websocket/ (E2eeChatWebSocketHandler.java)
│       └── test/java/com/organizationplace/
│           ├── security/ (PiiCryptoServiceTest.java, JwtAndTotpServiceTest.java)
│           ├── service/ (AuthServiceTest.java, GamificationServiceTest.java)
│           └── controller/ (SecurityAndApiIntegrationTest.java, E2eeWebSocketHandlerTest.java)
└── frontend/
    ├── package.json
    ├── app.json
    ├── tsconfig.json
    ├── tailwind.config.js
    ├── global.css
    ├── babel.config.js
    ├── metro.config.js
    ├── vercel.json
    ├── App.tsx
    ├── src/
    │   ├── config/firebase.ts
    │   ├── types/domain.ts
    │   ├── data/
    │   │   ├── curriculum.ts
    │   │   └── shopCatalog.ts
    │   ├── utils/
    │   │   ├── e2eeCrypto.ts
    │   │   ├── translator.ts
    │   │   └── gamification.ts
    │   ├── services/
    │   │   ├── apiClient.ts
    │   │   └── chatSocket.ts
    │   ├── context/
    │   │   ├── ThemeAndA11yContext.tsx
    │   │   ├── AuthContext.tsx
    │   │   └── StudyContext.tsx
    │   └── components/
    │       ├── HeaderBar.tsx
    │       ├── CollapsibleLeftDrawer.tsx
    │       ├── DashboardView.tsx
    │       ├── TrackLessonView.tsx
    │       ├── CodeBlockCard.tsx
    │       ├── ProfileShopModal.tsx
    │       ├── E2eeChatView.tsx
    │       ├── AuthModal.tsx
    │       └── SettingsModal.tsx
    └── src/__tests__/
        ├── e2eeCrypto.test.ts
        ├── gamificationAndSearch.test.ts
        └── translator.test.ts
```

---

### Task 1: Cloud Provisioning — GitHub Repository, Firebase Project & Firestore Security Rules

**Files:**
- Create: `firebase.json`, `.firebaserc`, `firestore.indexes.json`, `firestore.rules`

**Interfaces:**
- Produces: GitHub remote `https://github.com/Joao-Pedro-Mendes008/OrganizationPlace.git`, Firebase project config (Web SDK keys & Firestore rules deployed).

- [ ] **Step 1: Create public GitHub repository `OrganizationPlace` via `gh.cmd`**
  Run: `gh.cmd repo create Joao-Pedro-Mendes008/OrganizationPlace --public --description "GitHub-inspired Backend Engineering, Security & Architecture Study Platform"`
  Expected: Repository created URL printed.

- [ ] **Step 2: Provision/select Firebase project and Web App via `npx.cmd -y firebase-tools@latest`**
  Create Firebase project `organization-place-2026` (or unique suffix if taken), create Web App, configure `firebase.json` & `.firebaserc` & `firestore.indexes.json`.

- [ ] **Step 3: Author `firestore.rules` via `firestore-rules-author` subagent**
  Delegate `firestore.rules` creation to `firestore-rules-author` enforcing strict `request.auth != null` ownership on `users/{uid}`, `progress/{uid}`, `invites/{inviteCode}`, and `rooms/{roomId}/messages/{messageId}` (explicitly forbidding any `plaintext` field on encrypted chat messages!).

- [ ] **Step 4: Deploy Firestore rules & indexes (or verify rules syntax if billing/API activation pending)**
  Run: `npx.cmd -y firebase-tools@latest deploy --only firestore --project <PROJECT_ID>`

---

### Task 2: Spring Boot 3 Cryptography, JWT & TOTP 2FA Core (TDD)

**Files:**
- Create: `backend/pom.xml`, `backend/mvnw.cmd`, `backend/mvnw`, `backend/.mvn/wrapper/maven-wrapper.properties`, `backend/src/main/resources/application.yml`, `backend/src/main/java/com/organizationplace/OrganizationPlaceApplication.java`
- Create: `backend/src/main/java/com/organizationplace/security/PiiCryptoService.java`, `JwtService.java`, `TotpService.java`
- Test: `backend/src/test/java/com/organizationplace/security/PiiCryptoServiceTest.java`, `JwtAndTotpServiceTest.java`

**Interfaces:**
- Produces:
  - `PiiCryptoService`: `hashEmail(String)`, `hashPhone(String)`, `encryptPii(String)`, `decryptPii(String)`
  - `JwtService`: `issueAccessToken(String userId, String email, int tokenVersion, boolean twoFactorVerified)`, `issuePreAuthToken(String userId, int tokenVersion)`, `issueRefreshToken(String userId, int tokenVersion)`, `parseToken(String token)`
  - `TotpService`: `generateSecret()`, `buildOtpAuthUri(String email, String secret)`, `generateCode(String secret, long epochSeconds)`, `verifyCode(String secret, String code)`

- [ ] **Step 1: Bootstrap Maven Wrapper & write failing `PiiCryptoServiceTest` and `JwtAndTotpServiceTest`**
  Test deterministic HMAC-SHA256 normalization, AES-256-GCM random IV roundtrip + tamper failure, JWT `2fa_pending` vs `full` scope claims, and RFC 6238 6-digit TOTP verification.
- [ ] **Step 2: Run `.\mvnw.cmd test` to verify RED**
- [ ] **Step 3: Implement `PiiCryptoService`, `JwtService`, and `TotpService`**
- [ ] **Step 4: Run `.\mvnw.cmd test` to verify GREEN and commit**

---

### Task 3: Backend Auth, Middlewares, Gamification, Curriculum & E2EE WebSockets (TDD)

**Files:**
- Create: `backend/src/main/java/com/organizationplace/model/*`, `repository/*`, `service/*`, `security/*Filter.java`, `config/*`, `controller/*`, `websocket/E2eeChatWebSocketHandler.java`, `backend/Dockerfile`, `render.yaml`
- Test: `backend/src/test/java/com/organizationplace/service/GamificationServiceTest.java`, `backend/src/test/java/com/organizationplace/controller/SecurityAndApiIntegrationTest.java`, `backend/src/test/java/com/organizationplace/controller/E2eeWebSocketHandlerTest.java`

**Interfaces:**
- Consumes: `PiiCryptoService`, `JwtService`, `TotpService`
- Produces REST & WS contracts:
  - `POST /api/auth/register` (`{ fullName, email, password, phone }`)
  - `POST /api/auth/login` (`{ email, password }` -> returns tokens OR `{ requiresTwoFactor: true, preAuthToken }`)
  - `POST /api/auth/google` (`{ idToken, fullName, email, photoUrl, phone? }`)
  - `POST /api/auth/2fa/setup`, `POST /api/auth/2fa/enable`, `POST /api/auth/2fa/verify`, `POST /api/auth/2fa/disable`
  - `POST /api/auth/password/forgot`, `POST /api/auth/password/reset`
  - `GET /api/tracks`, `GET /api/dashboard`, `POST /api/progress/complete` (`{ activityId, type, trackId }`)
  - `GET /api/shop/items`, `POST /api/shop/purchase`, `POST /api/shop/equip`
  - `POST /api/chat/invites/accept`, `GET /api/chat/rooms`
  - `WS /ws/chat?token=<jwt>` (relays only E2EE `{ ciphertext, iv, roomId, ... }`, rejects `plaintext`)

- [ ] **Step 1: Write failing tests in `GamificationServiceTest`, `SecurityAndApiIntegrationTest`, and `E2eeWebSocketHandlerTest`**
  Pin all 5 Review Focus cases: idempotent EXP, `preAuthToken` blocked on `/api/dashboard`, plaintext rejected on WebSocket, insufficient EXP purchase rejected, and PII redacted in responses + CSP/security headers present.
- [ ] **Step 2: Run `.\mvnw.cmd test` to verify RED**
- [ ] **Step 3: Implement models, repositories (InMemory + Firestore REST sync), services, security filters, controllers, WebSocket handler, `Dockerfile`, and `render.yaml`**
- [ ] **Step 4: Run `.\mvnw.cmd test package` to verify all JUnit tests PASS and fat JAR builds cleanly; commit**

---

### Task 4: Frontend Core Utilities — Client E2EE Crypto, Auto-Translator & Gamification Engine (TDD)

**Files:**
- Create: `frontend/package.json`, `tsconfig.json`, `app.json`, `tailwind.config.js`, `global.css`, `babel.config.js`, `metro.config.js`, `vercel.json`
- Create: `frontend/src/types/domain.ts`, `frontend/src/utils/e2eeCrypto.ts`, `frontend/src/utils/translator.ts`, `frontend/src/utils/gamification.ts`
- Test: `frontend/src/__tests__/e2eeCrypto.test.ts`, `frontend/src/__tests__/translator.test.ts`, `frontend/src/__tests__/gamificationAndSearch.test.ts`

**Interfaces:**
- Produces:
  - `e2eeCrypto`: `generateIdentityKeyPair()`, `deriveSharedRoomKey(privateJwk, peerPublicJwk)`, `encryptMessageE2ee(roomKey, plaintext, sourceLang)`, `decryptMessageE2ee(roomKey, frame)`
  - `translator`: `translatePostDecryption(text, sourceLang, targetLang)`
  - `gamification`: `computeLevel(totalExp)`, `applyActivityCompletion(state, activityId, rewardExp)`, `purchaseCustomization(state, item)`

- [ ] **Step 1: Initialize `frontend/` dependencies and write failing tests for ECDH P-256 + AES-256-GCM roundtrip/tamper rejection, post-decryption translation, and idempotent EXP/shop math**
- [ ] **Step 2: Run `npm.cmd test` in `frontend/` to verify RED**
- [ ] **Step 3: Implement `e2eeCrypto.ts`, `translator.ts`, and `gamification.ts`**
- [ ] **Step 4: Run `npm.cmd test` to verify GREEN and commit**

---

### Task 5: Deep Market-Ready Curriculum & Customization Catalog

**Files:**
- Create: `frontend/src/data/curriculum.ts`, `frontend/src/data/shopCatalog.ts`

**Interfaces:**
- Produces: 5 complete tracks (`java-backend`, `python-backend`, `js-backend`, `databases-mysql`, `github-workflow`) + cross-cutting deep-dive modules covering **Backend Security**, **ETL**, **WebSockets**, **Parallelism**, and **Frontend-Backend Integration**, with production code snippets, official doc links, "Macetes Seguros", and interactive verification challenges.

- [ ] **Step 1: Write curriculum completeness test in `gamificationAndSearch.test.ts` asserting all 5 tracks, required deep-dive topics (ETL, WebSockets, Paralelismo, MySQL, BCrypt/JWT, GitHub), official doc URLs, and interactive challenges exist**
- [ ] **Step 2: Run `npm.cmd test` to verify RED**
- [ ] **Step 3: Implement `curriculum.ts` and `shopCatalog.ts` with rich, authentic, senior-level engineering lessons and real production code**
- [ ] **Step 4: Run `npm.cmd test` to verify GREEN and commit**

---

### Task 6: GitHub-Inspired UI, Strict Drawer & Header, Accessibility, Auth/2FA & E2EE Chat

**Files:**
- Create: `frontend/src/config/firebase.ts`, `frontend/src/services/apiClient.ts`, `frontend/src/services/chatSocket.ts`
- Create: `frontend/src/context/ThemeAndA11yContext.tsx`, `AuthContext.tsx`, `StudyContext.tsx`
- Create: `frontend/src/components/HeaderBar.tsx`, `CollapsibleLeftDrawer.tsx`, `DashboardView.tsx`, `TrackLessonView.tsx`, `CodeBlockCard.tsx`, `ProfileShopModal.tsx`, `E2eeChatView.tsx`, `AuthModal.tsx`, `SettingsModal.tsx`, `frontend/App.tsx`

- [ ] **Step 1: Implement Theme & Accessibility Engine (`color-scheme`, dark/light toggle, font scaling, high contrast, reduced motion, skip links) and Dual-Transport Auth + Study Contexts (Spring Boot API + Firebase Auth/Firestore sync)**
- [ ] **Step 2: Implement `CollapsibleLeftDrawer` (icons-only when collapsed, icons + language names when expanded) and `HeaderBar` (strictly ONLY profile info, search box, and settings icon)**
- [ ] **Step 3: Implement `DashboardView` (weekly performance chart, GitHub contribution matrix, challenges), `TrackLessonView` + `CodeBlockCard` (interactive lessons, architecture tabs, runnable quiz/code verification challenge), and `ProfileShopModal` (EXP store & live avatar/banner preview)**
- [ ] **Step 4: Implement `AuthModal` (4-field registration, Google login, optional TOTP 2FA with `inputmode="numeric"` & `autocomplete="one-time-code"`, password recovery), `SettingsModal`, and `E2eeChatView` (invite codes, ECDH handshake, AES-256-GCM WebSocket + Firestore realtime relay, wire ciphertext inspector, automatic translation toggle)**
- [ ] **Step 5: Run `npm.cmd test` and `npx.cmd expo export --platform web` to verify zero TypeScript/build errors; commit**

---

### Task 7: Final Code Review, Documentation, GitHub Push & Live Vercel Deployment

**Files:**
- Create: `README.md`

- [ ] **Step 1: Write comprehensive `README.md` documenting architecture, local run instructions, security design, Render 1-click Blueprint deployment, and Vercel + Firebase live links**
- [ ] **Step 2: Run full backend (`.\mvnw.cmd test package`) and frontend (`npm.cmd test` + `npx.cmd expo export --platform web`) verification suites**
- [ ] **Step 3: Dispatch Superpowers whole-branch code reviewer subagent (`requesting-code-review`) and fix any Critical/Important findings via TDD**
- [ ] **Step 4: Push `main` to `https://github.com/Joao-Pedro-Mendes008/OrganizationPlace` and deploy `frontend` live to Vercel via `vercel-plugin_vercel`, verifying HTTP 200 live URL**
