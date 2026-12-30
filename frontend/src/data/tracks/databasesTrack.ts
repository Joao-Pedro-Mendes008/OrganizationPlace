import type { Track, TrackModule } from '../../types/domain.ts';

const modules: TrackModule[] = [
  // =========================================================================
  // MÓDULO 1 — INICIANTE
  // =========================================================================
  {
    id: 'db-mod-1',
    order: 1,
    level: 'Iniciante',
    title: 'Módulo 1: Fundamentos de Bancos Relacionais & SQL no MySQL 8',
    description:
      'Modelagem relacional do zero, Normalização (1NF–3NF), consultas SQL com JOINs, agregações, CTEs (`WITH`) e tipos profissionais no MySQL 8.',
    lessons: [
      {
        id: 'db-01-modelagem-normalizacao',
        trackId: 'databases-mysql',
        moduleId: 'db-mod-1',
        order: 1,
        title: 'Modelagem Relacional do Zero: Entidades, Chaves e Normalização (1NF a 3NF)',
        category: 'Fundamentos',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Aprenda a projetar tabelas relacionais sem redundância destrutiva: chaves primárias (`PK`), chaves estrangeiras (`FK`), relacionamentos 1:N e N:N e Formas Normais (1NF, 2NF, 3NF).',
        deepDiveSections: [
          {
            heading: 'Por Que Normalizar Antes de Pensar em Desnormalizar',
            content:
              'Modelagem relacional começa identificando entidades (`users`, `tracks`, `enrollments`) e suas cardinalidades. Na **1NF**, cada coluna guarda um valor atômico (jamais guarde `"java,python,sql"` separado por vírgula numa coluna!). Na **2NF** e **3NF**, eliminamos dependências parciais e transitivas para evitar **anomalias de atualização** (mudar o nome de uma trilha em 1 linha e esquecer 50.000 cópias). Relacionamentos muitos-para-muitos (`N:N`) sempre usam uma **tabela associativa** com chave estrangeira e constraint `UNIQUE`.',
            keyTakeaways: [
              'Use `ON DELETE RESTRICT` como padrão em `FOREIGN KEY` de dados críticos para evitar apagar histórico financeiro por acidente.',
              'Sempre nomeie constraints explicitamente (`uk_users_email`, `fk_enrollments_user`) para facilitar diagnósticos em produção.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'mysql-ddl-3nf-code',
            title: 'Modelagem 3NF no MySQL 8 com Tabela Associativa N:N e Constraints',
            language: 'sql',
            description: 'Estrutura relacional limpa para alunos matriculados em múltiplas trilhas.',
            code: `CREATE TABLE students (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    full_name VARCHAR(120) NOT NULL,
    email_hmac CHAR(64) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_students_email_hmac (email_hmac)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE tracks (
    id SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
    slug VARCHAR(48) NOT NULL,
    title VARCHAR(140) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_tracks_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE enrollments (
    student_id BIGINT UNSIGNED NOT NULL,
    track_id SMALLINT UNSIGNED NOT NULL,
    enrolled_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (student_id, track_id),
    CONSTRAINT fk_enroll_student FOREIGN KEY (student_id) REFERENCES students (id) ON DELETE RESTRICT,
    CONSTRAINT fk_enroll_track FOREIGN KEY (track_id) REFERENCES tracks (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;`,
            securityTip: 'Armazenar `email_hmac CHAR(64)` com `UNIQUE KEY` protege o e-mail contra vazamento em dumps SQL mantendo integridade de unicidade `O(log n)` no banco.',
          },
        ],
        proTips: [
          'Use sempre `utf8mb4` no MySQL — o antigo `utf8` (`utf8mb3`) trunca emojis e caracteres Unicode de 4 bytes.',
        ],
        officialDocs: [
          {
            title: 'MySQL 8.4 Reference Manual — FOREIGN KEY Constraints',
            url: 'https://dev.mysql.com/doc/refman/8.4/en/create-table-foreign-keys.html',
            provider: 'MySQL Docs',
          },
        ],
        challenge: {
          id: 'challenge:db-01',
          prompt: 'Por que guardar uma lista de trilhas concluídas como texto `"java,python,mysql"` dentro de uma única coluna `VARCHAR` viola a 1ª Forma Normal (1NF) e prejudica o backend?',
          codeContext: 'completed_tracks VARCHAR(500) -- "java,python,mysql"',
          options: [
            {
              id: 'a',
              text: 'Impede uso de chaves estrangeiras, exige `LIKE "%mysql%"` (Full Table Scan) e gera anomalias ao atualizar ou contar estatísticas.',
              explanation: 'Correto! Use uma tabela filha/associativa indexada (`student_id`, `track_id`).',
            },
            {
              id: 'b',
              text: 'Porque o MySQL não permite vírgulas em strings.',
              explanation: 'Incorreto.',
            },
            {
              id: 'c',
              text: 'Porque viola a criptografia HTTPS.',
              explanation: 'Incorreto.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
      {
        id: 'db-02-sql-joins-groupby-ctes',
        trackId: 'databases-mysql',
        moduleId: 'db-mod-1',
        order: 2,
        title: 'SQL na Prática: INNER/LEFT JOIN, GROUP BY, HAVING e CTEs (`WITH`)',
        category: 'Fundamentos',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Escreva consultas SQL limpas e legíveis de mercado: diferença exata entre `INNER JOIN` e `LEFT JOIN`, filtragem pré (`WHERE`) vs pós-agregação (`HAVING`) e CTEs (`WITH`).',
        deepDiveSections: [
          {
            heading: 'Dominando JOINs, Agregações e CTEs no MySQL 8',
            content:
              'Um erro frequente ao usar `LEFT JOIN` é colocar um filtro da tabela da direita no `WHERE` (ex: `WHERE c.status = "DONE"`), o que transforma silenciosamente o `LEFT JOIN` em `INNER JOIN` eliminando registros sem correspondência! Filtros da tabela opcional devem ir na cláusula `ON`. Para relatórios complexos (como o ranking semanal da dashboard), use **CTEs (`WITH weekly_totals AS (...)`)** em vez de subqueries aninhadas ilegíveis — disponíveis nativamente desde o MySQL 8.0.',
            keyTakeaways: [
              '`WHERE` filtra linhas **antes** do `GROUP BY`; `HAVING` filtra grupos **depois** da agregação (`SUM`, `COUNT`).',
              'Use `COALESCE(SUM(exp), 0)` para retornar `0` em vez de `NULL` quando um aluno não completou aulas na semana.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'mysql-cte-join-report-code',
            title: 'Relatório Semanal com CTE (`WITH`), LEFT JOIN e Window Function (MySQL 8)',
            language: 'sql',
            description: 'Consulta analítica limpa para dashboard de progresso por trilha.',
            code: `WITH weekly_exp AS (
    SELECT
        user_id,
        track_slug,
        SUM(exp_awarded) AS total_week_exp,
        COUNT(*) AS completed_count
    FROM study_completions
    WHERE completed_at >= CURRENT_TIMESTAMP - INTERVAL 7 DAY
    GROUP BY user_id, track_slug
)
SELECT
    t.slug,
    t.title,
    COALESCE(w.total_week_exp, 0) AS week_exp,
    COALESCE(w.completed_count, 0) AS activities_done
FROM tracks t
LEFT JOIN weekly_exp w
    ON w.track_slug = t.slug AND w.user_id = ?
ORDER BY week_exp DESC, t.id ASC;`,
            securityTip: 'Observe o `?` parametrizado para `user_id` dentro da condição `ON` — mantém o `LEFT JOIN` intacto e zero SQL Injection.',
          },
        ],
        proTips: [
          'Window Functions (`ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)`) resolvem rankings e paginações complexas sem auto-joins caros.',
        ],
        officialDocs: [
          {
            title: 'MySQL 8.4 Common Table Expressions (WITH) & Window Functions',
            url: 'https://dev.mysql.com/doc/refman/8.4/en/with.html',
            provider: 'MySQL Docs',
          },
        ],
        challenge: {
          id: 'challenge:db-02',
          prompt: 'Qual a diferença entre filtrar com `WHERE` e filtrar com `HAVING` em uma consulta com `GROUP BY`?',
          codeContext: 'SELECT track_slug, SUM(exp) FROM logs WHERE active = 1 GROUP BY track_slug HAVING SUM(exp) >= 500;',
          options: [
            {
              id: 'a',
              text: '`WHERE` descarta linhas individuais antes do agrupamento (podendo usar índices); `HAVING` filtra os grupos já agregados.',
              explanation: 'Correto! Sempre coloque tudo que não depende de agregação no `WHERE` para reduzir o volume processado.',
            },
            {
              id: 'b',
              text: 'Não há diferença; são sinônimos no MySQL.',
              explanation: 'Incorreto: `WHERE` não aceita `SUM()`/`COUNT()`.',
            },
            {
              id: 'c',
              text: '`HAVING` roda antes do `FROM`.',
              explanation: 'Incorreto.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
      {
        id: 'db-03-tipos-mysql-uuidv7',
        trackId: 'databases-mysql',
        moduleId: 'db-mod-1',
        order: 3,
        title: 'Tipos de Dados no MySQL 8: DECIMAL, TIMESTAMP UTC e UUID v7 em BINARY(16)',
        category: 'Fundamentos',
        estimatedMinutes: 20,
        expReward: 120,
        summary:
          'Escolha tipos compactos que cabem melhor no Buffer Pool do InnoDB: por que `UUID v4` em `CHAR(36)` fragmenta o disco e como usar `BIGINT UNSIGNED` ou `UUID v7` em `BINARY(16)`.',
        deepDiveSections: [
          {
            heading: 'Tipos Compactos = Mais Dados em Memória RAM (Buffer Pool)',
            content:
              'Quanto menor cada linha, mais linhas cabem em uma página de 16 KB do InnoDB e maior a taxa de acerto de cache! Prefira `TINYINT`/`SMALLINT` para pequenos enums numéricos, `DECIMAL(12,2)` (ou inteiros em centavos `BIGINT`) para dinheiro, `DATETIME`/`TIMESTAMP` sempre em **UTC** (nunca horário local do servidor!), e se precisar de UUID público, use **`UUID v7` ordenável por tempo em `BINARY(16)`** (16 bytes vs 36 bytes de texto, sem Page Splits aleatórios!).',
            keyTakeaways: [
              'Armazene todas as datas em UTC no banco e converta para o fuso do usuário apenas na camada de apresentação.',
              'Evite `UUID v4` aleatório como Primary Key de tabelas InnoDB com milhões de inserções.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'mysql-uuid-bin16-code',
            title: 'Armazenamento Compacto de UUID Ordenável em BINARY(16) no MySQL 8',
            language: 'sql',
            description: 'Reduz em >55% o tamanho da chave primária e de todos os índices secundários do InnoDB.',
            code: `CREATE TABLE ledger_entries (
    id BINARY(16) NOT NULL,
    amount_cents BIGINT NOT NULL,
    currency CHAR(3) NOT NULL DEFAULT 'BRL',
    occurred_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    CONSTRAINT chk_currency_upper CHECK (currency REGEXP '^[A-Z]{3}$')
) ENGINE=InnoDB;

-- Inserção com conversão binária ordenada por tempo (swap_flag = 1)
INSERT INTO ledger_entries (id, amount_cents, currency)
VALUES (UUID_TO_BIN(UUID(), 1), 19900, 'BRL');

-- Leitura legível quando necessário
SELECT BIN_TO_UUID(id, 1) AS entry_uuid, amount_cents, occurred_utc
FROM ledger_entries;`,
            securityTip: 'Check Constraints nativas do MySQL 8 (`CHECK (amount_cents >= 0)`) adicionam uma última linha de defesa de integridade mesmo se houver bug em algum script.',
          },
        ],
        proTips: [
          'No InnoDB, **todo índice secundário inclui uma cópia da Primary Key**! Manter a PK pequena (`BIGINT` de 8 bytes ou `BINARY(16)`) economiza gigabytes em índices secundários.',
        ],
        officialDocs: [
          {
            title: 'MySQL 8.4 UUID_TO_BIN() & Data Type Storage Requirements',
            url: 'https://dev.mysql.com/doc/refman/8.4/en/miscellaneous-functions.html#function_uuid-to-bin',
            provider: 'MySQL Docs',
          },
        ],
        challenge: {
          id: 'challenge:db-03',
          prompt: 'Por que usar `UUID v4` aleatório como `CHAR(36) PRIMARY KEY` degrada o desempenho de inserção em tabelas grandes no MySQL InnoDB?',
          codeContext: 'id CHAR(36) PRIMARY KEY -- UUID v4 totalmente aleatório',
          options: [
            {
              id: 'a',
              text: 'Porque o InnoDB ordena a tabela fisicamente pela PK (Clustered Index); chaves aleatórias forçam Page Splits constantes e inflacionam todos os índices secundários.',
              explanation: 'Correto! Prefira `BIGINT AUTO_INCREMENT` interno (ou `UUID v7` sequencial em `BINARY(16)`).',
            },
            {
              id: 'b',
              text: 'Porque o MySQL não suporta chaves primárias do tipo CHAR.',
              explanation: 'Incorreto: suporta, mas com custo alto de fragmentação.',
            },
            {
              id: 'c',
              text: 'Porque UUIDs não podem ser indexados em B+Tree.',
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
    id: 'db-mod-2',
    order: 2,
    level: 'Intermediário',
    title: 'Módulo 2: Índices B+Tree, EXPLAIN ANALYZE, ACID & Segurança SQL',
    description:
      'Índices compostos e Regra do Prefixo à Esquerda, diagnóstico real com `EXPLAIN ANALYZE`, transações ACID/MVCC, locking financeiro e erradicação de SQL Injection.',
    lessons: [
      {
        id: 'mysql-innodb-indexes-explain',
        trackId: 'databases-mysql',
        moduleId: 'db-mod-2',
        order: 4,
        title: 'Motor InnoDB: Índices Compostos B+Tree, Prefixo à Esquerda e Covering Index',
        category: 'Implementação & Frameworks',
        estimatedMinutes: 30,
        expReward: 120,
        summary:
          'Entenda a anatomia das árvores B+Tree no MySQL 8, a Regra do Prefixo à Esquerda (Igualdade antes de Range) e como Covering Indexes respondem queries direto da árvore.',
        deepDiveSections: [
          {
            heading: 'Índices Compostos e Covering Indexes na Prática',
            content:
              'Um índice composto `INDEX idx_user_status_created (user_id, status, created_at)` ordena primeiro por `user_id`, depois por `status` e por último por `created_at`. Pela **Regra do Prefixo à Esquerda**, ele acelera `(user_id)`, `(user_id, status)` e `(user_id, status, created_at)`, mas **NÃO** ajuda se o `WHERE` filtrar apenas por `status`! Coloque sempre colunas de **igualdade (`=`)** à esquerda e colunas de **intervalo (`>=`, `BETWEEN`)** à direita.',
            keyTakeaways: [
              'Quando todas as colunas do `SELECT` já estão presentes no índice (**Covering Index**), o MySQL responde sem tocar nas páginas de dados (`Using index`).',
              'Não crie 15 índices redundantes na mesma tabela — cada índice acelera `SELECT` mas deixa `INSERT`/`UPDATE` mais lentos.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'mysql-schema-btree-code',
            title: 'Schema MySQL 8 com Covering Index para Dashboard Semanal',
            language: 'sql',
            description: 'Índice composto projetado exatamente para o padrão de acesso da tela principal.',
            code: `CREATE TABLE study_completions (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    track_slug VARCHAR(40) NOT NULL,
    activity_code VARCHAR(64) NOT NULL,
    exp_awarded SMALLINT UNSIGNED NOT NULL,
    completed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    -- Impede EXP duplicado mesmo sob race condition concorrente!
    UNIQUE KEY uk_user_activity (user_id, activity_code),
    -- Covering index: igualdade (user_id) -> range (completed_at) -> payload (exp_awarded)
    KEY idx_dashboard_weekly (user_id, completed_at, exp_awarded)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,
            securityTip: 'A constraint `UNIQUE KEY uk_user_activity (user_id, activity_code)` garante integridade de negócio no nível do motor de banco mesmo com múltiplas réplicas do backend.',
          },
        ],
        proTips: [
          'Evite `SELECT *` em tabelas largas para aproveitar Covering Indexes e reduzir tráfego de rede.',
        ],
        officialDocs: [
          {
            title: 'MySQL 8.4 Multiple-Column Indexes',
            url: 'https://dev.mysql.com/doc/refman/8.4/en/multiple-column-indexes.html',
            provider: 'MySQL Docs',
          },
        ],
        challenge: {
          id: 'challenge:db-1',
          prompt: 'Dada uma tabela MySQL com 20 milhões de linhas e `INDEX idx_orders (customer_id, status, created_at)`, qual consulta aproveita esse índice com máxima eficiência?',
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
              explanation: 'Correto! Respeita o prefixo à esquerda (igualdades seguidas de range SARGable).',
            },
            {
              id: 'c',
              text: 'SELECT * FROM orders WHERE customer_id = 910 AND MONTH(created_at) = 12;',
              explanation: 'Subótimo: aplicar `MONTH()` na coluna cega a parte de range do índice.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
      {
        id: 'db-05-explain-analyze-sargable',
        trackId: 'databases-mysql',
        moduleId: 'db-mod-2',
        order: 5,
        title: 'Diagnóstico de Queries Lentas com EXPLAIN ANALYZE e Reescrita SARGable',
        category: 'Implementação & Frameworks',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Leia planos de execução do MySQL (`ALL`, `index`, `range`, `ref`, `const`), elimine `Using filesort` e reescreva predicados não-SARGable para cortar latências de 3 segundos para 2ms.',
        deepDiveSections: [
          {
            heading: 'O Que Torna Uma Query SARGable (Search ARGument ABLE)',
            content:
              'Uma query é **SARGable** quando o otimizador consegue navegar diretamente na B+Tree do índice. Funções sobre colunas (`WHERE LOWER(email) = ?`, `WHERE YEAR(created_at) = 2026`) ou `LIKE "%termo%"` com curinga inicial obrigam o MySQL a fazer **Full Table Scan (`type: ALL`)**, lendo milhões de linhas no disco! Reescreva datas como intervalos explícitos (`created_at >= "2026-01-01" AND created_at < "2027-01-01"`) e armazene e-mails/hashes já normalizados em minúsculo.',
            keyTakeaways: [
              'Rode `EXPLAIN ANALYZE` em staging com volume realista de dados — em tabelas com 10 linhas qualquer query parece rápida!',
              'Troque paginação `OFFSET 100000 LIMIT 20` por **Keyset Pagination** (`WHERE id > :lastSeenId ORDER BY id ASC LIMIT 20`).',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'mysql-sargable-explain-code',
            title: 'Antes vs Depois: Reescrita SARGable + Keyset Pagination no MySQL 8',
            language: 'sql',
            description: 'Elimina Full Table Scan e paginação lenta de alto OFFSET.',
            code: `-- RUIM (Não-SARGable): aplica função na coluna e ignora índice em created_at
-- SELECT id, amount FROM payments WHERE YEAR(created_at) = 2026;

-- BOM (SARGable): navega direto no intervalo da B+Tree em < 2ms!
EXPLAIN ANALYZE
SELECT id, amount_cents, created_at
FROM payments
WHERE user_id = 42
  AND created_at >= '2026-01-01 00:00:00'
  AND created_at <  '2027-01-01 00:00:00'
  AND id > 150000
ORDER BY id ASC
LIMIT 20;`,
            securityTip: 'Sempre imponha um teto rígido para `LIMIT` no backend (ex: `Math.min(limit, 100)`) para impedir que um cliente peça `LIMIT 99999999` e trave o banco.',
          },
        ],
        proTips: [
          'Ative o `slow_query_log` no MySQL (`long_query_time = 0.5`) em produção para descobrir automaticamente quais queries merecem tuning.',
        ],
        officialDocs: [
          {
            title: 'MySQL 8.4 Obtaining Execution Plan Information (EXPLAIN ANALYZE)',
            url: 'https://dev.mysql.com/doc/refman/8.4/en/explain.html',
            provider: 'MySQL Docs',
          },
        ],
        challenge: {
          id: 'challenge:db-05',
          prompt: 'Por que paginação com `LIMIT 20 OFFSET 500000` fica extremamente lenta em tabelas grandes no MySQL?',
          codeContext: 'SELECT id, title FROM lessons ORDER BY id ASC LIMIT 20 OFFSET 500000;',
          options: [
            {
              id: 'a',
              text: 'O banco precisa ler e descartar todas as 500.000 linhas anteriores antes de devolver as 20 solicitadas; Keyset Pagination (`WHERE id > :lastId LIMIT 20`) salta direto pela B+Tree.',
              explanation: 'Correto! Keyset Pagination mantém tempo constante O(log n) até na página 50.000.',
            },
            {
              id: 'b',
              text: 'Porque `OFFSET` desativa transações ACID.',
              explanation: 'Incorreto.',
            },
            {
              id: 'c',
              text: 'Porque o MySQL só permite no máximo 100 páginas.',
              explanation: 'Incorreto.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
      {
        id: 'mysql-acid-transactions-sqli',
        trackId: 'databases-mysql',
        moduleId: 'db-mod-2',
        order: 6,
        title: 'Transações ACID, MVCC, Locking Financeiro e Blindagem contra SQL Injection',
        category: 'Segurança & Produção',
        estimatedMinutes: 30,
        expReward: 120,
        summary:
          'Atomicidade, níveis de isolamento no MySQL (`REPEATABLE READ` vs `READ COMMITTED`), `UPDATE` atômico contra saldo negativo concorrente e Prepared Statements.',
        deepDiveSections: [
          {
            heading: 'ACID, MVCC e Erradicação de SQL Injection',
            content:
              'Para evitar saldo negativo concorrente (**Race Condition / Lost Update**), faça o débito atomicamente no MySQL (`UPDATE user_progress SET available_exp = available_exp - ? WHERE user_id = ? AND available_exp >= ?`) checando `affectedRows == 1`, dentro de uma transação curta sem chamadas HTTP no meio. Contra **SQL Injection**, use exclusivamente Prepared Statements (`?`) e valide nomes dinâmicos de colunas (`ORDER BY`) contra uma **Allowlist** fixa no servidor.',
            keyTakeaways: [
              'A aplicação web nunca deve conectar ao MySQL como `root` — crie um usuário dedicado com menor privilégio (`SELECT, INSERT, UPDATE, DELETE`).',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'mysql-atomic-transaction-code',
            title: 'Compra Atômica Segura contra Race Condition no MySQL 8',
            language: 'sql',
            description: 'Transação curta que impede saldo negativo mesmo sob centenas de cliques simultâneos.',
            code: `START TRANSACTION;

UPDATE user_progress
SET available_exp = available_exp - 300,
    updated_at = CURRENT_TIMESTAMP
WHERE user_id = ?
  AND available_exp >= 300;

-- No backend: se rowsAffected == 0, executa ROLLBACK imediato (saldo insuficiente)!
INSERT INTO user_unlocked_items (user_id, item_code, cost_paid)
VALUES (?, ?, 300);

COMMIT;`,
            securityTip: 'Este `UPDATE` condicional elimina janelas TOCTOU (Time-of-Check to Time-of-Use) sem travar a tabela inteira!',
          },
        ],
        proTips: [
          'Ordene locks de múltiplas contas sempre pelo menor `id` primeiro para eliminar Deadlocks em transferências simultâneas.',
        ],
        officialDocs: [
          {
            title: 'MySQL 8.4 InnoDB Transaction Model & OWASP SQLi Prevention',
            url: 'https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-model.html',
            provider: 'MySQL Docs',
          },
        ],
        challenge: {
          id: 'challenge:db-2',
          prompt: 'Precisamos ordenar uma listagem por `created_at` ou `exp_awarded`, mas Prepared Statements não aceitam `?` como nome de coluna no `ORDER BY`. Qual a solução segura?',
          codeContext: 'GET /api/activities?sort=created_at',
          options: [
            {
              id: 'a',
              text: 'Concatenar `req.query.sort` direto na string SQL após remover espaços.',
              explanation: 'Vulnerável a SQL Injection sem espaços.',
            },
            {
              id: 'b',
              text: 'Mapear o parâmetro contra uma Allowlist estrita (Map/enum fixo no servidor) e rejeitar outros valores com HTTP 400.',
              explanation: 'Correto! Apenas literais constantes do servidor entram no SQL.',
            },
            {
              id: 'c',
              text: 'Conectar como root com múltiplos statements habilitados.',
              explanation: 'Extremamente inseguro.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
    ],
  },

  // =========================================================================
  // MÓDULO 3 — AVANÇADO
  // =========================================================================
  {
    id: 'db-mod-3',
    order: 3,
    level: 'Avançado',
    title: 'Módulo 3: Escalabilidade, PostgreSQL, Firestore & Redis (Poliglota)',
    description:
      'Connection Pooling, Read Replicas, Backup/Restore, PostgreSQL (`JSONB`, `pgvector`, RLS), Cloud Firestore (NoSQL + Security Rules) e Redis (Cache-Aside & Anti-Stampede).',
    lessons: [
      {
        id: 'db-07-pool-replicas-backup',
        trackId: 'databases-mysql',
        moduleId: 'db-mod-3',
        order: 7,
        title: 'Escalabilidade MySQL: Connection Pooling, Read Replicas e Backup Testado',
        category: 'Segurança & Produção',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Dimensione pools de conexões sem saturar o servidor de banco, escale leituras com Read Replicas (lidando com Replication Lag) e crie estratégia de backup 3-2-1 com restore testado.',
        deepDiveSections: [
          {
            heading: 'Menos Conexões no Pool = Mais Throughput Real',
            content:
              'Um erro comum de arquitetos iniciantes é configurar `maximumPoolSize = 200` achando que o banco ficará mais rápido. Na prática, 200 conexões simultâneas em um banco com 4 núcleos causam troca constante de contexto na CPU e contenção de disco! A fórmula clássica do HikariCP é `conexões ≈ (núcleos_CPU * 2) + discos_efetivos` (em geral **10 a 20 conexões** por instância). Para escalar leituras analíticas, direcione consultas `SELECT` para **Read Replicas** assíncronas — lembrando que após uma escrita crítica (como atualizar perfil), leia do **Primary** para evitar *Replication Lag* (*Read-Your-Own-Writes*).',
            keyTakeaways: [
              'Backup nunca testado com `restore` em ambiente isolado **não é backup**!',
              'Use `mysqldump --single-transaction --routines --triggers` para dumps consistentes sem travar tabelas InnoDB.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'mysql-backup-hikari-code',
            title: 'Backup Consistente InnoDB + Dimensionamento HikariCP de Produção',
            language: 'bash',
            description: 'Comandos e parâmetros essenciais para continuidade de negócio e alta disponibilidade.',
            code: `# Dump lógico consistente sem lock global de escrita (InnoDB MVCC snapshot)
mysqldump --single-transaction --quick --hex-blob \\
  --routines --triggers -u backup_ro -p orgplace_prod | gzip > backup_$(date +%F).sql.gz

# Configuração enxuta de Connection Pool (application.yml / Render)
# spring.datasource.hikari.maximum-pool-size=10
# spring.datasource.hikari.minimum-idle=2
# spring.datasource.hikari.connection-timeout=5000
# spring.datasource.hikari.max-lifetime=1800000`,
            securityTip: 'Criptografe os arquivos `.sql.gz` de backup em repouso (AES-256 / KMS) e jamais armazene backups de produção em buckets públicos.',
          },
        ],
        proTips: [
          'Configure **PITR (Point-in-Time Recovery)** via binary logs (`binlog`) no MySQL para conseguir restaurar o banco até 1 segundo antes de um `DELETE` acidental.',
        ],
        officialDocs: [
          {
            title: 'HikariCP Official Wiki — About Pool Sizing',
            url: 'https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing',
            provider: 'HikariCP Docs',
          },
        ],
        challenge: {
          id: 'challenge:db-07',
          prompt: 'Um usuário altera seu nome no perfil (gravado no banco Primary) e imediatamente recarrega a página, mas vê o nome antigo por 2 segundos porque a leitura foi para uma Read Replica. Como resolver?',
          codeContext: '// Problema clássico de Replication Lag em Read Replicas',
          options: [
            {
              id: 'a',
              text: 'Aplicar consistência Read-Your-Own-Writes: após mutações do usuário, rotear leituras daquele usuário para o Primary por uma curta janela (ou retornar o objeto atualizado na própria resposta).',
              explanation: 'Correto! Resolve o lag percebido sem perder o ganho de escala das réplicas nas leituras gerais.',
            },
            {
              id: 'b',
              text: 'Aumentar o pool de conexões para 1.000.',
              explanation: 'Incorreto: só piora a saturação do banco.',
            },
            {
              id: 'c',
              text: 'Desabilitar índices na réplica.',
              explanation: 'Incorreto.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
      {
        id: 'db-08-postgresql-jsonb-rls',
        trackId: 'databases-mysql',
        moduleId: 'db-mod-3',
        order: 8,
        title: 'Além do MySQL: PostgreSQL Avançado (`JSONB`, Índices GIN e Row-Level Security)',
        category: 'Implementação & Frameworks',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Compare MySQL e PostgreSQL com profundidade: quando escolher PostgreSQL para `JSONB` indexado com GIN, busca vetorial (`pgvector`) e isolamento multi-tenant nativo via **Row-Level Security (RLS)**.',
        deepDiveSections: [
          {
            heading: 'PostgreSQL JSONB + Row-Level Security (RLS) Multi-Tenant',
            content:
              'Enquanto o MySQL 8 é excelente em OLTP clássico, o **PostgreSQL** se destaca quando o sistema combina dados relacionais estritos com atributos semi-estruturados (`JSONB` binário indexado por **GIN**) ou precisa de **Row-Level Security (RLS)** no próprio motor do banco — garantindo que, mesmo se um desenvolvedor esquecer um `WHERE tenant_id = ?` no código da API, o PostgreSQL bloqueia automaticamente qualquer vazamento entre empresas clientes!',
            keyTakeaways: [
              'Use `JSONB` (binário indexável) e nunca `JSON` texto puro no PostgreSQL.',
              'RLS cria defesa em profundidade diretamente na camada de dados para SaaS B2B.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'postgres-rls-jsonb-code',
            title: 'PostgreSQL: Índice GIN em JSONB + Isolamento Multi-Tenant com RLS',
            language: 'sql',
            description: 'Demonstra busca ultrarrápida em metadados JSONB e política de segurança por linha.',
            code: `CREATE TABLE workspace_notes (
    id BIGSERIAL PRIMARY KEY,
    tenant_id UUID NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índice GIN acelera buscas por chaves/tags dentro do JSONB
CREATE INDEX idx_notes_metadata_gin ON workspace_notes USING GIN (metadata jsonb_path_ops);

-- Row-Level Security: impede vazamento entre tenants mesmo sem WHERE na query!
ALTER TABLE workspace_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON workspace_notes
    USING (tenant_id = current_setting('app.current_tenant_id')::uuid);`,
            securityTip: 'Sempre use `ALTER TABLE ... FORCE ROW LEVEL SECURITY` se a aplicação se conectar com o usuário dono da tabela, e nunca use superuser na aplicação.',
          },
        ],
        proTips: [
          'Com `pgvector` no PostgreSQL você armazena embeddings de IA na mesma transação ACID dos seus dados relacionais.',
        ],
        officialDocs: [
          {
            title: 'PostgreSQL Official Docs — JSONB & Row Security Policies',
            url: 'https://www.postgresql.org/docs/current/ddl-rowsecurity.html',
            provider: 'PostgreSQL Docs',
          },
        ],
        challenge: {
          id: 'challenge:db-08',
          prompt: 'Qual a principal proteção oferecida pelo **Row-Level Security (RLS)** no PostgreSQL em uma aplicação SaaS multi-tenant?',
          codeContext: 'CREATE POLICY tenant_isolation ON notes USING (tenant_id = current_setting(...)::uuid);',
          options: [
            {
              id: 'a',
              text: 'Impõe o filtro de isolamento por tenant diretamente no motor do banco, impedindo vazamento entre clientes mesmo se faltar `WHERE tenant_id = ?` numa query.',
              explanation: 'Correto! Defesa em profundidade na camada de persistência.',
            },
            {
              id: 'b',
              text: 'Substitui a necessidade de HTTPS no frontend.',
              explanation: 'Incorreto.',
            },
            {
              id: 'c',
              text: 'Transforma o PostgreSQL em cache em memória.',
              explanation: 'Incorreto.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
      {
        id: 'databases-polyglot-postgres-firestore-redis',
        trackId: 'databases-mysql',
        moduleId: 'db-mod-3',
        order: 9,
        title: 'NoSQL & Cache em Memória: Firebase Cloud Firestore e Redis (Cache-Aside)',
        category: 'Implementação & Frameworks',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Modele documentos NoSQL no **Firebase Cloud Firestore** com `firestore.rules` seguras (separação PII vs Público) e acelere bancos relacionais com **Redis Cache-Aside** e TTL Jitter.',
        deepDiveSections: [
          {
            heading: 'Firestore NoSQL + Redis Cache-Aside Sem Cache Stampede',
            content:
              'No **Cloud Firestore** (usado neste próprio projeto!), regras de segurança se aplicam ao **documento inteiro**: por isso separamos `users/{uid}` (dono apenas) de `publicProfiles/{uid}` (sem PII). Já o **Redis** atua como cache de sub-milissegundo na frente do MySQL/Postgres usando **Cache-Aside** (`GET` -> miss -> busca SQL -> `SET EX` com **TTL Jitter aleatório** para evitar Cache Stampede quando mil chaves expiram no mesmo segundo).',
            keyTakeaways: [
              'Ao alterar dados no MySQL, invalide (`DEL`) a chave no Redis após o commit.',
              'No Firestore, valide tipo e `.size()` em todas as strings/listas tanto em `create` quanto em `update` para evitar ataques de 1 MB.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'polyglot-comparison-code',
            title: 'Redis Cache-Aside com TTL Jitter Anti-Stampede em Frente ao MySQL',
            language: 'typescript',
            description: 'Reduz em até 90% a carga de leitura repetitiva no banco relacional.',
            code: `export async function getTrackCatalogCached(redis: RedisClient, db: SqlPool) {
  const cacheKey = 'catalog:tracks:v2';
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);

  const [rows] = await db.execute(
    'SELECT id, slug, title FROM tracks WHERE active = 1 ORDER BY display_order ASC'
  );

  // Jitter aleatório de 0..180s evita Cache Stampede no banco relacional
  const ttlWithJitter = 1800 + Math.floor(Math.random() * 180);
  await redis.set(cacheKey, JSON.stringify(rows), { EX: ttlWithJitter });
  return rows;
}`,
            securityTip: 'Nunca armazene tokens de sessão ou PII sem criptografia em Redis sem autenticação ACL e TLS ativados.',
          },
        ],
        proTips: [
          'Use o algoritmo **No Mixed Content** no Firestore: se um documento tem qualquer campo sensível (e-mail, telefone), apenas o próprio dono (`request.auth.uid == userId`) pode lê-lo.',
        ],
        officialDocs: [
          {
            title: 'Cloud Firestore Data Model & Security Rules',
            url: 'https://firebase.google.com/docs/firestore/data-model',
            provider: 'Firebase Docs',
          },
        ],
        challenge: {
          id: 'challenge:db-3',
          prompt: 'No Cloud Firestore, por que você NUNCA deve guardar `email`, `telefone` e `nomePublico` no mesmo documento se quiser que outros alunos vejam o `nomePublico`?',
          codeContext: '// match /users/{userId} { allow read: if request.auth != null; }',
          options: [
            {
              id: 'a',
              text: 'Porque as regras do Firestore valem para o documento inteiro; liberar leitura vazaria o email e telefone para qualquer usuário logado.',
              explanation: 'Exato! Separe `users/{uid}` (privado) de `publicProfiles/{uid}` (apenas dados públicos).',
            },
            {
              id: 'b',
              text: 'Porque o Firestore aceita apenas 2 campos por documento.',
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
];

export const databasesTrack: Track = {
  id: 'databases-mysql',
  shortName: 'MySQL & Dados',
  title: 'Bancos de Dados: MySQL Relacional & Poliglota',
  subtitle:
    'Do zero da Modelagem Relacional e SQL no MySQL 8 (1NF–3NF, JOINs, CTEs) até Índices B+Tree, EXPLAIN, ACID/MVCC, Pool/Replicas, PostgreSQL, Firestore e Redis.',
  accentColor: '#39c5cf',
  badgeLabel: '3 Módulos • 9 Aulas',
  iconKey: 'database',
  marketFocus: 'Modelagem relacional sólida, tuning de queries lentas, consistência financeira e persistência poliglota.',
  coreTechnologies: ['MySQL 8.4 InnoDB', 'SQL & CTEs', 'B+Tree & EXPLAIN', 'ACID & MVCC', 'PostgreSQL RLS', 'Firestore & Redis'],
  modules,
  lessons: modules.flatMap((m) => m.lessons),
};
