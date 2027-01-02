import { designPrimers } from './tracks/javaDesign.ts';
import { socketPrimers } from './tracks/javaWebSockets.ts';
import { mobilePrimers } from './tracks/javaMobile.ts';
import { javaPrimers } from './tracks/javaLabs.ts';
import { javaProject, projectPrimer } from './tracks/javaProject.ts';

export interface LessonPrimer {
  analogy: string;
  glossary: { term: string; meaning: string }[];
  commonMistake: string;
}

const p = (analogy: string, glossary: [string, string][], commonMistake: string): LessonPrimer => ({
  analogy,
  glossary: glossary.map(([term, meaning]) => ({ term, meaning })),
  commonMistake,
});

export const PRIMERS: Record<string, LessonPrimer> = {
  // ---------- JAVA ----------
  ...javaPrimers,
  ...designPrimers,
  ...mobilePrimers,
  ...socketPrimers,
  [javaProject.id]: projectPrimer,
  'java-01-sintaxe-tipos-memoria': p(
    'Pense em variáveis como caixas etiquetadas. Uma variável primitiva guarda o valor. Uma variável de referência guarda uma forma de chegar ao objeto. Duas referências podem apontar para o mesmo objeto.',
    [['JVM', 'Programa que roda seu código Java em qualquer computador.'], ['Stack/Heap', 'Stack: bloco de notas rápido e pequeno. Heap: armazém grande para objetos.'], ['BigDecimal', 'Número decimal exato, ideal para dinheiro.']],
    'Comparar textos com == em vez de .equals().'
  ),
  'java-02-poo-records-sealed': p(
    'Uma classe é a forma de um bolo; objetos são os bolos feitos com ela. Um record fixa as referências dos componentes, mas o conteúdo de uma lista pode mudar.',
    [['Interface', 'Contrato: diz o que fazer, não como.'], ['Imutável', 'Não muda depois de criado.'], ['Sealed', 'Lista fechada de quem pode implementar algo.']],
    'Criar heranças enormes em vez de combinar peças pequenas.'
  ),
  'java-03-collections-generics-streams': p(
    'Lista é uma fila numerada; Set é uma sacola sem repetidos; Map é uma agenda (nome → telefone). Escolher certo deixa o programa rápido.',
    [['Generics', 'Dizem o tipo guardado: List<String> só aceita textos.'], ['Stream', 'Esteira que filtra e transforma itens em sequência.'], ['Big-O', 'Mede como o tempo cresce com mais dados.']],
    'Procurar item dentro de uma List num loop gigante.'
  ),
  'java-04-spring-di-arquitetura': p(
    'Uma recepcionista recebe no primeiro dia o catálogo que vai consultar. Se a escola trocar o catálogo, o trabalho dela continua igual. O Spring entrega o serviço ao controlador pelo construtor.',
    [['Bean', 'Objeto gerenciado pelo Spring.'], ['Injeção de dependência', 'Receber o que precisa em vez de criar sozinho.'], ['Camadas', 'Controller (porta), Service (regras), Repository (banco).']],
    'Colocar regra de negócio dentro do Controller.'
  ),
  'java-jpa-frontend-integration': p(
    'Você pede a lista de uma turma e depois telefona uma vez para cada aluno só para descobrir seu curso. São 1 + N consultas. Pedir a lista já com os cursos evita essas chamadas extras.',
    [['ORM', 'Ferramenta que liga objetos às tabelas.'], ['LAZY', 'Só busca o dado quando for usado.'], ['Pool', 'Conexões prontas reaproveitadas.']],
    'Deixar relacionamentos carregando sozinhos e disparar centenas de queries.'
  ),
  'java-06-integracao-cors-rfc9457': p(
    'Uma secretaria marca cada campo errado da ficha e anota como corrigir. O objeto de erro faz o mesmo. A tela usa o nome do campo para colocar o aviso junto à informação que precisa mudar.',
    [['CORS', 'Política de compartilhamento de respostas entre origens.'], ['DTO', 'Caixa de dados que viaja entre front e back.'], ['HTTP 400', 'Erro: o pedido veio errado.']],
    'Liberar CORS para "*" junto com credenciais.'
  ),
  'java-spring-security-jwt-pii': p(
    'O token funciona como um crachá com validade e permissões. Neste exemplo, o servidor confere também se a conta ainda aceita a versão do crachá.',
    [['Hash', 'Impressão digital irreversível de um texto.'], ['JWT', 'Formato de credencial que aqui contém declarações assinadas pelo servidor.'], ['2FA', 'Segunda prova: código do celular.']],
    'Guardar senha em texto puro ou com SHA-256 simples.'
  ),
  'java-foundations-parallelism': p(
    'Um garçom atende outra mesa enquanto espera um prato. Isso ilustra concorrência. Dois cozinheiros preparando pratos ao mesmo tempo ilustram paralelismo.',
    [['Thread', 'Linha de execução do programa.'], ['Virtual Thread', 'Thread levíssima, milhares ao mesmo tempo.'], ['Timeout', 'Limite de espera.']],
    'Esperar uma API externa sem timeout.'
  ),
  'java-09-tdd-jvm-tuning-render': p(
    'Uma mala de 23 kg também pesa vazia. Se você reservar os 23 kg só para roupas, vai passar do limite. O heap é apenas parte da memória do contêiner. A JVM também precisa de espaço para as pilhas e os metadados.',
    [['TDD', 'Escrever o teste antes do código.'], ['Docker', 'Caixa que leva seu app com tudo pronto.'], ['Non-root', 'Rodar com usuário sem poderes de administrador.']],
    'Rodar o container como root.'
  ),

  // ---------- PYTHON ----------
  'python-01-estruturas-mutabilidade': p(
    'Lista é uma lousa que pode apagar; tupla é uma placa gravada em pedra. Dicionário é uma agenda de contatos.',
    [['Mutável', 'Pode ser alterado depois de criado.'], ['Comprehension', 'Jeito curto de criar listas/dicts.'], ['Type hint', 'Dica do tipo esperado.']],
    'Usar lista vazia como valor padrão de parâmetro.'
  ),
  'python-02-funcoes-decorators-context': p(
    'Decorator é embrulhar presente: o conteúdo é o mesmo, mas ganha uma camada extra. O with é "abriu, usou, fechou garantido".',
    [['Decorator', 'Função que melhora outra função.'], ['Context manager', 'Garante fechar recursos (with).'], ['Generator', 'Entrega um item por vez com yield.']],
    'Abrir arquivo ou conexão e esquecer de fechar.'
  ),
  'python-03-poo-pydantic-v2': p(
    'Pydantic é o segurança da balada: só entra dado que está na lista e com o formato certo.',
    [['dataclass', 'Classe simples para guardar dados.'], ['Validação', 'Conferir se o dado faz sentido.'], ['SecretStr', 'Texto que se esconde nos logs.']],
    'Aceitar campos extras que o cliente inventou.'
  ),
  'python-04-fastapi-di-openapi': p(
    'FastAPI é um cardápio que se escreve sozinho: você define as rotas e ele gera a documentação.',
    [['Rota', 'Endereço que a API atende.'], ['Depends', 'Pede algo pronto (ex: usuário logado).'], ['response_model', 'Filtro do que sai na resposta.']],
    'Devolver o registro do banco inteiro, com campos secretos.'
  ),
  'python-sqlalchemy-auth-integration': p(
    'A sessão é uma conversa com o banco: abre, faz o que precisa e fecha. Cada pedido tem sua própria conversa.',
    [['Async', 'Espera sem travar o programa.'], ['Migration', 'Histórico versionado de mudanças nas tabelas.'], ['pool_pre_ping', 'Testa a conexão antes de usar.']],
    'Compartilhar uma única sessão entre usuários.'
  ),
  'python-06-seguranca-argon2-jwt': p(
    'Comparar senha com == é como errar a porta mais devagar quando acerta mais letras: o atacante descobre pelo tempo. Use comparação em tempo constante.',
    [['RCE', 'Atacante roda código no seu servidor.'], ['SSRF', 'Enganar o servidor a acessar endereços internos.'], ['HMAC', 'Assinatura com chave secreta.']],
    'Usar pickle.loads em dados vindos da internet.'
  ),
  'python-gil-async-parallelism': p(
    'O GIL é um microfone único: só uma thread fala por vez. Async serve para esperas; processos separados servem para cálculo pesado.',
    [['GIL', 'Trava que deixa 1 thread rodar Python por vez.'], ['Event Loop', 'Coordenador das tarefas assíncronas.'], ['I/O-bound', 'Gasta tempo esperando rede/disco.']],
    'Chamar código bloqueante dentro de async def.'
  ),
  'python-etl-data-security': p(
    'ETL é uma linha de montagem: Extrai a matéria-prima, Transforma e Carrega o produto pronto. Linhas com defeito vão para uma caixa separada.',
    [['ETL', 'Extract, Transform, Load.'], ['DLQ', 'Fila dos registros com erro.'], ['Idempotente', 'Repetir não duplica o resultado.']],
    'Carregar milhões de linhas de uma vez na memória.'
  ),
  'python-09-filas-workers-resiliencia': p(
    'Fila é a senha do banco: você pega a senha e é chamado depois. O worker é o atendente que resolve em segundo plano.',
    [['Worker', 'Processo que executa tarefas da fila.'], ['Backoff', 'Esperar cada vez mais entre tentativas.'], ['At-least-once', 'A mensagem chega pelo menos uma vez.']],
    'Tarefa que cobra ou envia e-mail duas vezes ao repetir.'
  ),

  // ---------- JAVASCRIPT ----------
  'js-01-es2024-promises-async': p(
    'Promise é um pedido na lanchonete: você recebe um ticket e continua a vida até chamarem. await é esperar o ticket.',
    [['Promise', 'Resultado que chega no futuro.'], ['Closure', 'Função que lembra variáveis de onde nasceu.'], ['Map/Set', 'Coleções seguras de chave-valor e únicos.']],
    'Fazer await um depois do outro quando poderiam ir juntos.'
  ),
  'js-02-typescript-strict-zod': p(
    'TypeScript é o corretor ortográfico enquanto você escreve; Zod é o conferente na entrada, em tempo real.',
    [['Tipo', 'Formato esperado do dado.'], ['Schema', 'Descrição das regras do dado.'], ['strict', 'Recusa campos desconhecidos.']],
    'Usar "as Tipo" achando que isso valida o dado.'
  ),
  'js-event-loop-workers-zod': p(
    'Node é um único atendente muito rápido. Se ele ficar preso numa tarefa longa, a fila inteira para.',
    [['Event Loop', 'Ciclo que atende tarefas uma a uma.'], ['Stream', 'Dados chegando aos pedaços.'], ['Backpressure', 'Pausar quando o destino está lento.']],
    'Ler arquivo gigante inteiro com readFile.'
  ),
  'js-04-fastify-nestjs-arquitetura': p(
    'Fastify é uma cozinha enxuta e veloz; NestJS é uma cozinha com organização pronta. Graceful shutdown é fechar a loja só depois de atender quem já está dentro.',
    [['Plugin', 'Módulo encaixável.'], ['SIGTERM', 'Aviso do sistema para encerrar.'], ['Logger', 'Registro do que acontece.']],
    'Registrar senhas e tokens nos logs.'
  ),
  'js-05-prisma-drizzle-sqli': p(
    'SQL Injection é alguém escrevendo uma ordem extra no seu formulário. Query parametrizada separa a ordem dos dados.',
    [['ORM', 'Ponte entre código e banco.'], ['Transação', 'Tudo acontece ou nada acontece.'], ['Raw query', 'SQL escrito à mão.']],
    'Montar SQL juntando texto do usuário.'
  ),
  'js-06-seguranca-helmet-ratelimit-redos': p(
    'Rate limit é o limite de pedidos por minuto. ReDoS é uma pegadinha de texto que prende o atendente por horas.',
    [['Helmet', 'Cabeçalhos de segurança prontos.'], ['Rate limit', 'Teto de requisições.'], ['Regex', 'Padrão de busca em texto.']],
    'Regex aninhada como (a+)+ em entradas do usuário.'
  ),
  'js-07-worker-threads-paralelismo': p(
    'Worker é contratar um ajudante para a conta pesada, enquanto o atendente principal segue atendendo.',
    [['Worker thread', 'Thread extra com sua própria memória.'], ['CPU-bound', 'Gasta tempo calculando.'], ['Pool', 'Grupo fixo de ajudantes.']],
    'Criar um worker novo a cada requisição.'
  ),
  'js-websockets-e2ee-realtime': p(
    'HTTP é mandar cartas; WebSocket é uma ligação telefônica aberta. E2EE é falar numa língua que só você e o amigo entendem: o carteiro nunca lê.',
    [['WebSocket', 'Canal aberto nos dois sentidos.'], ['Heartbeat', 'Ping periódico para manter a ligação viva.'], ['E2EE', 'Só os dois lados leem a mensagem.']],
    'Mandar texto puro pelo servidor em chat "seguro".'
  ),
  'js-frontend-backend-security-middlewares': p(
    'Se 5 pedidos descobrem juntos que o crachá venceu, só um vai renovar e os outros esperam o novo crachá.',
    [['Refresh token', 'Chave para renovar o acesso.'], ['Idempotency-Key', 'Selo que evita repetir uma ação.'], ['AbortController', 'Cancela requisições lentas.']],
    'Renovar o token várias vezes ao mesmo tempo.'
  ),

  // ---------- BANCOS DE DADOS ----------
  'db-01-modelagem-normalizacao': p(
    'Uma planilha com tudo junto repete informação. Separar em tabelas ligadas por chaves é arrumar gavetas: cada coisa no seu lugar.',
    [['Primary key', 'Identificador único da linha.'], ['Foreign key', 'Ligação para a linha de outra tabela.'], ['Normalização', 'Evitar repetir dados.']],
    'Guardar lista separada por vírgula numa coluna só.'
  ),
  'db-02-sql-joins-groupby-ctes': p(
    'JOIN junta duas listas por um campo comum. GROUP BY agrupa e resume, como somar gastos por categoria.',
    [['INNER JOIN', 'Só quem tem par nas duas tabelas.'], ['LEFT JOIN', 'Todos da esquerda, mesmo sem par.'], ['CTE', 'Consulta com nome, para ficar legível.']],
    'Filtrar a tabela da direita no WHERE e perder o LEFT JOIN.'
  ),
  'db-03-tipos-mysql-uuidv7': p(
    'Quanto menor o tipo, mais linhas cabem em cada página do banco, e mais rápido ele lê.',
    [['DECIMAL', 'Número exato para dinheiro.'], ['UTC', 'Horário universal.'], ['BINARY(16)', 'UUID guardado em 16 bytes.']],
    'Usar UUID aleatório como chave primária.'
  ),
  'mysql-innodb-indexes-explain': p(
    'Índice é o sumário de um livro: sem ele você folheia tudo. Índice composto funciona na ordem: sobrenome, depois nome.',
    [['B+Tree', 'Estrutura em árvore usada pelos índices.'], ['Prefixo à esquerda', 'Índice vale da primeira coluna em diante.'], ['Covering', 'Índice que já tem tudo que a query pede.']],
    'Criar índice e filtrar só pela segunda coluna.'
  ),
  'db-05-explain-analyze-sargable': p(
    'EXPLAIN é perguntar ao banco "como você vai procurar?". Se ele disser "lendo tudo", há o que melhorar.',
    [['Full scan', 'Ler a tabela inteira.'], ['SARGable', 'Consulta que consegue usar índice.'], ['Keyset', 'Paginar por "depois do último id".']],
    'Usar função na coluna: WHERE YEAR(data) = 2026.'
  ),
  'mysql-acid-transactions-sqli': p(
    'Transferir dinheiro é tirar de uma conta e pôr em outra: ou os dois acontecem, ou nenhum. É isso que ACID garante.',
    [['ACID', 'Regras de segurança das transações.'], ['Race condition', 'Dois pedidos disputando o mesmo dado.'], ['Prepared statement', 'SQL separado dos valores.']],
    'Checar o saldo no código e depois atualizar, sem atomicidade.'
  ),
  'db-07-pool-replicas-backup': p(
    'Mais conexões não é mais rápido: é como 200 pessoas numa cozinha pequena. Backup bom é o que já foi restaurado em teste.',
    [['Réplica', 'Cópia do banco só para leitura.'], ['Lag', 'Atraso da cópia.'], ['PITR', 'Voltar o banco a um minuto exato.']],
    'Nunca testar o restore do backup.'
  ),
  'db-08-postgresql-jsonb-rls': p(
    'RLS é um segurança dentro do banco: mesmo que o código esqueça o filtro, cada empresa só enxerga as próprias linhas.',
    [['JSONB', 'JSON guardado de forma indexável.'], ['GIN', 'Índice para buscar dentro de JSON.'], ['Tenant', 'Cliente/empresa dentro do sistema.']],
    'Confiar só no WHERE do código para separar clientes.'
  ),
  'databases-polyglot-postgres-firestore-redis': p(
    'Cada banco é uma ferramenta: MySQL é arquivo organizado, Firestore são fichas flexíveis, Redis é o post-it na mesa para respostas rápidas.',
    [['NoSQL', 'Banco sem tabelas fixas.'], ['Cache', 'Cópia rápida de respostas.'], ['TTL', 'Tempo de validade do cache.']],
    'Misturar dados privados e públicos no mesmo documento.'
  ),

  // ---------- GIT / GITHUB ----------
  'git-01-primeiros-passos-gitignore': p(
    'Git é o histórico do Word com cada versão salva. Staging é a mala: você escolhe o que entra antes de fechar (commit).',
    [['Commit', 'Foto salva do projeto.'], ['Staging', 'Área de preparo do próximo commit.'], ['.gitignore', 'Lista do que nunca vai ao Git.']],
    'Usar git add . e subir o arquivo .env.'
  ),
  'git-02-branches-merge-conflitos': p(
    'Branch é uma cópia do caderno para você escrever sem bagunçar o original. Conflito é duas pessoas mudando a mesma frase.',
    [['Branch', 'Linha paralela de trabalho.'], ['Merge', 'Juntar duas linhas.'], ['Stash', 'Gaveta para guardar trabalho pela metade.']],
    'Resolver conflito sem rodar os testes depois.'
  ),
  'git-internals-branching': p(
    'O histórico do Git é uma árvore de fotos ligadas. Rebase reorganiza suas fotos depois das mais novas; reflog é a lixeira que guarda tudo.',
    [['Rebase', 'Reaplicar seus commits sobre outra base.'], ['Bisect', 'Busca binária do commit que quebrou.'], ['Reflog', 'Diário dos movimentos do HEAD.']],
    'Dar git push --force na main compartilhada.'
  ),
  'github-prs-codereview-market': p(
    'Pull Request é pedir "dá uma olhada no que fiz antes de entrar no projeto". Quanto menor o pedido, melhor a revisão.',
    [['PR', 'Proposta de mudança para revisão.'], ['Trunk-based', 'Todos integram sempre na main, em pedaços pequenos.'], ['Feature flag', 'Interruptor que esconde recurso inacabado.']],
    'Abrir PR gigante depois de semanas isolado.'
  ),
  'git-05-conventional-commits-codereview': p(
    'Mensagens padronizadas viram um diário de bordo. A versão (1.2.3) conta o tamanho da mudança: correção, novidade ou quebra.',
    [['feat/fix', 'Tipos de commit: novidade e correção.'], ['SemVer', 'Versão MAJOR.MINOR.PATCH.'], ['Breaking change', 'Mudança que quebra quem usa.']],
    'Mensagens como "ajustes" ou "teste".'
  ),
  'git-06-governanca-codeowners-protection': p(
    'Branch protection é a trava da porta da main: ninguém entra sem revisão e sem os testes passarem.',
    [['CODEOWNERS', 'Dono obrigatório de certos arquivos.'], ['Status check', 'Teste automático que precisa passar.'], ['Commit assinado', 'Prova de quem escreveu.']],
    'Deixar qualquer um alterar o pipeline de CI.'
  ),
  'git-07-secret-scanning-dependabot': p(
    'Secret scanning é o detector de metais que acha chaves esquecidas. Dependabot é o aviso de recall das bibliotecas que você usa.',
    [['Secret', 'Senha, chave ou token.'], ['CVE', 'Falha de segurança publicada.'], ['npm ci', 'Instala exatamente o que está no lockfile.']],
    'Achar que apagar a chave num novo commit resolve.'
  ),
  'github-actions-cicd-security': p(
    'Actions é um robô que, a cada commit, monta e testa seu projeto. Ele só deve ter as chaves que realmente precisa.',
    [['CI', 'Testar automaticamente a cada mudança.'], ['Workflow', 'Receita do robô em YAML.'], ['Least privilege', 'Dar o mínimo de permissão.']],
    'Colocar texto de PR direto num comando do shell.'
  ),
  'git-09-deploy-continuo-vercel-render-firebase': p(
    'Infraestrutura como código é escrever a receita do ambiente num arquivo versionado: qualquer um recria igual.',
    [['IaC', 'Infra descrita em arquivos.'], ['Preview', 'Site temporário por PR.'], ['Rollback', 'Voltar à versão anterior.']],
    'Configurar tudo só clicando em painéis, sem registro.'
  ),
};

export function getPrimer(lessonId: string): LessonPrimer | undefined {
  return PRIMERS[lessonId];
}
