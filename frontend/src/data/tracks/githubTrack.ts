import type { Track, TrackModule } from '../../types/domain.ts';

const modules: TrackModule[] = [
  // =========================================================================
  // MÓDULO 1 — INICIANTE
  // =========================================================================
  {
    id: 'git-mod-1',
    order: 1,
    level: 'Iniciante',
    title: 'Módulo 1: Fundamentos do Git do Zero ao Resgate de Histórico',
    description:
      'Working Tree, Staging Area, Commits Atômicos, `.gitignore`, Branches, resolução limpa de conflitos, `rebase` seguro, `bisect` e `reflog`.',
    lessons: [
      {
        id: 'git-01-primeiros-passos-gitignore',
        trackId: 'github-workflow',
        moduleId: 'git-mod-1',
        order: 1,
        title: 'Primeiros Passos no Git: Working Tree, Staging Area, Commits Atômicos e .gitignore',
        category: 'Fundamentos',
        estimatedMinutes: 20,
        expReward: 120,
        summary:
          'Entenda as 3 áreas do Git (Working Tree, Index/Staging e Repository), como montar commits atômicos que compilam e nunca versionar `.env` ou `node_modules/`.',
        deepDiveSections: [
          {
            heading: 'As 3 Áreas do Git e Disciplina de Commits Atômicos',
            content:
              'Todo arquivo no Git passa por três estados: **Working Tree** (edição local), **Staging Area (`git add`)** (o rascunho exato do próximo snapshot) e **Repositório Local (`git commit`)**. Usar `git add -p` (patch interativo) permite separar duas mudanças feitas ao mesmo tempo em **dois commits atômicos limpos**, facilitando muito o `git revert` caso apenas uma delas cause bug em produção. Antes do primeiro commit de qualquer projeto, crie o **`.gitignore`** bloqueando `.env`, chaves privadas (`*.pem`, `*.key`), `node_modules/` e `target/`.',
            keyTakeaways: [
              'Revise sempre `git status` e `git diff --staged` antes de rodar `git commit`.',
              'Um bom commit altera **uma única responsabilidade lógica** e passa nos testes.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'git-init-atomic-code',
            title: 'Setup Inicial Seguro, .gitignore e Staging Seletivo (`git add -p`)',
            language: 'bash',
            description: 'Rotina profissional para iniciar qualquer repositório sem vazar segredos.',
            code: `# 1. Inicializar repositório já na branch moderna main
git init -b main

# 2. Garantir .gitignore antes de qualquer git add
cat << 'EOF' >> .gitignore
.env
.env.*.local
*.pem
*.key
node_modules/
backend/target/
EOF

# 3. Revisar exatamente o que vai para o commit (staging seletivo)
git add -p
git diff --staged --stat
git commit -m "chore: initialize repository with hardened .gitignore"`,
            securityTip: 'Nunca use `git add .` no piloto automático sem checar `git status` — é a principal causa de vazamento acidental de arquivos `.env` e credenciais Firebase/AWS.',
          },
        ],
        proTips: [
          'Configure `git config --global core.autocrlf input` (Linux/Mac) ou `.gitattributes` no repositório para evitar diffs falsos de CRLF/LF entre Windows e Linux.',
        ],
        officialDocs: [
          {
            title: 'Pro Git Book — Recording Changes to the Repository',
            url: 'https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository',
            provider: 'Git Official Docs',
          },
        ],
        challenge: {
          id: 'challenge:git-01',
          prompt: 'Qual a vantagem prática de fazer **commits atômicos** (uma mudança lógica testada por commit) em vez de um único commit `"ajustes da semana"` com 60 arquivos?',
          codeContext: 'git commit -m "feat(auth): validate 2FA tokenVersion on verify"',
          options: [
            {
              id: 'a',
              text: 'Permite reverter uma funcionalidade quebrada com `git revert <sha>` cirúrgico, acelera Code Reviews e torna o `git bisect` preciso.',
              explanation: 'Correto! Histórico limpo é ferramenta de diagnóstico em produção.',
            },
            {
              id: 'b',
              text: 'Impede que outros desenvolvedores criem branches.',
              explanation: 'Incorreto.',
            },
            {
              id: 'c',
              text: 'Compacta imagens PNG automaticamente.',
              explanation: 'Incorreto.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
      {
        id: 'git-02-branches-merge-conflitos',
        trackId: 'github-workflow',
        moduleId: 'git-mod-1',
        order: 2,
        title: 'Branches, `git switch`, `git merge`, Resolução de Conflitos e `git stash`',
        category: 'Fundamentos',
        estimatedMinutes: 20,
        expReward: 120,
        summary:
          'Trabalhe em paralelo com segurança usando branches leves, entenda marcadores de conflito (`<<<<<<<`, `=======`, `>>>>>>>`) e salve trabalho temporário com `git stash`.',
        deepDiveSections: [
          {
            heading: 'Desmistificando Conflitos de Merge',
            content:
              'Uma branch no Git é apenas um ponteiro de 41 bytes para um commit! Conflitos acontecem unicamente quando duas branches alteram **as mesmas linhas do mesmo arquivo** (ou uma apaga o arquivo que a outra editou). Não há mistério: o Git pausa o merge, marca o trecho com `<<<<<<< HEAD` (sua branch) vs `>>>>>>> origin/main` (a outra branch), você decide o código final correto, roda os testes e finaliza com `git add` + `git commit`. Se precisar trocar de branch no meio de uma tarefa inacabada, use `git stash push -u -m "wip: filtro jwt"`.',
            keyTakeaways: [
              'Prefira `git switch -c feat/minha-feature` (mais claro que o antigo `git checkout` sobrecarregado).',
              'Nunca resolva conflitos "no olho" sem rodar a suíte de testes logo em seguida!',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'git-branch-stash-code',
            title: 'Fluxo Limpo de Branch, Stash Nomeado e Resolução Segura de Conflito',
            language: 'bash',
            description: 'Comandos diários para alternar entre tarefas urgentes (hotfix) e features sem perder trabalho.',
            code: `# Guardar alterações locais (incluindo arquivos novos untracked com -u)
git stash push -u -m "wip: refactor mysql pool"

# Atender bug urgente em branch limpa a partir da main
git switch main && git pull --ff-only
git switch -c fix/cors-preflight
# ... aplica correção, roda testes e faz commit ...

# Retornar para a feature anterior e restaurar o stash
git switch feat/mysql-dashboard
git stash pop`,
            securityTip: 'Sempre use `git pull --ff-only` na branch `main` para evitar commits de merge acidentais caso existam commits locais não sincronizados.',
          },
        ],
        proTips: [
          'Ative `git config --global merge.conflictStyle zdiff3` para ver também a versão **base original** no meio dos conflitos — facilita muito entender o que cada lado mudou!',
        ],
        officialDocs: [
          {
            title: 'Pro Git Book — Basic Branching and Merging',
            url: 'https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging',
            provider: 'Git Official Docs',
          },
        ],
        challenge: {
          id: 'challenge:git-02',
          prompt: 'Você está no meio de uma refatoração que ainda não compila, e precisa trocar urgentemente para a branch `main` para corrigir um bug em produção. Qual comando salva seu trabalho atual sem criar um commit quebrado?',
          codeContext: '# Alterações inacabadas no working tree',
          options: [
            {
              id: 'a',
              text: '`git stash push -u -m "wip: refatoracao"` e depois `git switch main`.',
              explanation: 'Correto! Salva o rascunho em segurança na pilha local do Git para retomar com `git stash pop`.',
            },
            {
              id: 'b',
              text: '`git reset --hard HEAD` (apaga todas as alterações locais!).',
              explanation: 'Perigoso: destrói permanentemente alterações não comitadas.',
            },
            {
              id: 'c',
              text: 'Apagar a pasta `.git`.',
              explanation: 'Destrói o repositório inteiro.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
      {
        id: 'git-internals-branching',
        trackId: 'github-workflow',
        moduleId: 'git-mod-1',
        order: 3,
        title: 'Grafo DAG, Rebase Seguro (`--force-with-lease`), `bisect` e `reflog`',
        category: 'Fundamentos',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Domine ferramentas de nível pleno/sênior no Git: histórico linear com `git rebase`, busca binária automática de bugs com `git bisect` e recuperação de desastres com `git reflog`.',
        deepDiveSections: [
          {
            heading: 'Rebase Seguro, Busca Binária de Regressões e Máquina do Tempo (`reflog`)',
            content:
              'Use `git rebase origin/main` na sua branch local de PR para manter histórico limpo, mas **NUNCA** reescreva histórico da branch `main` compartilhada! Ao enviar sua branch rebased, use **`git push --force-with-lease`** (que aborta se alguém tiver subido commits novos na mesma branch). Quando um bug misterioso aparece entre 200 commits, **`git bisect run ./mvnw test`** encontra o commit culpado em ~8 passos (busca binária `O(log n)`). E se algo der errado localmente, **`git reflog`** mantém todos os estados anteriores do `HEAD` por semanas!',
            keyTakeaways: [
              'Regra de Ouro: `git push --force-with-lease` sim (na sua branch de PR); `git push --force` cego na `main` jamais!',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'git-daily-pro-commands',
            title: 'Rebase Seguro + Busca Automática de Regressão com `git bisect`',
            language: 'bash',
            description: 'Comandos exatos usados por engenheiros sênior em grandes bases de código.',
            code: `# 1. Atualizar sua branch de PR sobre a main sem criar merge commits ruidosos
git fetch origin
git rebase origin/main
git push --force-with-lease -u origin feat/jwt-refresh-rotation

# 2. Encontrar automaticamente qual commit quebrou os testes entre 200 commits!
git bisect start
git bisect bad HEAD
git bisect good v1.4.0
git bisect run ./mvnw test`,
            securityTip: 'Vazou uma chave `.env` em um commit antigo? Apenas apagar o arquivo em um novo commit NÃO remove a chave do histórico `.git`! Rotacione a credencial imediatamente no provedor.',
          },
        ],
        proTips: [
          'Use `git cherry-pick <sha>` para trazer apenas 1 commit de hotfix específico para uma branch de release sem misturar features inacabadas.',
        ],
        officialDocs: [
          {
            title: 'Pro Git Book — Git Internals, Rebase & Debugging with Bisect',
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
              text: 'Fazer um novo commit apagando a linha do `.env` e continuar usando a mesma chave.',
              explanation: 'Inseguro! Bots varrem commits públicos em segundos e o segredo continua no histórico anterior.',
            },
            {
              id: 'b',
              text: 'Considerar a chave comprometida imediatamente: gerar uma nova chave no servidor (Render/Vercel) invalidando a antiga, e depois limpar o histórico Git.',
              explanation: 'Correto! Qualquer segredo exposto deve ser rotacionado imediatamente.',
            },
            {
              id: 'c',
              text: 'Renomear a branch para `temp-backup`.',
              explanation: 'Incorreto.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
    ],
  },

  // =========================================================================
  // MÓDULO 2 — INTERMEDIÁRIO
  // =========================================================================
  {
    id: 'git-mod-2',
    order: 2,
    level: 'Intermediário',
    title: 'Módulo 2: Colaboração Profissional no GitHub & Fluxos de Mercado',
    description:
      'GitHub Flow vs Trunk-Based Development vs GitFlow, Pull Requests exemplares, Conventional Commits, SemVer, Branch Protection e `CODEOWNERS`.',
    lessons: [
      {
        id: 'github-prs-codereview-market',
        trackId: 'github-workflow',
        moduleId: 'git-mod-2',
        order: 4,
        title: 'Fluxos de Mercado: GitHub Flow vs Trunk-Based Development vs GitFlow',
        category: 'Implementação & Frameworks',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Entenda qual estratégia de branches cada tipo de empresa adota, por que SaaS modernos usam Trunk-Based + Feature Flags e como evitar "Merge Hell".',
        deepDiveSections: [
          {
            heading: 'Trunk-Based & GitHub Flow no Deploy Contínuo Moderno',
            content:
              'Em SaaS modernos com deploy contínuo (Vercel + Render), o mercado migrou do GitFlow pesado para **GitHub Flow** e **Trunk-Based Development**: a branch `main` está **sempre verde e pronta para produção**; features nascem em branches curtas (1–2 dias, < 400 linhas), passam por Pull Request com CI obrigatório e features maiores entram incrementalmente atrás de **Feature Flags**. O GitFlow clássico hoje só faz sentido quando a empresa mantém múltiplas versões empacotadas simultaneamente em clientes on-premise (v1.x, v2.x).',
            keyTakeaways: [
              'PRs pequenos (< 400 linhas) recebem revisões muito mais profundas e reduzem drasticamente bugs em produção.',
              'Use `Squash and Merge` em PRs com vários commits de ajuste para manter a `main` limpa.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'github-flow-cli-code',
            title: 'Criando Pull Request Profissional pelo GitHub CLI (`gh pr create`)',
            language: 'bash',
            description: 'Automatiza abertura de PR com título Conventional Commit e evidência de testes.',
            code: `git switch -c feat/e2ee-auto-translate
# ... implementa com TDD e commita ...
git push -u origin feat/e2ee-auto-translate

gh pr create \\
  --base main \\
  --title "feat(chat): add post-decryption auto translation for E2EE rooms" \\
  --body "## Contexto
Permite tradução local de mensagens após descriptografia AES-256-GCM sem vazar texto plano ao servidor.

## Verificação
- [x] \`npm test\` (8/8 passando)
- [x] \`./mvnw test\` (13/13 passando)"`,
            securityTip: 'Sempre verifique o diff completo (`gh pr diff --name-only`) antes de solicitar revisão para garantir que nenhum arquivo temporário ou credencial escapou.',
          },
        ],
        proTips: [
          'Use Draft PRs (`gh pr create --draft`) para alinhar arquitetura cedo com o time antes de gastar dias implementando.',
        ],
        officialDocs: [
          {
            title: 'GitHub Docs — GitHub Flow',
            url: 'https://docs.github.com/en/get-started/using-github/github-flow',
            provider: 'GitHub Docs',
          },
        ],
        challenge: {
          id: 'challenge:git-2',
          prompt: 'Como integrar uma funcionalidade grande que levará 2 semanas sem manter uma branch isolada acumulando dezenas de conflitos?',
          codeContext: '// Estratégia Trunk-Based Development em times ágeis',
          options: [
            {
              id: 'a',
              text: 'Trabalhar 15 dias isolado e dar merge direto na main sexta-feira às 18h.',
              explanation: 'Receita para conflitos massivos e queda de produção.',
            },
            {
              id: 'b',
              text: 'Quebrar em PRs pequenos (<400 linhas) integrados diariamente atrás de uma Feature Flag até a entrega final.',
              explanation: 'Correto! Reduz risco, facilita Code Review profundo e mantém integração contínua real.',
            },
            {
              id: 'c',
              text: 'Criar uma branch separada por arquivo do projeto.',
              explanation: 'Inviável.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
      {
        id: 'git-05-conventional-commits-codereview',
        trackId: 'github-workflow',
        moduleId: 'git-mod-2',
        order: 5,
        title: 'Conventional Commits, Versionamento Semântico (SemVer) e Code Review',
        category: 'Implementação & Frameworks',
        estimatedMinutes: 20,
        expReward: 120,
        summary:
          'Padronize mensagens (`feat:`, `fix:`, `perf:`, `refactor:`, `BREAKING CHANGE:`), automatize releases SemVer (`MAJOR.MINOR.PATCH`) e conduza Code Reviews técnicos construtivos.',
        deepDiveSections: [
          {
            heading: 'Conventional Commits + SemVer + Etiqueta de Code Review',
            content:
              'Com **Conventional Commits**, o histórico do Git vira documentação viva e gera automaticamente versões **SemVer** (`fix:` incrementa PATCH `1.0.1`; `feat:` incrementa MINOR `1.1.0`; `feat!:` / `BREAKING CHANGE:` incrementa MAJOR `2.0.0`). Em **Code Reviews**, critique sempre o **código e o risco arquitetural**, nunca a pessoa; diferencie claramente bloqueadores de segurança/correção (`[Blocker]`) de sugestões cosméticas (`[Nit]`).',
            keyTakeaways: [
              'Inclua o *porquê* da mudança no corpo do commit/PR — o *o quê* o diff já mostra.',
              'Automatize formatação (Prettier/Spotless) no CI para não perder tempo humano discutindo ponto e vírgula em Code Review.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'git-conventional-semver-code',
            title: 'Padrão Conventional Commits + Geração de Release SemVer no GitHub',
            language: 'bash',
            description: 'Exemplos reais que comunicam impacto de compatibilidade ao time e ao CI.',
            code: `# PATCH (1.2.0 -> 1.2.1): correção de bug retrocompatível
git commit -m "fix(security): reject preAuthToken on /api/dashboard before 2FA"

# MINOR (1.2.1 -> 1.3.0): nova funcionalidade retrocompatível
git commit -m "feat(tracks): split 5 backend tracks into 3 progressive modules"

# MAJOR (1.3.0 -> 2.0.0): mudança que quebra contrato de API anterior
git commit -m "feat(auth)!: require verified Google idToken on /api/auth/google

BREAKING CHANGE: /api/auth/google now rejects requests without a valid RS256 idToken."

# Publicar release anotada no GitHub
gh release create v2.0.0 --generate-notes`,
            securityTip: 'Sinalizar claramente `BREAKING CHANGE` impede que clientes mobile antigos quebrem silenciosamente quando o backend sobe uma versão incompatível.',
          },
        ],
        proTips: [
          'Use `git log --oneline --graph --decorate -20` para inspecionar rapidamente a árvore recente de commits.',
        ],
        officialDocs: [
          {
            title: 'Conventional Commits 1.0.0 & Semantic Versioning 2.0.0',
            url: 'https://www.conventionalcommits.org/en/v1.0.0/',
            provider: 'Conventional Commits',
          },
        ],
        challenge: {
          id: 'challenge:git-05',
          prompt: 'Em uma API pública na versão `v1.4.2`, você adiciona um novo campo opcional na resposta JSON sem quebrar clientes antigos. Qual deve ser a próxima versão SemVer?',
          codeContext: 'Atual: v1.4.2 -> Nova feature retrocompatível (feat:)',
          options: [
            {
              id: 'a',
              text: '`v1.5.0` (incrementa MINOR e zera PATCH).',
              explanation: 'Correto! `MINOR` indica nova funcionalidade mantendo compatibilidade retroativa.',
            },
            {
              id: 'b',
              text: '`v2.0.0` (MAJOR).',
              explanation: 'Incorreto: MAJOR é reservado para mudanças que quebram compatibilidade.',
            },
            {
              id: 'c',
              text: '`v1.4.3` (PATCH).',
              explanation: 'Incorreto: PATCH é para correções de bugs sem novas features.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
      {
        id: 'git-06-governanca-codeowners-protection',
        trackId: 'github-workflow',
        moduleId: 'git-mod-2',
        order: 6,
        title: 'Governança no GitHub: Branch Protection, CODEOWNERS e Assinatura de Commits',
        category: 'Segurança & Produção',
        estimatedMinutes: 20,
        expReward: 120,
        summary:
          'Proteja a branch `main` contra pushes diretos acidentais, exija revisão do time de AppSec via `CODEOWNERS` e assine commits com chave SSH/GPG.',
        deepDiveSections: [
          {
            heading: 'Blindando a Branch `main` com Regras de Proteção e CODEOWNERS',
            content:
              'Em empresas reais, **ninguém** (nem o CTO) dá `git push` direto na `main` sem revisão. Nas **Branch Protection Rules / Rulesets** do GitHub, ativamos: (1) exigir Pull Request com mínimo de 1–2 aprovações, (2) exigir **Status Checks** verdes do CI (`backend-spring-verify`, `frontend-rn-web-verify`), (3) exigir aprovação de **`CODEOWNERS`** quando arquivos críticos (`/firestore.rules`, `/security/`, `/.github/workflows/`) forem modificados, e (4) bloquear force-push.',
            keyTakeaways: [
              'Commits assinados com SSH/GPG exibem o selo verde **Verified** no GitHub, provando autoria criptográfica real.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'github-codeowners-pr-template',
            title: 'Arquivo .github/CODEOWNERS para Proteção de Segurança & Infraestrutura',
            language: 'yaml',
            description: 'Aciona revisores especialistas automaticamente sempre que áreas críticas mudam.',
            code: `# .github/CODEOWNERS
# Mudanças globais exigem revisão de pelo menos 1 backend lead
*                                                           @org-backend-leads

# Arquivos críticos de segurança exigem aprovação obrigatória de AppSec
/firestore.rules                                            @org-security-team
/backend/src/main/java/com/organizationplace/security/      @org-security-team
/.github/workflows/                                         @org-devops-team`,
            securityTip: 'Sem proteção em `/.github/workflows/`, qualquer pessoa poderia abrir um PR alterando o CI para roubar secrets ou desativar testes!',
          },
        ],
        proTips: [
          'Use **GitHub Issues + Projects (Kanban)** vinculados ao PR com `Closes #42` na descrição para fechar tarefas automaticamente após o merge.',
        ],
        officialDocs: [
          {
            title: 'GitHub Docs — About Code Owners & Branch Protection Rules',
            url: 'https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners',
            provider: 'GitHub Docs',
          },
        ],
        challenge: {
          id: 'challenge:git-06',
          prompt: 'Por que incluir `/.github/workflows/` e `/firestore.rules` no arquivo `.github/CODEOWNERS` com Branch Protection ativado?',
          codeContext: '/.github/workflows/  @org-devops-team\n/firestore.rules     @org-security-team',
          options: [
            {
              id: 'a',
              text: 'Para impedir que alterações em regras de banco ou pipelines de CI sejam mergeadas sem aprovação obrigatória dos times responsáveis por segurança e infra.',
              explanation: 'Correto! Fecha brechas de escalação de privilégio e alterações silenciosas nas regras de acesso.',
            },
            {
              id: 'b',
              text: 'Para ocultar esses arquivos do repositório.',
              explanation: 'Incorreto.',
            },
            {
              id: 'c',
              text: 'Para apagar o histórico de commits automaticamente.',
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
    id: 'git-mod-3',
    order: 3,
    level: 'Avançado',
    title: 'Módulo 3: DevSecOps, GitHub Actions CI & Deploy Contínuo (Vercel + Render)',
    description:
      'Secret Scanning, Dependabot, endurecimento de pipelines GitHub Actions (`permissions: contents: read`), prevenção de Script Injection e CD multi-cloud.',
    lessons: [
      {
        id: 'git-07-secret-scanning-dependabot',
        trackId: 'github-workflow',
        moduleId: 'git-mod-3',
        order: 7,
        title: 'DevSecOps no GitHub: Secret Scanning, Push Protection e Dependabot',
        category: 'Segurança & Produção',
        estimatedMinutes: 20,
        expReward: 120,
        summary:
          'Bloqueie vazamento de chaves antes mesmo de chegarem ao GitHub com Push Protection, automatize atualizações de CVEs com Dependabot e rode análise SAST com CodeQL.',
        deepDiveSections: [
          {
            heading: 'Prevenção de Vazamento na Origem e Gestão de Vulnerabilidades (CVEs)',
            content:
              'Bibliotecas open-source (Spring Boot, Jackson, npm) recebem correções de segurança regularmente. Ativar **Dependabot Security Updates** (`.github/dependabot.yml`) abre PRs automáticos assim que surge uma CVE crítica nas suas dependências Maven ou npm. Em paralelo, **GitHub Secret Scanning + Push Protection** intercepta tokens de cloud (AWS, Firebase, Stripe, GitHub) **antes** do push ser aceito pelo servidor remoto!',
            keyTakeaways: [
              'Use `npm ci` (e nunca `npm install`) no CI para garantir versões exatas auditadas do `package-lock.json`.',
              'Rode `gitleaks` em pre-commit hook local como primeira camada de defesa.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'github-dependabot-yaml-code',
            title: 'Configuração .github/dependabot.yml para Maven (Spring) + npm + Actions',
            language: 'yaml',
            description: 'Mantém backend Java, frontend React Native e GitHub Actions continuamente atualizados contra CVEs.',
            code: `version: 2
updates:
  - package-ecosystem: "maven"
    directory: "/backend"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 5

  - package-ecosystem: "npm"
    directory: "/frontend"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 5

  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "monthly"`,
            securityTip: 'Monitorar também o ecossistema `github-actions` garante que Actions oficiais desatualizadas recebam patches de segurança.',
          },
        ],
        proTips: [
          'Combine Dependabot com testes automatizados fortes no CI: você consegue aprovar patches de segurança em minutos com confiança.',
        ],
        officialDocs: [
          {
            title: 'GitHub Docs — Secret Scanning & Dependabot Security Updates',
            url: 'https://docs.github.com/en/code-security/secret-scanning/about-secret-scanning',
            provider: 'GitHub Docs',
          },
        ],
        challenge: {
          id: 'challenge:git-07',
          prompt: 'Por que pipelines de CI/CD em produção devem rodar `npm ci` em vez de `npm install`?',
          codeContext: 'run: npm ci',
          options: [
            {
              id: 'a',
              text: '`npm ci` instala as versões exatas e hashes íntegros travados no `package-lock.json`, garantindo builds reproduzíveis e proteção contra atualizações surpresa (Supply Chain).',
              explanation: 'Correto! Além disso, falha imediatamente se `package.json` e `package-lock.json` estiverem dessincronizados.',
            },
            {
              id: 'b',
              text: 'Porque `npm ci` pula a instalação de dependências.',
              explanation: 'Incorreto.',
            },
            {
              id: 'c',
              text: 'Porque `npm install` não funciona em Linux.',
              explanation: 'Incorreto.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
      {
        id: 'github-actions-cicd-security',
        trackId: 'github-workflow',
        moduleId: 'git-mod-3',
        order: 8,
        title: 'GitHub Actions Endurecido: Testes em Paralelo, Cache e Least Privilege',
        category: 'Segurança & Produção',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Construa um workflow `.github/workflows/ci.yml` real rodando JUnit 5 (Spring Boot) e TypeScript/Vite em paralelo com `permissions: contents: read` e prevenção de Script Injection.',
        deepDiveSections: [
          {
            heading: 'Segurança em Pipelines CI/CD (Least Privilege e Anti-Script Injection)',
            content:
              'Sempre declare `permissions: contents: read` no topo do workflow para limitar o `GITHUB_TOKEN`. Nunca interpole textos controlados por terceiros (como título de PR) direto dentro de `run: echo "${{ github.event.pull_request.title }}"` (**Script Injection** — passe via bloco `env:`). Ative cache de Maven e npm para que o pipeline inteiro conclua em menos de 1 minuto!',
            keyTakeaways: [
              'Jobs independentes (`backend-spring-verify` e `frontend-rn-web-verify`) rodam em paralelo reduzindo o tempo total de feedback.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'github-actions-ci-yaml',
            title: 'Workflow Real .github/workflows/ci.yml (Spring Boot 21 + React Native Web)',
            language: 'yaml',
            description: 'Pipeline exato que valida cada commit no repositório OrganizationPlace.',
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
      - run: chmod +x mvnw && ./mvnw -B test package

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
      - run: npm run typecheck
      - run: npm test
      - run: npm run build`,
            securityTip: 'Definir `permissions: contents: read` impede que uma dependência comprometida no build modifique código ou crie releases maliciosas.',
          },
        ],
        proTips: [
          'Use `concurrency: { group: ci-${{ github.ref }}, cancel-in-progress: true }` para cancelar execuções antigas quando você sobe um novo commit no mesmo PR.',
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
          prompt: 'Qual configuração em `.github/workflows/ci.yml` aplica Princípio do Menor Privilégio e evita Script Injection em PRs externos?',
          codeContext: 'permissions:\n  contents: read',
          options: [
            {
              id: 'a',
              text: 'Usar `permissions: write-all` e interpolar `${{ github.event.pull_request.title }}` direto no shell `run:`.',
              explanation: 'Vulnerabilidade crítica de Script Injection com escrita!',
            },
            {
              id: 'b',
              text: 'Declarar `permissions: contents: read` e passar dados de eventos via bloco `env:` em vez de interpolação direta no shell.',
              explanation: 'Correto! Variáveis de ambiente não são executadas como comandos bash.',
            },
            {
              id: 'c',
              text: 'Comitar o `VERCEL_TOKEN` diretamente no `ci.yml`.',
              explanation: 'Nunca comite tokens!',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
      {
        id: 'git-09-deploy-continuo-vercel-render-firebase',
        trackId: 'github-workflow',
        moduleId: 'git-mod-3',
        order: 9,
        title: 'Deploy Contínuo Multi-Cloud: Integrando GitHub, Vercel, Render e Firebase',
        category: 'Segurança & Produção',
        estimatedMinutes: 20,
        expReward: 120,
        summary:
          'Feche o ciclo profissional completo: Preview Deployments por PR no Vercel, Blueprint Infrastructure-as-Code (`render.yaml`) no Render, regras versionadas no Firebase e rollback instantâneo.',
        deepDiveSections: [
          {
            heading: 'Infrastructure as Code (IaC) e Estratégia de Rollback Zero-Stress',
            content:
              'Arquitetura moderna versiona **toda a infraestrutura no próprio repositório Git**: `frontend/vercel.json` (headers de segurança e rewrites SPA no Vercel), `render.yaml` + `backend/Dockerfile` (Blueprint declarativo no Render com health check `/api/health` e geração automática de segredos) e `firebase.json` + `firestore.rules` (regras de banco versionadas em Git). Cada Pull Request gera uma URL de Preview isolada no Vercel para validação antes do merge; se um deploy em produção apresentar erro, tanto Vercel quanto Render permitem **Rollback instantâneo** para a build anterior sem precisar recompilar!',
            keyTakeaways: [
              'Monorepos (`backend/` + `frontend/`) simplificam a evolução sincronizada de contratos entre API e App.',
              'Mantenha variáveis de ambiente segregadas por ambiente (`Development`, `Preview`, `Production`).',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'git-iac-render-blueprint-code',
            title: 'Infrastructure-as-Code: Blueprint `render.yaml` + Health Check Automático',
            language: 'yaml',
            description: 'Arquivo declarativo versionado no Git que provisiona o backend Spring Boot no Render com 1 clique.',
            code: `services:
  - type: web
    name: organizationplace-backend
    runtime: docker
    rootDir: backend
    dockerfilePath: ./Dockerfile
    plan: free
    healthCheckPath: /api/health
    envVars:
      - key: JWT_SECRET
        generateValue: true
      - key: PII_PEPPER
        generateValue: true
      - key: PII_AES_KEY
        generateValue: true
      - key: ALLOWED_ORIGINS
        value: "https://organization-place.vercel.app"`,
            securityTip: 'Usar `generateValue: true` no `render.yaml` cria segredos criptográficos únicos de 256 bits direto na nuvem sem que nenhum humano precise copiá-los no Git!',
          },
        ],
        proTips: [
          'Verifique sempre os logs de runtime pós-deploy (`vercel logs` / painel Render) nos primeiros 5 minutos após uma release em produção.',
        ],
        officialDocs: [
          {
            title: 'Vercel Git Integration & Preview Deployments',
            url: 'https://vercel.com/docs/deployments/git',
            provider: 'Vercel Docs',
          },
        ],
        challenge: {
          id: 'challenge:git-09',
          prompt: 'Por que versionar `render.yaml`, `vercel.json` e `firestore.rules` no Git (Infrastructure as Code) é superior a configurar tudo manualmente clicando em painéis web?',
          codeContext: '// IaC no monorepo OrganizationPlace',
          options: [
            {
              id: 'a',
              text: 'Garante reprodutibilidade, auditoria via Pull Request/Code Review, histórico de mudanças e recuperação rápida em qualquer ambiente novo.',
              explanation: 'Correto! Evita "configuração fantasma" que ninguém sabe recriar em emergências.',
            },
            {
              id: 'b',
              text: 'Porque permite expor senhas de produção em arquivos públicos.',
              explanation: 'Incorreto: segredos continuam fora do Git (via env vars / generateValue).',
            },
            {
              id: 'c',
              text: 'Porque elimina a necessidade de testes automatizados.',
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

export const githubTrack: Track = {
  id: 'github-workflow',
  shortName: 'Git & GitHub',
  title: 'Git & GitHub no Mercado de Trabalho',
  subtitle:
    'Do zero do Git (Commits Atômicos, Branches, Conflitos, Rebase, Bisect) até GitHub Flow, Pull Requests, CODEOWNERS, Secret Scanning e CI/CD Multi-Cloud.',
  accentColor: '#8b949e',
  badgeLabel: '3 Módulos • 9 Aulas',
  iconKey: 'github',
  marketFocus: 'Trabalho em equipe sem conflitos destrutivos, histórico auditável, DevSecOps e automação de deploys.',
  coreTechnologies: ['Git Internals & DAG', 'GitHub Flow & Trunk', 'Conventional Commits', 'CODEOWNERS', 'GitHub Actions CI/CD', 'Secret Scanning'],
  modules,
  lessons: modules.flatMap((m) => m.lessons),
};
