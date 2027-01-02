import type { Lesson } from '../../types/domain.ts';

type Diagram = NonNullable<Lesson['diagram']>;
type Step = Diagram['steps'][number];
type Marks = Step[0];
const diagrams: Record<string, Diagram> = {};

// Each step owns the marks highlighted in the illustration. Coordinates are
// in a 360 × 160 viewBox, with labels centred at (x, y).
function line(d: string): Marks {
  return [{ d }];
}
function text(x: number, y: number, label: string): Marks {
  return [{ x, y, label }];
}
function box(x: number, y: number, width: number, label: string): Marks {
  return [
    ...line(
      `M${x - width / 2 + 5} ${y - 14}h${width - 10}q5 0 5 5v18q0 5-5 5h-${width - 10}q-5 0-5-5v-18q0-5 5-5z`,
    ),
    ...text(x, y, label),
  ];
}
function step(name: string, detail: string, ...marks: Marks[]): Step {
  return [marks.flat(), name, detail];
}
function draw(id: string, after: Diagram['after'], title: string, ...steps: Step[]) {
  diagrams['java-' + id] = { after, title, steps };
}

draw(
  'primeiro-programa',
  { exampleId: 'java-primeiro-programa-main' },
  'Como Main.java imprime uma mensagem',
  step(
    'Fonte',
    'Salve a classe pública Main em Main.java. O texto entre aspas é o argumento entregue a println.',
    line('M24 12H104L123 31V88H24ZM104 12V31H123M40 57h63M40 66h50M40 75h58'),
    text(73, 40, 'Main.java'),
  ),
  step(
    'Compilador',
    'Na pasta do arquivo, javac Main.java verifica a sintaxe e os tipos. Quando tudo está correto, ele gera Main.class.',
    text(180, 30, 'javac'),
    line('M133 47H225l-7-6m7 6-7 6'),
    box(282, 47, 100, 'Main.class'),
  ),
  step(
    'Execução',
    'java Main inicia a JVM, que chama main. System.out.println escreve Olá, Java! e termina a linha.',
    line('M282 65v40l-5-6m5 6 5-6M21 111h318v38H21zM32 125l6 5-6 5'),
    text(90, 130, 'java Main'),
    text(239, 130, 'Olá, Java!'),
  ),
);

draw(
  'pacotes',
  { sectionHeading: 'Como gerar e executar curso.jar' },
  'A árvore de arquivos do pacote curso',
  step(
    'Pasta de origem',
    'Na versão empacotada, declare package curso; no começo do arquivo. O nome completo da classe passa a ser curso.Main.',
    text(48, 19, 'src/'),
    line('M36 31v21h16M64 66v21h16'),
    text(82, 52, 'curso/'),
    box(123, 87, 82, 'Main.java'),
  ),
  step(
    'Saída de javac',
    'javac -d out src/curso/Main.java cria a árvore compilada. O classpath aponta para out, a pasta que contém curso.',
    text(221, 19, 'out/'),
    line('M203 31v21h16M231 66v21h16'),
    text(249, 52, 'curso/'),
    box(298, 87, 96, 'Main.class'),
  ),
  step(
    'Arquivo JAR',
    'Ao empacotar com -C out . o caminho interno fica curso/Main.class. Com --main-class curso.Main, java -jar curso.jar inicia o programa.',
    line('M298 104v22h-25l5-5m-5 5 5 5'),
    box(179, 130, 180, 'curso.jar'),
  ),
);

draw(
  'colecoes',
  { exampleId: 'java-colecoes-main' },
  'Três visitas, duas pessoas e uma fila',
  step(
    'Chegadas',
    'A lista contém Ana, Bia e Ana. Os dois objetos Aluno com o nome Ana são iguais pelo conteúdo do record.',
    box(73, 23, 60, 'Ana'),
    box(148, 23, 60, 'Bia'),
    box(223, 23, 60, 'Ana'),
    text(299, 23, 'entrada'),
  ),
  step(
    'Conjunto',
    'vistos.add retorna true só na primeira ocorrência de cada aluno. A terceira entrada não gera outro lugar na fila.',
    line('M73 39v13M148 39v13M223 39v10M217 54l12 12m0-12-12 12'),
    text(73, 63, 'true'),
    text(148, 63, 'true'),
    text(290, 61, 'repetida'),
  ),
  step(
    'Fila',
    'addLast preserva a ordem de chegada. removeFirst retira Ana e deixa Bia aguardando.',
    line('M42 84h136M42 116h136M35 100H9l7-6m-7 6 7 6M110 84v32'),
    text(73, 100, 'Ana'),
    text(148, 100, 'Bia'),
    text(110, 139, 'ArrayDeque'),
  ),
  step(
    'Contagem',
    'O mapa é atualizado mesmo quando o conjunto rejeita a repetição. Por isso a primeira aluna atendida aparece na saída como Ana 2.',
    box(270, 99, 132, 'Ana → 2'),
    box(270, 136, 132, 'Bia → 1'),
  ),
);

draw(
  'lambdas',
  { exampleId: 'java-lambdas-main' },
  'Por que findFirst para em Ana?',
  step(
    'Sequência',
    'A lista começa com um espaço, seguido de “ Ana ” e “Bia”. O stream pede um elemento por vez.',
    text(61, 17, 'entrada'),
    text(61, 54, '" "'),
    text(61, 94, '" Ana "'),
    text(61, 134, '"Bia"'),
  ),
  step(
    'Limpeza',
    'String::strip remove os espaços das pontas. O primeiro elemento vira a string vazia. O segundo vira Ana.',
    text(172, 17, 'strip'),
    line('M99 54h44l-6-5m6 5-6 5M99 94h44l-6-5m6 5-6 5'),
    text(172, 54, '""'),
    text(172, 94, 'Ana'),
  ),
  step(
    'Filtro',
    'O predicado !s.isBlank() rejeita a string vazia e aceita Ana. O ponto de exclamação inverte o resultado de isBlank.',
    line('M203 54h26m-5-5 5 5-5 5M203 94h26l-5-5m5 5-5 5'),
    text(286, 17, 'filter'),
    text(286, 54, 'descarta'),
    box(286, 94, 100, 'Ana'),
  ),
  step(
    'Curto-circuito',
    'findFirst já tem um resultado. Bia nem passa por strip. O fornecedor de “Visitante” só seria executado se nenhum nome fosse válido.',
    line('M97 126l14 14m0-14-14 14'),
    text(224, 134, 'Bia não é processada'),
  ),
);

draw(
  '03-collections-generics-streams',
  'solution',
  'Como os pontos se agrupam por trilha',
  step(
    'Eventos',
    'Use os cinco eventos do exercício. Cada linha representa um identificador de trilha e a quantidade de EXP recebida.',
    text(55, 17, 'Java   12'),
    text(55, 48, 'SQL     0'),
    text(55, 79, 'Java    8'),
    text(55, 110, 'SQL     3'),
    text(55, 141, 'null   15'),
  ),
  step(
    'Validação',
    'O filtro exige um identificador não nulo e pontos positivos. SQL com zero e o registro sem identificador ficam de fora.',
    line('M100 48h22m6-5 10 10m0-10-10 10M100 141h22m6-5 10 10m0-10-10 10'),
    text(190, 48, 'zero'),
    text(190, 141, 'sem ID'),
  ),
  step(
    'Agrupamento',
    'groupingBy usa trackId como chave. As duas linhas de Java convergem para o mesmo grupo. SQL mantém um grupo próprio.',
    line('M100 17h134l26 31M100 79h134l26-31M100 110h160M253 47l7 1-1 7M253 104l7 6-7 6'),
  ),
  step(
    'Soma',
    'summingInt soma os ganhos de cada grupo. A chave Java acumula 12 + 8. A chave SQL recebe 3. A ordem das chaves no mapa pode variar.',
    box(307, 48, 84, 'Java 20'),
    box(307, 110, 84, 'SQL 3'),
  ),
);

draw(
  'maven',
  { exampleId: 'design-build' },
  'Do pom.xml ao pacote diario-1.0.jar',
  step(
    'Configuração',
    'O Maven lê o pom.xml. O artifactId diario e a versão 1.0 determinam o nome padrão do arquivo JAR.',
    box(65, 24, 104, 'pom.xml'),
    line('M65 40v25l-5-6m5 6 5-6'),
  ),
  step(
    'compile',
    'O plugin de compilação usa release 21 e transforma src/main/java/Main.java em bytecode dentro de target/classes.',
    box(65, 85, 104, 'compile'),
    text(65, 125, 'Main.class'),
    line('M120 85h25l-6-5m6 5-6 5'),
  ),
  step(
    'test',
    'O Surefire procura testes. Este projeto mínimo ainda não tem testes. Quando houver uma falha de teste, o build normalmente para aqui.',
    box(180, 85, 62, 'test'),
    line('M214 85h26l-6-5m6 5-6 5'),
  ),
  step(
    'package',
    'A fase package reúne as classes no JAR. Execute java -cp target/diario-1.0.jar Main para ver Diario pronto.',
    box(293, 85, 98, 'package'),
    line('M293 69V47l-5 6m5-6 5 6'),
    text(278, 26, 'diario-1.0.jar'),
  ),
);

draw(
  'testes',
  { exampleId: 'java-testes-main' },
  'A fronteira de atingida(minutos)',
  step(
    'Abaixo da meta',
    'Com 29 minutos, 29 >= 30 é falso. Se o método devolver true, a primeira condição do if já denuncia o erro.',
    line('M25 80h109M68 73v14'),
    text(68, 56, '29'),
    box(68, 119, 72, 'false'),
  ),
  step(
    'No limite',
    'O sinal de igual inclui 30. Trocar >= por > mudaria exatamente este caso entre os três testados.',
    line('M134 80h92M180 68v24M173 80a7 7 0 1 0 14 0 7 7 0 1 0-14 0'),
    text(180, 56, '30'),
    box(180, 119, 72, 'true'),
  ),
  step(
    'Acima da meta',
    '31 também passa. As três verificações corretas evitam o lançamento de AssertionError e o terminal imprime “3 casos passaram”.',
    line('M226 80h112l-7-6m7 6-7 6M292 73v14M180 32V19H320v13'),
    text(292, 56, '31'),
    text(250, 31, '≥ 30'),
    box(292, 119, 72, 'true'),
  ),
);

draw(
  'http',
  { exampleId: 'java-http-main' },
  'O que existe dentro de HttpRequest?',
  step(
    'Destino',
    'URI.create separa protocolo, endereço, porta e caminho. getPath() devolve somente /sessoes.',
    text(180, 21, 'http://localhost:8080/sessoes'),
    line('M67 35h151M221 35h73'),
  ),
  step(
    'Cabeçalho',
    'Accept anuncia o formato de resposta desejado pelo cliente. Nenhum corpo JSON é enviado pelo exemplo.',
    box(180, 60, 278, 'Accept: application/json'),
  ),
  step(
    'Prazo',
    'timeout configura três segundos para uma eventual requisição. Configurar o prazo não inicia uma conexão.',
    text(100, 98, 'timeout'),
    text(250, 98, '3 segundos'),
    line('M150 98h42'),
  ),
  step(
    'Construção',
    'GET().build() cria o objeto. O println consulta method() e uri(). O programa imprime GET /sessoes sem chamar send ou sendAsync.',
    box(180, 135, 156, 'GET /sessoes'),
  ),
);

draw(
  'jdbc',
  { exampleId: 'java-jdbc-h2' },
  'O destino da linha inserida em aula',
  step(
    'Parâmetro',
    'BancoTest abre o H2 em memória e desativa a confirmação automática. setInt(1, 25) associa o valor 25 ao primeiro marcador ?.',
    box(180, 22, 310, 'INSERT INTO aula VALUES (?)'),
  ),
  step(
    'Escrita',
    'executeUpdate() executa a instrução. A nova linha ainda pertence à transação que está aberta.',
    line('M180 38v13M180 80v10H83v11m97-11h97v11'),
    box(180, 65, 158, 'minutos = 25'),
  ),
  step(
    'Confirmação',
    'No caminho normal, commit() confirma a gravação. Depois, rs.next() posiciona a leitura e o teste espera COUNT(*) igual a 1.',
    box(83, 116, 112, 'commit'),
    text(83, 145, '1 linha'),
  ),
  step(
    'Falha',
    'Se a inserção falhar, o catch chama rollback() e relança a exceção. Este caminho alternativo não chega ao assertEquals.',
    box(277, 116, 112, 'rollback'),
    text(277, 145, 'alteração desfeita'),
  ),
);

draw(
  'mvc',
  { exampleId: 'design-mvc' },
  'MVC no terminal • há uma cópia livre?',
  step(
    'Entrada',
    'A classe Consulta constrói Livro("Java", 0). O zero indica que não há exemplares livres.',
    box(64, 22, 108, 'Consulta'),
    line('M64 38v24l-5-6m5 6 5-6'),
  ),
  step(
    'Controlador',
    'Controle.consultar recebe o livro e pede seu título e sua disponibilidade. O controlador não decide quantas cópias são necessárias.',
    box(64, 80, 108, 'Controle'),
    line('M122 71h101l-6-5m6 5-6 5'),
    text(173, 52, 'pergunta'),
  ),
  step(
    'Modelo',
    'Livro.disponivel() compara 0 > 0 e retorna false. A regra só precisa da quantidade de cópias.',
    box(288, 80, 118, 'Livro'),
    text(288, 47, '0 > 0'),
    line('M223 89H122l6-5m-6 5 6 5'),
    text(173, 105, 'false'),
  ),
  step(
    'Visão',
    'O controlador chama Tela.mostrar com o título e false. A visão escolhe a frase negativa e a imprime no terminal.',
    line('M64 97v37h46l-5-5m5 5-5 5'),
    box(225, 134, 217, 'Java • Indisponível'),
  ),
);

draw(
  'ddd',
  { exampleId: 'design-ddd' },
  'Exemplar 17 • o que muda após uma retirada?',
  step(
    'Identidade',
    'new Codigo(17) identifica a mesma cópia física antes e depois da operação. O código é um objeto de valor.',
    line('M18 12h56v70H18q-7 0-7-7V19q0-7 7-7M21 12v70M24 67h50'),
    text(48, 42, '17'),
  ),
  step(
    'Estado inicial',
    'O campo privado emprestado começa em false. O exemplar está livre para o primeiro pedido.',
    box(133, 49, 90, 'livre'),
  ),
  step(
    'Retirada',
    'emprestar() verifica a condição e altera o campo para true. O número da cópia permanece 17.',
    line('M182 49h55l-6-6m6 6-6 6'),
    text(212, 20, 'emprestar()'),
    box(295, 49, 107, 'emprestado'),
  ),
  step(
    'Recusa',
    'A segunda chamada lança IllegalStateException com “Já saiu: 17”. A cópia permanece emprestada, sem registrar outra retirada.',
    line('M295 65v39q0 28-28 28H151q-27 0-27-25V85M115 85h18'),
    text(209, 111, 'Já saiu: 17'),
  ),
);

draw(
  '04-spring-di-arquitetura',
  { exampleId: 'spring-constructor-di-code' },
  'Spring MVC • como o endereço vira uma busca',
  step(
    'Rota',
    'O Spring combina /api/courses da classe com /{slug} do método. Para este GET, @PathVariable recebe a palavra java.',
    box(180, 20, 226, 'GET /api/courses/java'),
    line('M180 36v9'),
  ),
  step(
    'Controller',
    'CourseController recebe o serviço pelo construtor e passa o slug para findPublicBySlug. Um teste pode fornecer uma implementação de teste pelo mesmo construtor.',
    box(180, 60, 174, 'CourseController'),
    line('M180 75v9'),
  ),
  step(
    'Serviço',
    'CourseCatalogService devolve um Optional. O serviço procura o curso público. O controlador usa a presença do resultado para escolher o status.',
    box(180, 98, 198, 'CourseCatalogService'),
  ),
  step(
    'Resposta',
    'Com um curso, map chama ResponseEntity.ok. Com o Optional vazio, orElseGet constrói uma resposta sem corpo com status 404.',
    line('M180 114v8H74v6M180 122h106v6'),
    box(74, 142, 112, '200 · curso'),
    box(286, 142, 112, '404 · vazio'),
  ),
);

draw(
  'jpa-frontend-integration',
  { exampleId: 'spring-jpa-join-fetch' },
  'JPA • como duas tabelas formam um cartão',
  step(
    'Matrícula',
    'A consulta parte de Enrollment, com o apelido e. O filtro e.userId = :userId limita as matrículas à pessoa solicitada.',
    box(83, 21, 144, 'Enrollment e'),
    text(83, 50, 'id · progresso'),
  ),
  step(
    'Trilha',
    'JOIN e.track t segue o relacionamento mapeado. O apelido t dá acesso ao título e ao slug da trilha.',
    box(276, 21, 130, 'Track t'),
    text(276, 50, 'slug · título'),
    line('M158 21h49l-6-5m6 5-6 5'),
  ),
  step(
    'Projeção',
    'SELECT new reúne id, slug, título, aulas concluídas e data de atualização. Cada linha já fornece o necessário para construir um TrackProgressView.',
    line('M83 64v10l97 16 96-16V64'),
    box(180, 106, 173, 'TrackProgressView'),
  ),
  step(
    'Painel',
    'ORDER BY e.updatedAt DESC põe as atualizações mais recentes primeiro. O painel recebe uma lista sem precisar buscar uma trilha por matrícula.',
    line('M35 130v22h290v-22M45 138h27M45 144h51'),
    text(210, 141, 'mais recentes primeiro'),
  ),
);

draw(
  '06-integracao-cors-rfc9457',
  { exampleId: 'spring-problem-detail-code' },
  'Da falha de validação ao campo do formulário',
  step(
    'Exceção',
    'Uma entrada inválida pode gerar MethodArgumentNotValidException. O método handleValidation recebe a exceção e acessa os erros de campo.',
    text(180, 16, 'MethodArgumentNotValidException'),
    line('M180 28v12l-5-6m5 6 5-6'),
  ),
  step(
    'Problema',
    'ProblemDetail.forStatusAndDetail define o status 400 e explica o problema geral. setTitle atribui o título Validation Error.',
    line('M17 47h326v99H17zM18 79h324'),
    text(180, 63, '400 · Validation Error'),
  ),
  step(
    'Mapa de erros',
    'Para cada FieldError, getField fornece a chave e getDefaultMessage fornece a mensagem. Se uma chave aparecer duas vezes, o coletor conserva a primeira.',
    text(69, 111, 'fields'),
    line('M108 91h-6v42h6'),
    text(221, 101, 'campo → mensagem'),
  ),
  step(
    'Na tela',
    'setProperty inclui o mapa fields no problema. Por exemplo, a tela pode localizar fields.email para mostrar o aviso junto ao campo de e-mail.',
    text(221, 126, 'email → inválido'),
  ),
);

draw(
  'jvm',
  { exampleId: 'java-jvm-extra' },
  'Heap • duas listas apontam para o mesmo array',
  step(
    'Alocação',
    'cache.add(new byte[1024]) guarda na lista uma referência a um array. Os 1.024 bytes são o conteúdo, sem contar o custo dos objetos.',
    box(65, 29, 98, 'cache'),
    line('M116 29h61l35 33m-7-1 7 1-1-7'),
  ),
  step(
    'Cópia rasa',
    'new ArrayList<>(cache) cria uma segunda lista. As duas listas guardam referências ao mesmo byte[], sem duplicar os bytes.',
    box(65, 130, 98, 'copia'),
    line('M116 130h61l35-33m-7 1 7-1-1 7'),
  ),
  step(
    'Primeiro clear',
    'Após cache.clear(), cache.size() vale 0. A referência em copia continua válida. Por isso copia.get(0).length imprime 1024.',
    line('M220 44h126v72H220zM229 86h108M256 86v21M282 86v21M308 86v21M229 107h108'),
    text(283, 65, 'byte[1024]'),
  ),
  step(
    'Último clear',
    'copia.clear() remove a outra referência e a lista passa a ter tamanho 0. Sem referências alcançáveis, o array poderá ser coletado. A JVM decide quando.',
    line('M135 22l14 14m0-14-14 14M135 123l14 14m0-14-14 14'),
    text(109, 79, 'saída  0 · 1024 · 0'),
  ),
);

draw(
  '09-tdd-jvm-tuning-render',
  { exampleId: 'java-render-dockerfile-code' },
  'Docker • o que atravessa de um estágio para o outro?',
  step(
    'Construção',
    'O estágio builder usa a imagem com o JDK 21. O Maven Wrapper lê o pom.xml e compila o projeto dentro de /workspace.',
    line('M8 9h136v141H8zM9 43h134'),
    text(76, 26, 'JDK 21'),
    text(76, 65, 'src + Maven'),
  ),
  step(
    'Artefato',
    'clean package cria target/diario.jar neste projeto. O Dockerfile usa -DskipTests. Rode os testes em uma etapa anterior da entrega.',
    box(76, 110, 104, 'diario.jar'),
  ),
  step(
    'Transferência',
    'COPY --from=builder copia somente o JAR para a segunda imagem e muda seu nome. O diretório de fontes e o compilador ficam no primeiro estágio.',
    text(180, 86, 'COPY'),
    line('M131 110h98l-7-6m7 6-7 6'),
  ),
  step(
    'Execução',
    'A imagem com JRE 21 inicia /app/app.jar com o usuário orgplace. O limite do heap precisa deixar memória para o restante da JVM.',
    line('M216 9h136v141H216zM217 43h134'),
    text(284, 26, 'JRE 21'),
    text(284, 65, 'orgplace'),
    box(284, 110, 98, 'app.jar'),
  ),
);

draw(
  'projeto-diario',
  { exampleId: 'java-diario-test' },
  'DiarioTest • como três pedidos deixam só uma sessão',
  step(
    'Salvar 30',
    'O primeiro POST passa por @Valid. O serviço grava a sessão, e o teste verifica o status 201 e um id numérico.',
    box(70, 28, 116, 'POST · 30'),
    line('M131 28h84l-6-6m6 6-6 6'),
    text(172, 16, '201'),
  ),
  step(
    'Recusar zero',
    'O segundo POST falha na restrição @Min(1). A resposta é 400. O pedido não chega ao método que escreve no banco.',
    box(70, 80, 116, 'POST · 0'),
    text(172, 66, '400'),
    line('M131 80h60m7-6 12 12m0-12-12 12'),
  ),
  step(
    'Persistência',
    'No banco usado pelo teste há uma única sessão. A operação de leitura consulta as linhas em ordem de identificador.',
    line('M224 29c0-24 122-24 122 0s-122 24-122 0v89c0 24 122 24 122 0V29'),
    text(285, 74, '1 sessão'),
    text(285, 98, '30 min'),
  ),
  step(
    'Conferência',
    'GET /sessoes retorna 200. O teste verifica o tamanho da lista e o campo minutos do primeiro elemento. Assim também verifica se o zero ficou de fora.',
    box(70, 132, 116, 'GET · lista'),
    line('M225 132h-91l6-6m-6 6 6 6'),
    text(174, 119, '200'),
  ),
);

draw(
  'ws-servidor',
  { exampleId: 'java-ws-servidor-2' },
  'Servidor de eco • a volta de “oi”',
  step(
    'Conexão',
    'O cliente abre ws://127.0.0.1:8097/diario. O servidor registrou um TextWebSocketHandler nesse caminho.',
    box(63, 21, 103, 'Cliente'),
    box(295, 21, 109, '/diario'),
    line('M63 37v111M295 37v111'),
  ),
  step(
    'Envio',
    'A conexão está aberta. O cliente transmite oi e handleTextMessage recebe um TextMessage.',
    line('M64 68h229l-7-6m7 6-7 6'),
    text(180, 54, 'oi'),
  ),
  step(
    'Tratamento',
    'getPayload() extrai o texto. A expressão "Eco " + texto coloca um espaço entre o prefixo e a mensagem.',
    text(180, 91, '"Eco " + "oi"'),
  ),
  step(
    'Volta',
    'sessao.sendMessage devolve Eco oi pela sessão que enviou a mensagem. O remetente recebe a própria mensagem transformada.',
    line('M294 135H65l7-6m-7 6 7 6'),
    text(180, 119, 'Eco oi'),
  ),
);

draw(
  'ws-cliente',
  { exampleId: 'java-ws-cliente-0' },
  'Cliente • duas respostas na mesma conexão',
  step(
    'Um canal',
    'java Cliente.java 25 40 abre um único canal. O laço percorre os dois argumentos em ordem.',
    line('M20 21H340M20 139H340M20 16v10m320-10v10M20 134v10m320-10v10'),
    text(180, 10, 'cliente'),
    text(180, 151, 'servidor'),
  ),
  step(
    'Primeiro envio',
    'sendText("25", true).join() espera o envio terminar. Ainda falta receber o eco. A seta de descida representa somente a saída.',
    line('M35 22v115l-5-6m5 6 5-6'),
    text(59, 51, '25'),
  ),
  step(
    'Espera',
    'poll aguarda uma resposta na fila por até cinco segundos. Quando Eco 25 chega, o cliente imprime a resposta. Se o tempo acabar, ocorre TimeoutException.',
    line('M139 138V23l-5 6m5-6 5 6'),
    text(100, 106, 'Eco 25'),
  ),
  step(
    'Segundo envio',
    'Só depois da primeira resposta o laço envia 40. O cliente aguarda Eco 40 e encerra a conexão com o código 1000.',
    line('M209 22v115l-5-6m5 6 5-6M324 138V23l-5 6m5-6 5 6'),
    text(236, 51, '40'),
    text(279, 106, 'Eco 40'),
  ),
);

draw(
  'ws-confiabilidade',
  { exampleId: 'java-ws-confiabilidade-1' },
  'Uma mensagem inválida precisa fechar o canal?',
  step(
    'Regra',
    'A expressão exige de um a três dígitos e o primeiro de 1 a 9. O servidor valida o texto antes de chamar Integer.parseInt.',
    box(180, 20, 204, '[1-9][0-9]{0,2}'),
  ),
  step(
    '25 passa',
    'O texto 25 atende à regra. O servidor converte o valor para inteiro e responde OK 25.',
    box(53, 65, 58, '25'),
    line('M53 81v31l-5-6m5 6 5-6'),
    text(53, 132, 'OK 25'),
  ),
  step(
    '0 falha',
    'A mensagem 0 recebe ERRO minutos. O return encerra apenas a execução atual do método. O canal permanece aberto.',
    box(180, 65, 58, '0'),
    line('M180 81v31l-5-6m5 6 5-6'),
    text(180, 132, 'ERRO minutos'),
  ),
  step(
    '40 passa',
    'A mesma conexão recebe a próxima mensagem. A resposta OK 40 confirma que o erro anterior não encerrou a sessão.',
    box(307, 65, 58, '40'),
    line('M307 81v31l-5-6m5 6 5-6'),
    text(307, 132, 'OK 40'),
  ),
);

draw(
  'rn-rede',
  { exampleId: 'rn-options' },
  'CORS • a consulta que vem antes do POST',
  step(
    'Origens',
    'Na versão web, a página está em http://localhost:8081. A API está em http://127.0.0.1:8080. Host e porta diferentes já tornam as origens distintas.',
    box(80, 22, 148, 'localhost:8081'),
    box(273, 22, 160, '127.0.0.1:8080'),
  ),
  step(
    'Preflight',
    'Para este POST com Content-Type application/json, o navegador pergunta antes se o servidor permite a operação. O método dessa consulta é OPTIONS.',
    text(180, 54, 'OPTIONS /sessoes'),
    line('M30 68h300l-7-6m7 6-7 6'),
  ),
  step(
    'Permissão',
    'AcessoLocal permite a origem exata e os métodos e cabeçalhos configurados. O navegador confere os cabeçalhos de permissão recebidos.',
    text(180, 92, 'origem e método permitidos'),
    line('M330 105H30l7-6m-7 6 7 6'),
  ),
  step(
    'Pedido real',
    'Com a permissão, o navegador envia o POST. CORS é aplicado pelo navegador. No aplicativo nativo, verifique também se o dispositivo alcança o endereço da API.',
    text(180, 128, 'POST /sessoes'),
    line('M30 142h300l-7-6m7 6-7 6'),
  ),
);

draw(
  'rn-post',
  { exampleId: 'rn-client' },
  'salvar(30) • o que atravessa a rede?',
  step(
    'Argumento',
    'A função salvar recebe o número 30. O objeto abreviado { minutos } equivale a { minutos: 30 }.',
    box(70, 25, 116, 'salvar(30)'),
    line('M130 25h34l-5-5m5 5-5 5'),
  ),
  step(
    'JSON',
    'JSON.stringify transforma o objeto em texto. fetch envia o corpo no POST com Content-Type application/json.',
    box(253, 25, 164, '{"minutos":30}'),
    line('M253 41v15l-5-6m5 6 5-6'),
  ),
  step(
    'Resposta',
    'A API confirma a criação. Para o primeiro registro, o corpo pode conter o id 1 e a duração 30. resposta.json() lê esses dois números.',
    line('M12 62h336v39H12zM78 62v39'),
    text(45, 82, '201'),
    text(211, 82, '{"id":1,"minutos":30}'),
  ),
  step(
    'Verificação',
    'O cliente recebe um valor unknown. ehSessao verifica os campos numéricos em tempo de execução antes de devolver o objeto ao formulário.',
    line('M180 102v13l-5-5m5 5 5-5'),
    box(180, 134, 231, 'ehSessao(dado) → true'),
  ),
);

draw(
  'rn-lista',
  { exampleId: 'rn-app' },
  'Como uma linha chega à FlatList',
  step(
    'Dados',
    'listar() espera um array e verifica cada item. O exemplo tem um registro com id 1 e duração de 30 minutos.',
    text(80, 19, 'GET /sessoes'),
    box(80, 50, 144, '[ { … } ]'),
  ),
  step(
    'Estado',
    'setItens(dados) agenda uma atualização. Na próxima renderização, itens contém a lista recebida.',
    line('M80 66v22l-5-5m5 5 5-5'),
    box(80, 107, 144, 'setItens(dados)'),
  ),
  step(
    'Chave',
    'FlatList recebe data={itens}. keyExtractor converte o id numérico 1 em texto para identificar a linha nas atualizações.',
    line('M155 107h48l-6-6m6 6-6 6'),
    text(180, 87, '"1"'),
  ),
  step(
    'Linha',
    'renderItem usa item.id e item.minutos para desenhar a linha. O aplicativo mostra os dados que o servidor confirmou.',
    line('M212 7h138v146H212zM266 15h30M220 53h122M220 97h122M273 144h16'),
    text(281, 34, 'Diário'),
    text(281, 75, '#1 • 30 min'),
  ),
);

draw(
  'rn-diagnostico',
  { exampleId: 'rn-failures' },
  'Diagnóstico • o pedido recebeu uma resposta?',
  step(
    'Conexão',
    'Sem conexão, não existe código HTTP. Confira o processo da API, host e porta antes de investigar o formulário.',
    box(86, 22, 152, 'Houve resposta?'),
    line('M165 22h44l-6-6m6 6-6 6'),
    text(188, 10, 'não'),
    text(280, 23, 'ver rede'),
  ),
  step(
    '400',
    'Se houve resposta, leia o status. No teste com POST de zero, a rota existe, mas a validação dos minutos falha.',
    line('M38 38v104M38 62h49'),
    text(19, 48, 'sim'),
    box(119, 62, 60, '400'),
    text(249, 62, 'minutos inválidos'),
  ),
  step(
    '404',
    'GET /rota-inexistente chega ao servidor. A rota não é encontrada. Compare o caminho com o mapeamento do controlador.',
    line('M38 101h49'),
    box(119, 101, 60, '404'),
    text(249, 101, 'rota inexistente'),
  ),
  step(
    '200',
    'GET /sessoes com sucesso devolve a lista. Se a tela continuar vazia, confira o formato do JSON e se setItens foi chamado.',
    line('M38 142h49'),
    box(119, 142, 60, '200'),
    text(249, 142, 'ver JSON e tela'),
  ),
);

draw(
  'desafio-backend',
  { exampleId: 'diario-curl' },
  'CRUD • a vida da sessão 1',
  step(
    'Criar',
    'No banco vazio, POST /sessoes com 30 minutos cria uma sessão. Leia o id da resposta 201 antes de compor os próximos endereços.',
    box(60, 23, 98, 'POST'),
    line('M60 38v29l-6-6m6 6 6-6'),
    text(82, 54, '201'),
  ),
  step(
    'Consultar',
    'GET /sessoes/1 devolve 200 com o id 1 e a duração de 30 minutos. Uma leitura não modifica o estado.',
    box(60, 86, 101, '1 · 30 min'),
    text(60, 121, 'GET 200'),
  ),
  step(
    'Atualizar',
    'PUT /sessoes/1 troca a duração para 45. O id continua 1. Confira com GET /sessoes se a lista já reflete a mudança.',
    line('M113 86h68l-6-6m6 6-6 6'),
    text(147, 69, 'PUT'),
    box(236, 86, 104, '1 · 45 min'),
    text(236, 121, 'GET 200'),
  ),
  step(
    'Remover',
    'DELETE /sessoes/1 responde 204 sem corpo. Uma nova busca pelo id devolve 404. Um novo POST com zero ainda deve falhar com 400.',
    line('M291 86h31V26h-29l6-5m-6 5 6 5M315 79l14 14m0-14-14 14'),
    text(236, 26, 'DELETE 204'),
    text(181, 147, 'GET /sessoes/1 → 404'),
  ),
);

export function addDiagram(lesson: Lesson) {
  const diagram = diagrams[lesson.id];
  if (diagram) lesson.diagram = diagram;
}
