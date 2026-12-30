# OrganizationPlace

Plataforma de organização de estudos e formação profissional em **Engenharia Backend, Segurança, Bancos de Dados e Integração Backend ↔ Frontend**.

[![Deploy Backend to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/Joao-Pedro-Mendes008/OrganizationPlace)

- **Aplicação Web em Produção (Vercel)**: https://organization-place.vercel.app
- **Repositório GitHub**: https://github.com/Joao-Pedro-Mendes008/OrganizationPlace
- **Projeto Firebase (Firestore & Auth)**: `organization-place-2026`

---

## Arquitetura & Stack Tecnológica

| Camada | Tecnologias & Otimizações |
| :--- | :--- |
| **Frontend (Vercel + Mobile)** | **React Native** (`react-native` / `react-native-web`) + **Tailwind CSS** (`tailwindcss` + `twrnc`) + TypeScript + Vite, otimizado para dispositivos antigos e fracos (`FlatList` virtualizada, `React.memo`, `content-visibility: auto`, Modo Econômico sem animações pesadas). |
| **Backend (Render)** | **Java 21 + Spring Boot 3.4 + Spring Security 6**, **JWT** (`JJWT 0.12.6` Access + Refresh + Token Versioning + Escopo 2FA), **BCrypt** (custo 10), **HMAC-SHA256** (Blind Index de PII), **AES-256-GCM** (criptografia autenticada de PII e segredos TOTP), Rate Limiting em memória limitada, CSP/HSTS headers e **WebSockets (`/ws/chat`)**. |
| **Banco de Dados & Auth** | **Firebase Cloud Firestore** (`organization-place-2026`) com regras estritas (`firestore.rules` validando schemas, tamanhos, separação PII vs Perfil Público e bloqueio de texto plano no chat) + **Firebase Authentication** (Email/Senha, Recuperação de Senha e **Login com Google**). |
| **Chat em Tempo Real E2EE** | Troca de chaves **ECDH P-256** via código de convite (`ORG-XXXXXX`) + derivação **HKDF-SHA256** + cifragem cliente-a-cliente **AES-256-GCM** sobre WebSockets e Firestore + **Tradução Automática Pós-Descriptografia** para colegas estrangeiros (`pt-BR`, `en`, `es`, `fr`, `de`). |

---

## Trilhas Profissionais & Conteúdos Profundos

1. **Backend Java (`java-backend`)** reúne 47 aulas em cinco módulos, do primeiro programa com JDK 21 até uma API com Spring Boot, JPA, H2 e MockMvc. Cada aula inclui uma leitura de referência e uma pergunta com resposta comentada. Os 105 exemplos têm linhas numeradas, trechos comentados, resumo da execução e orientações de uso. Ao editar um exemplo, confira a numeração em `frontend/src/data/tracks/javaLineGuides.ts`. Cada entrada começa na linha indicada e termina antes da próxima. A trilha inclui leitura de chamadas, autoria de métodos, bibliotecas, frameworks e uma introdução ao TypeScript antes da interface. O quarto módulo ensina WebSockets com Spring Boot e o cliente do JDK 21. O quinto módulo conecta um app React Native à API com Expo Web, simula mensagens HTTP e termina com um desafio de CRUD persistente. Inclui exercícios com solução, diário de estudos no terminal, segurança, concorrência e diagnóstico da JVM. Para validar os programas independentes, execute `node scripts/check-java-examples.mjs` em `frontend` com Node 24 e JDK 21.
2. **Backend Python (`python-backend`)**: Python 3.12+, Pydantic v2 estrito, GIL vs `asyncio` vs `ProcessPoolExecutor` (Paralelismo real multi-core), FastAPI Assíncrono, SQLAlchemy 2.0 Async e **Pipelines ETL em Produção** (streaming em chunks `O(1)` de RAM, anonimização HMAC LGPD, prevenção de CSV Injection, Dead-Letter Queue e Upsert idempotente).
3. **Backend JavaScript / TypeScript (`js-backend`)**: V8 Event Loop, prevenção de ReDoS, `worker_threads`, Streams com Backpressure, Fastify/NestJS, Zod `.strict()`, **WebSockets RFC 6455** (Heartbeats de 25s, controle de `bufferedAmount`, E2EE) e Single-Flight Refresh Token Queue no cliente.
4. **Bancos de Dados — MySQL Relacional & Poliglota (`databases-mysql`)**: **MySQL 8 InnoDB** profundo (Clustered Index, índices compostos B+Tree, Regra do Prefixo à Esquerda, queries SARGable, `EXPLAIN ANALYZE`, transações ACID, MVCC, `UPDATE` atômico anti-Race Condition e Prepared Statements contra SQL Injection) + comparativo prático com **PostgreSQL** (`JSONB`), **Cloud Firestore** e **Redis** (`Cache-Aside` com TTL Jitter).
5. **Git & GitHub no Mercado (`github-workflow`)**: Grafo DAG interno do Git, Commits Atômicos, `rebase` seguro (`--force-with-lease`), `git bisect`, Trunk-Based Development vs GitHub Flow, Conventional Commits, `CODEOWNERS`, Code Review e **GitHub Actions CI/CD** endurecido.

---

## Otimizações para o Render Free Tier (512 MB RAM / 0.1 vCPU)

O arquivo [`backend/Dockerfile`](./backend/Dockerfile) e [`render.yaml`](./render.yaml) aplicam ajustes específicos para containers enxutos:
- `-XX:+UseSerialGC -XX:MaxRAMPercentage=68.0 -XX:TieredStopAtLevel=1 -Xss256k -XX:MaxMetaspaceSize=96m` (reduz o uso de RAM da JVM para ~125 MB e acelera o cold-start em ~45%).
- `spring.main.lazy-initialization=true`, `server.tomcat.threads.max=15`, buffer WebSocket limitado a `20 KB`, compressão GZIP e Heartbeat `PING/PONG` de 25s para manter conexões ativas nos proxies do Render.
- **Arquitetura Dual-Transport no Frontend**: caso o container gratuito do Render entre em hibernação após 15 min sem uso, o frontend no Vercel sincroniza instantaneamente direto com o **Firebase Auth + Cloud Firestore**, garantindo zero tela travada em dispositivos móveis.

---

## Execução Local

### 1. Backend (Spring Boot 3 / Java 21+)
```bash
cd backend
./mvnw test
./mvnw spring-boot:run
```

### 2. Frontend (React Native Web + Tailwind CSS)
```bash
cd frontend
npm install
npm test
npm run dev
```

---

## Publicação na Nuvem

- **Frontend (Vercel)**: Configurado no diretório `frontend` (`npm run build` → `dist/`).
- **Banco de Dados (Firebase)**: Projeto `organization-place-2026` (`npx firebase-tools deploy --only firestore,auth`).
- **Backend (Render)**: Clique no botão **Deploy to Render** no topo deste README — o Blueprint [`render.yaml`](./render.yaml) configura o container Docker, health check `/api/health` e segredos criptográficos (`JWT_SECRET`, `PII_PEPPER`, `PII_AES_KEY`) automaticamente.

### Foto e nametag

Em Meu perfil, o usuário pode escolher uma imagem JPG, PNG ou WebP de até 5 MB. O navegador envia uma miniatura JPEG quadrada de 240 px. A nametag pública tem de 3 a 20 caracteres e pode se repetir entre usuários. O código de convite continua a identificar a conta.

As regras de `identities/{uid}` usam a hora do servidor para exigir 14 dias entre mudanças da nametag. A troca da foto preserva esse prazo. Na raiz do repositório, publique as regras com `npx firebase-tools deploy --only firestore:rules --project organization-place-2026`. Esse passo é independente do deploy do site. Se o acesso à coleção estiver indisponível, o editor indica que as mudanças ficam no navegador.

Para testar as regras localmente com Java 21 e Node 24, inicie o emulador com `npx firebase-tools emulators:start --only firestore --project demo-organizationplace`. Em `frontend`, use `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 npm test`, ajustando a porta ao endereço informado pelo emulador.


### Projetos

Em **Projetos**, abaixo de **Conversas**, crie quadros e organize tarefas por etapa ou prazo. Os projetos locais ficam no navegador. Ao entrar na conta, é possível copiar os quadros de visitante e escolher **Sincronizar projeto**. Confira a conta antes de copiar dados de um dispositivo compartilhado.

Para colaborar, publique as regras de `firestore.rules` no Firestore do projeto `organization-place-2026`. O dono usa **Convidar** com o código ORG da outra pessoa. Quem recebe o convite pode aceitar ou recusar em **Projetos**. Participantes podem criar, alterar, mover e excluir tarefas. As consultas usam índices automáticos. As coleções `projects`, `projects/{id}/tasks` e `projectInvites` aparecem com as primeiras gravações.

As regras de Projetos são uma proposta para revisão. Antes de liberar a aplicação, confira se não existe uma permissão global que conceda acesso aos quadros e teste com duas contas e uma terceira sem convite.
