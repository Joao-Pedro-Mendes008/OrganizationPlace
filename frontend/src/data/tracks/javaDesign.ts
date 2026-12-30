import type { CodeExample, Lesson } from '../../types/domain.ts';
import type { LessonPrimer } from '../primers.ts';

function example(
  id: string,
  title: string,
  language: CodeExample['language'],
  description: string,
  usage: string,
  explanationSteps: string[],
  lines: [string, string][],
  expectedOutput: string,
): CodeExample {
  return {
    id,
    title,
    language,
    description,
    usage,
    explanationSteps,
    expectedOutput,
    code: lines.map(([source]) => source).join('\n'),
    lineGuide: lines.map(([, text], i) => [i + 1, text]),
  };
}
const common = {
  trackId: 'java-backend',
  moduleId: 'java-mod-2',
  order: 0,
  category: 'Implementação & Frameworks',
  estimatedMinutes: 30,
  expReward: 120,
} as const;

export const designPrimers: Record<string, LessonPrimer> = {
  'java-maven': {
    analogy:
      'Dois cozinheiros usam a mesma receita. O POM registra ingredientes e versões. Os plugins fazem o trabalho de preparar cada etapa.',
    glossary: [
      {
        term: 'POM',
        meaning: 'Project Object Model. Descrição do projeto que o Maven lê do arquivo pom.xml.',
      },
      {
        term: 'Artefato',
        meaning: 'Arquivo identificado por coordenadas, por exemplo o JAR produzido pelo seu projeto.',
      },
      { term: 'Plugin', meaning: 'Extensão que executa uma tarefa, como compilar arquivos ou rodar testes.' },
    ],
    commonMistake: 'Rodar mvn package dentro de src. Abra o terminal na pasta que contém o pom.xml.',
  },
  'java-mvc': {
    analogy:
      'Em um placar, o botão recebe o toque, uma regra soma os pontos válidos e o painel mostra o novo total. Trocar a cor do painel não muda a pontuação.',
    glossary: [
      {
        term: 'Model',
        meaning:
          'Estado e comportamento do problema. No Spring MVC, Model também é o nome do objeto que leva atributos à página.',
      },
      { term: 'View', meaning: 'Representação que a pessoa vê, como texto ou HTML.' },
      { term: 'Controller', meaning: 'Ponto de entrada que interpreta uma ação e coordena a resposta.' },
    ],
    commonMistake: 'Decidir no HTML se a meta foi atingida. Outra tela teria de repetir a mesma regra.',
  },
  'java-ddd': {
    analogy:
      'Uma biblioteca distingue o livro, o exemplar físico e o empréstimo. Dois exemplares do mesmo livro podem estar em situações diferentes.',
    glossary: [
      {
        term: 'Domínio',
        meaning: 'Atividade que o software ajuda a realizar, com seu vocabulário e suas regras.',
      },
      { term: 'Invariante', meaning: 'Condição que deve continuar verdadeira após toda operação concluída.' },
      {
        term: 'Agregado',
        meaning:
          'Conjunto de objetos cujas mudanças precisam preservar regras em conjunto. Um deles, a raiz, controla o acesso.',
      },
    ],
    commonMistake: 'Criar uma classe por tabela antes de descobrir o que o negócio permite ou proíbe.',
  },
};

export const maven: Lesson = {
  ...common,
  id: 'java-maven',
  title: 'Maven • do pom.xml ao arquivo JAR',
  summary: 'Monte um projeto com Java 21, acompanhe a compilação e execute a classe empacotada.',
  introduction: {
    question: 'Como outra pessoa consegue compilar seu projeto sem configurar sua IDE?',
    definition:
      'Apache Maven é uma ferramenta de automação de builds. Um build é a sequência de operações que transforma fontes em um programa distribuível. Você declara as características do projeto em XML e o Maven usa convenções para localizar fontes, resolver bibliotecas e chamar ferramentas do JDK.',
    example:
      'Ao clonar o diário de estudos, uma colega encontra o pom.xml. Um comando baixa os plugins necessários e cria o mesmo tipo de pacote que você usa.',
  },
  deepDiveSections: [
    {
      heading: 'Prepare uma pasta vazia',
      content:
        'Instale o JDK 21 e o Maven 3.9.x pelas páginas oficiais. Defina JAVA_HOME como a pasta do JDK e adicione as pastas bin do JDK e do Maven ao PATH, a lista de locais onde o terminal procura comandos. Reabra o terminal. Execute java -version, javac -version e mvn -v. Confira se os três apontam para Java 21. Crie uma pasta chamada diario e abra-a no editor.',
      keyTakeaways: [
        'Crie pom.xml na raiz e src/main/java/Main.java com as pastas intermediárias. O primeiro build precisa de internet.',
        'Em um projeto com Maven Wrapper, use ./mvnw no Linux ou macOS e .\\mvnw.cmd no PowerShell em lugar de mvn. O wrapper seleciona a versão do Maven do projeto.',
      ],
    },
    {
      heading: 'Como uma biblioteca chega à sua classe',
      content:
        'Uma dependência é código que seu programa usa. Dentro de project, a seção dependencies recebe um elemento dependency por biblioteca. groupId identifica o grupo, artifactId identifica o produto e version escolhe a versão. O Maven procura esses artefatos no cache local em .m2/repository e consulta repositórios como o Maven Central quando necessário. Bibliotecas trazidas por outra biblioteca são dependências transitivas.',
      keyTakeaways: [
        'A próxima aula usa JUnit. Com scope igual a test, o JUnit fica disponível para compilar e executar testes em src/test/java, fora do código principal.',
        'Use mvn dependency:tree para descobrir quem trouxe uma biblioteca. O import do Java apenas permite usar o nome curto de uma classe que já está disponível.',
      ],
    },
    {
      heading: 'O que acontece ao pedir package',
      content:
        'O ciclo padrão percorre fases em ordem. validate verifica o projeto, compile gera bytecode em target/classes, test executa testes e package monta o JAR. O objetivo compiler:compile é uma ação concreta de plugin associada à fase compile. Uma falha interrompe o processo. verify inclui verificações adicionais configuradas, e install ainda publica o artefato no repositório local.',
      keyTakeaways: [
        'clean é um ciclo separado que apaga os resultados anteriores de target. mvn clean package pede primeiro a limpeza e depois o empacotamento.',
        'O JAR comum contém classes e recursos do projeto. Dependências externas exigem um classpath adequado ou um plugin de empacotamento.',
      ],
    },
  ],
  codeExamples: [
    example(
      'design-pom',
      '1. pom.xml',
      'xml',
      'Crie este arquivo na raiz de diario. Em XML as etiquetas delimitam elementos e uma barra antes do nome fecha cada elemento.',
      'Use este POM para um programa de terminal sem bibliotecas externas.',
      [
        'O Maven combina as coordenadas com as convenções de diretório.',
        'A propriedade release orienta o compilador a aceitar a linguagem e a API do Java 21.',
      ],
      [
        [
          '<project xmlns="http://maven.apache.org/POM/4.0.0">',
          'project envolve todo o documento. xmlns identifica o vocabulário XML do Maven.',
        ],
        [
          '  <modelVersion>4.0.0</modelVersion>',
          'Versão do formato do POM. A versão do seu aplicativo aparece mais abaixo.',
        ],
        [
          '  <groupId>br.estudo</groupId>',
          'Agrupa artefatos da mesma organização. É comum usar o domínio invertido.',
        ],
        ['  <artifactId>diario</artifactId>', 'Nome usado como base para o arquivo gerado.'],
        [
          '  <version>1.0</version>',
          'Identifica esta versão do diário. Com o tipo padrão jar, o nome será diario-1.0.jar.',
        ],
        ['  <properties>', 'Abre o conjunto de propriedades reutilizáveis.'],
        [
          '    <maven.compiler.release>21</maven.compiler.release>',
          'O plugin do compilador passa --release 21 ao javac. Um JDK antigo falha nessa etapa.',
        ],
        ['  </properties>', 'Encerra as propriedades antes de configurar o build.'],
        ['  <build><plugins><plugin>', 'Abre a configuração de um plugin que executa tarefas de construção.'],
        ['    <groupId>org.apache.maven.plugins</groupId>', 'Identifica o grupo dos plugins oficiais.'],
        [
          '    <artifactId>maven-compiler-plugin</artifactId>',
          'Seleciona a extensão responsável pela compilação.',
        ],
        [
          '    <version>3.13.0</version>',
          'Fixa a versão do plugin para evitar diferenças entre instalações.',
        ],
        ['  </plugin></plugins></build>', 'Fecha os três níveis na ordem inversa da abertura.'],
        ['</project>', 'Fim do arquivo de configuração. Salve antes de executar o Maven.'],
      ],
      'Ao executar mvn validate na raiz, procure BUILD SUCCESS no final do relatório.',
    ),
    example(
      'design-main',
      '2. src/main/java/Main.java',
      'java',
      'Crie a classe no caminho indicado. As letras maiúsculas do nome do arquivo importam.',
      'Separe a lógica da aplicação do arquivo que configura o build.',
      [
        'O Maven compila a classe ao empacotar o projeto.',
        'A JVM só chama o método main quando você executa a classe no próximo passo.',
      ],
      [
        [
          'public class Main {',
          'Declara a classe pública Main no pacote sem nome, suficiente para esta experiência curta.',
        ],
        [
          '    public static void main(String[] args) {',
          'A JVM chama este método sem construir um objeto. args recebe argumentos do terminal.',
        ],
        [
          '        System.out.println("Diario pronto");',
          'Envia o texto e uma quebra de linha à saída padrão.',
        ],
        ['    }', 'Finaliza a execução do método.'],
        ['}', 'Fecha a classe que se tornará Main.class.'],
      ],
      'Diario pronto',
    ),
    example(
      'design-build',
      '3. Terminal na pasta diario',
      'bash',
      'Execute cada linha separadamente. Se uma falhar, resolva o erro antes de seguir.',
      'Confirme que o programa roda a partir do JAR até fora da IDE.',
      [
        'O relatório de build termina indicando sucesso ou a primeira etapa que falhou.',
        'A segunda linha pede à JVM que procure Main no arquivo indicado.',
      ],
      [
        [
          'mvn clean package',
          'Limpa target, compila e monta o pacote. Sem testes cadastrados, nenhum comportamento é verificado.',
        ],
        [
          'java -cp target/diario-1.0.jar Main',
          '-cp define o caminho das classes. Main indica qual classe iniciar. java -jar exigiria um manifesto com a classe de entrada.',
        ],
      ],
      'Trechos esperados, em ordem\n[INFO] BUILD SUCCESS\nDiario pronto',
    ),
  ],
  practice: {
    prompt:
      'Altere a versão do projeto para 1.1 e a mensagem para Revisao. Gere o novo pacote e execute-o. Por que o caminho anterior falha?',
    hint: 'Edite a versão próxima a diario. Mantenha a versão do plugin.',
    solution:
      'Use <version>1.1</version> abaixo de artifactId diario e System.out.println("Revisao"); em Main. Rode mvn clean package e java -cp target/diario-1.1.jar Main. A saída é Revisao. clean removeu o JAR 1.0.',
  },
  review: {
    question: 'Por que mvn compile pode passar mesmo que um teste esteja errado?',
    answer:
      'compile prepara as classes principais. A compilação e a execução dos testes acontecem depois dela.',
  },
  proTips: [
    'Em caso de “release version 21 not supported”, verifique o JDK em mvn -v antes de editar o POM.',
  ],
  officialDocs: [
    { provider: 'Apache Maven', title: 'Instalação', url: 'https://maven.apache.org/install.html' },
    {
      provider: 'Apache Maven',
      title: 'Ciclo de vida do build',
      url: 'https://maven.apache.org/guides/introduction/introduction-to-the-lifecycle.html',
    },
  ],
  challenge: {
    id: 'challenge:java-maven',
    expReward: 250,
    prompt: 'Você quer apagar os resultados antigos, rodar os testes e criar o JAR. Qual comando usar?',
    codeContext: 'diario/pom.xml',
    correctOptionId: 'b',
    options: [
      { id: 'a', text: 'mvn clean', explanation: 'clean apaga os resultados anteriores e termina.' },
      {
        id: 'b',
        text: 'mvn clean package',
        explanation: 'A limpeza precede o ciclo que passa por test e chega a package.',
      },
      {
        id: 'c',
        text: 'mvn compile',
        explanation: 'Compila o código principal e para antes dos testes e do pacote.',
      },
    ],
  },
};

export const mvc: Lesson = {
  ...common,
  id: 'java-mvc',
  title: 'Arquitetura MVC • modelo, visão e controlador',
  summary: 'Siga uma consulta de disponibilidade desde a entrada do usuário até a resposta exibida na tela.',
  introduction: {
    question: 'Quem decide se o livro está disponível e quem escolhe como mostrar a resposta?',
    definition:
      'MVC significa Model, View e Controller. É um padrão de organização de aplicações com interface. O modelo representa o estado e as regras. A visão apresenta informações. O controlador interpreta a entrada, aciona o comportamento adequado e encaminha o resultado para apresentação.',
    example:
      'Ao pesquisar um livro, você digita um título. O controlador interpreta a busca, o modelo informa a disponibilidade e a visão monta a mensagem. O mesmo resultado pode aparecer em uma página ou no terminal.',
  },
  deepDiveSections: [
    {
      heading: 'Uma pergunta, três responsabilidades',
      content:
        'Imagine que a biblioteca tenha dois exemplares, ambos emprestados. A regra de disponibilidade pergunta se a quantidade livre é maior que zero. O modelo pode responder a isso sem saber se há uma tela. A visão transforma true ou false em uma frase. O controlador recebe os dados da consulta e escolhe a operação a chamar.',
      keyTakeaways: [
        'Para mudar o texto de “Indisponível” para “Na fila”, altere a visão. Para reservar a última cópia para consulta local, altere a regra no modelo.',
      ],
    },
    {
      heading: 'Como o Spring MVC encontra o método certo',
      content:
        'No servidor, o navegador envia uma requisição HTTP. O DispatcherServlet é o componente de entrada do Spring MVC. Ele consulta os mapeamentos cadastrados e encaminha a chamada ao método compatível com a rota e o verbo HTTP. Em um controlador de páginas, esse método coloca dados em um Model e devolve o nome de uma visão. Um mecanismo de templates combina os dados com um arquivo HTML.',
      keyTakeaways: [
        'Uma classe marcada com @Controller pode retornar "livros" para selecionar a página. Com @RestController o retorno normalmente é escrito no corpo da resposta. Se o conversor JSON estiver configurado, um objeto pode virar JSON para uma tela React Native.',
      ],
    },
    {
      heading: 'Onde entram serviço e repositório?',
      content:
        'MVC descreve a interação com a interface. Já a divisão em camadas também organiza o trabalho interno. Um serviço coordena um caso de uso como consultar um exemplar. Um repositório oferece operações de busca e armazenamento e esconde detalhes de SQL. O controlador pode chamar o serviço, que busca o exemplar e pede ao modelo a decisão. O sentido da resposta é o inverso.',
      keyTakeaways: [
        'O pequeno programa abaixo recebe os dados prontos. Ao conectar um banco, mova a busca para um repositório e mantenha a regra no modelo.',
      ],
    },
  ],
  codeExamples: [
    example(
      'design-mvc',
      'Consulta.java • uma consulta no terminal',
      'java',
      'Salve como Consulta.java em uma pasta vazia. Execute java Consulta.java com o JDK 21. Os tipos auxiliares ficam no mesmo arquivo, todos sem public.',
      'Use o terminal para testar o desenho MVC sem precisar instalar o Spring.',
      [
        'A JVM inicia main. O exemplo simula o resultado de uma busca com zero exemplares livres.',
        'O controlador pergunta ao modelo se há estoque e passa o resultado para a visão. Somente a visão escolhe as palavras.',
      ],
      [
        [
          'class Consulta {',
          'O lançador java Consulta.java procura a entrada na primeira classe do arquivo.',
        ],
        [
          '    public static void main(String[] args) {',
          'O método recebe os argumentos da linha de comando. Aqui os dados estão escritos no exemplo.',
        ],
        [
          '        Livro livro = new Livro("Java", 0);',
          'new chama o construtor do record. Os campos recebem o título e o número de exemplares livres.',
        ],
        [
          '        Controle.consultar(livro);',
          'Entrega uma referência ao livro ao método estático do controlador.',
        ],
        ['    }', 'O programa termina ao retornar da consulta.'],
        ['}', 'Termina a classe de entrada. As próximas declarações definem os colaboradores.'],
        [
          'record Livro(String titulo, int livres) {',
          'O record cria os acessores titulo() e livres(). É o modelo de leitura deste exemplo.',
        ],
        [
          '    boolean disponivel() { return livres > 0; }',
          'A comparação devolve false para zero. O resultado é lógico, sem mensagens de tela.',
        ],
        ['}', 'Encerra a definição do modelo.'],
        ['class Controle {', 'O controlador liga a ação de consultar à apresentação.'],
        [
          '    static void consultar(Livro livro) {',
          'O parâmetro livro recebe a referência enviada por main. void indica que o método não devolve valor.',
        ],
        [
          '        Tela.mostrar(livro.titulo(), livro.disponivel());',
          'Java avalia os argumentos da esquerda para a direita e chama mostrar com "Java" e false.',
        ],
        ['    }', 'Após mostrar o resultado, a execução volta para main.'],
        ['}', 'Fecha o controlador.'],
        ['class Tela {', 'A visão conhece o formato de saída do terminal.'],
        [
          '    static void mostrar(String nome, boolean livre) {',
          'Recebe somente os dois valores que precisa apresentar.',
        ],
        [
          '        String texto = livre ? "Disponível" : "Indisponível";',
          'O operador ternário escolhe o texto antes de dois-pontos se livre for true e o outro se for false.',
        ],
        [
          '        System.out.println(nome + " • " + texto);',
          'Concatena os textos e escreve uma linha no terminal.',
        ],
        ['    }', 'Devolve o controle ao método consultar.'],
        ['}', 'Encerra a visão.'],
      ],
      'Java • Indisponível',
    ),
    example(
      'design-mvc-web',
      'A mesma consulta como rota Spring MVC',
      'java',
      'Trecho para uma aplicação Spring Boot com Spring Web e Thymeleaf. Coloque a classe no pacote da aplicação com o record Livro do exemplo anterior. Importe Controller de org.springframework.stereotype, Model de org.springframework.ui e GetMapping de org.springframework.web.bind.annotation.',
      'Escolha esta variante quando o próprio servidor entrega a página HTML.',
      [
        'Crie src/main/resources/templates/livros.html contendo <p th:text="${titulo}"></p>. O Thymeleaf avalia a expressão usando os atributos do Model.',
        'Inicie a aplicação, abra /livros e compare o nome do arquivo com a string devolvida pelo método.',
      ],
      [
        ['@Controller', 'Registra a classe como componente que atende requisições de páginas.'],
        ['class PaginaLivros {', 'Agrupa as rotas relacionadas a livros.'],
        ['    @GetMapping("/livros")', 'Liga o verbo GET e o caminho /livros ao método abaixo.'],
        [
          '    String listar(Model model) {',
          'O Spring fornece um recipiente de atributos para a visão desta requisição.',
        ],
        [
          '        Livro livro = new Livro("Java", 1);',
          'O objeto de domínio contém dados. Em um projeto maior um serviço forneceria esse livro.',
        ],
        [
          '        model.addAttribute("titulo", livro.titulo());',
          'Armazena "Java" sob a chave titulo, a mesma usada em th:text.',
        ],
        [
          '        return "livros";',
          'O resolvedor de visões procura o template livros.html. O navegador recebe o HTML gerado.',
        ],
        ['    }', 'O Spring assume novamente o processamento da resposta.'],
        ['}', 'Fecha o controlador de páginas.'],
      ],
      'GET /livros → HTTP 200\n<p>Java</p>',
    ),
  ],
  practice: {
    prompt:
      'No primeiro programa, reserve uma cópia para uso interno. Com uma cópia livre a tela deve mostrar “Na fila”. Com duas deve mostrar “Disponível”.',
    hint: 'Use uma comparação no modelo e altere apenas a frase negativa da visão.',
    solution:
      'Em Livro, escreva return livres > 1;. Na Tela, troque "Indisponível" por "Na fila". Execute java Consulta.java com 1 e depois 2 no construtor. O controlador permanece igual.',
  },
  review: {
    question: 'O objeto Model do Spring precisa conter todas as regras de negócio?',
    answer:
      'Ele carrega atributos para a visão. A regra de disponibilidade continua na classe do domínio, que pode ser usada também por outra interface.',
  },
  proTips: [
    'Se a rota retorna 404, confira verbo, caminho e pacote do controlador. Se a rota é encontrada e o template falha, verifique o nome retornado e a pasta templates.',
  ],
  officialDocs: [
    {
      title: 'Controladores anotados',
      provider: 'Spring Framework',
      url: 'https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller.html',
    },
    {
      title: 'Como servir uma página com Spring MVC',
      provider: 'Spring Guides',
      url: 'https://spring.io/guides/gs/serving-web-content',
    },
  ],
  challenge: {
    id: 'challenge:java-mvc',
    expReward: 250,
    prompt:
      'A biblioteca muda a regra e exige ao menos duas cópias livres. Em qual método do programa de terminal você altera a decisão?',
    codeContext: 'Controle → Livro → Tela',
    correctOptionId: 'a',
    options: [
      {
        id: 'a',
        text: 'Livro.disponivel()',
        explanation: 'O modelo centraliza a decisão e qualquer interface recebe o mesmo resultado.',
      },
      {
        id: 'b',
        text: 'Tela.mostrar()',
        explanation: 'A tela recebe apenas um booleano. Ela nem conhece a quantidade.',
      },
      { id: 'c', text: 'System.out.println()', explanation: 'Essa chamada escreve a frase pronta.' },
    ],
  },
};

export const ddd: Lesson = {
  ...common,
  id: 'java-ddd',
  title: 'DDD • como modelar regras de negócio em Java',
  summary:
    'Transforme uma conversa com a biblioteca em código que impeça dois empréstimos simultâneos do mesmo exemplar.',
  introduction: {
    question: 'O que significa Domain-Driven Design?',
    definition:
      'DDD é uma abordagem de desenvolvimento orientada pelo domínio. A equipe aprende com as pessoas que realizam o trabalho, escolhe termos precisos com elas e usa esses termos no modelo, nas operações do código e nos testes. O modelo evolui quando a equipe descobre uma regra ou uma distinção nova.',
    example:
      'A bibliotecária diz “Posso emprestar duas cópias de Java, mas a cópia 17 só pode estar com uma pessoa”. Essa frase revela uma identidade, uma ação e uma regra que devemos proteger.',
  },
  deepDiveSections: [
    {
      heading: 'Estratégia • a mesma palavra pode mudar de sentido',
      content:
        'A linguagem ubíqua é o vocabulário compartilhado dentro de uma fronteira de significado chamada contexto delimitado. No Catálogo, Livro representa uma obra com título e autor. Em Circulação, o que se empresta é um Exemplar com número de patrimônio. Uma correção ortográfica no título não deve encerrar um empréstimo.',
      keyTakeaways: [
        'Pergunte qual dado identifica a coisa e quais mudanças ela pode sofrer. Os dois contextos podem morar em pacotes do mesmo programa. DDD não exige microsserviços.',
      ],
    },
    {
      heading: 'Tática • o que comparar e o que proteger',
      content:
        'Uma entidade conserva a identidade enquanto seu estado muda. A cópia 17 permanece a mesma após ser devolvida. Um objeto de valor é definido pelos dados que contém. Dois códigos com o mesmo número são equivalentes. Um record com um número imutável é uma boa representação para esse código. O agregado reúne o que precisa mudar de forma consistente. Neste exemplo, Exemplar é a raiz e controla seu próprio estado.',
      keyTakeaways: [
        'Prefira emprestar() e devolver() a um campo público ou a um método genérico setEmprestado. Assim, qualquer chamador passa pelas mesmas verificações.',
      ],
    },
    {
      heading: 'Do pedido à persistência',
      content:
        'O controlador recebe o número, um serviço de aplicação pede ao repositório o exemplar e chama emprestar(). Se a operação funcionar, o serviço salva a mudança. O código abaixo protege um objeto em memória. Dois pedidos concorrentes podem carregar cópias diferentes desse objeto. Em um banco, uma transação com verificação de versão ou uma atualização condicional deve garantir que somente um pedido seja aceito.',
      keyTakeaways: [
        'Uma atualização com condição “emprestado = false” deve afetar uma linha. Se afetar zero, consulte novamente o estado antes de responder.',
        'Use o vocabulário do domínio para explicar conflitos. Uma API pode responder 409 quando o exemplar já saiu.',
      ],
    },
  ],
  codeExamples: [
    example(
      'design-ddd',
      'Circulacao.java • a regra dentro da entidade',
      'java',
      'Crie Circulacao.java e rode java Circulacao.java com o JDK 21. O segundo pedido é intencional. Observe em qual ponto ele para.',
      'Use um método de domínio quando uma mudança só puder ocorrer em condições específicas.',
      [
        'A primeira chamada verifica o estado antes de marcá-lo. A segunda encontra a mesma instância já emprestada.',
        'A exceção interrompe a segunda operação. O bloco catch traduz a recusa para uma mensagem na interface.',
      ],
      [
        ['class Circulacao {', 'Classe de entrada para simular dois pedidos sobre a mesma cópia.'],
        [
          '    public static void main(String[] args) {',
          'O lançador do Java começa a execução neste método.',
        ],
        [
          '        Exemplar copia = new Exemplar(new Codigo(17));',
          'Primeiro cria o valor Codigo. Depois fornece esse valor ao construtor da entidade.',
        ],
        [
          '        copia.emprestar();',
          'Na primeira passagem, o campo emprestado vale false. O método o muda para true.',
        ],
        ['        try {', 'Delimita a operação que pode falhar de maneira prevista.'],
        [
          '            copia.emprestar();',
          'A referência continua apontando para a cópia 17. Desta vez o método lança uma exceção.',
        ],
        [
          '        } catch (IllegalStateException erro) {',
          'Intercepta apenas o tipo de falha que indica um estado incompatível com a operação.',
        ],
        [
          '            System.out.println(erro.getMessage());',
          'Exibe a mensagem construída na entidade. Em uma API o controlador poderia convertê-la em resposta HTTP.',
        ],
        ['        }', 'Finaliza o tratamento. A cópia permanece emprestada.'],
        ['    }', 'Encerra o método de entrada.'],
        ['}', 'Fecha a classe que simula a aplicação.'],
        [
          'record Codigo(int numero) {}',
          'Gera o construtor, numero(), equals e hashCode com base no inteiro. Dois Codigo(17) representam o mesmo valor.',
        ],
        ['class Exemplar {', 'Define uma entidade com identidade e estado mutável.'],
        [
          '    private final Codigo codigo;',
          'private restringe o acesso e final impede trocar a referência após a construção.',
        ],
        [
          '    private boolean emprestado;',
          'Um campo boolean de instância começa em false. Somente a classe pode alterá-lo diretamente.',
        ],
        [
          '    Exemplar(Codigo codigo) { this.codigo = codigo; }',
          'this.codigo é o campo da nova instância. À direita está o parâmetro recebido.',
        ],
        ['    void emprestar() {', 'Nomeia a intenção de negócio. O chamador não precisa manipular o campo.'],
        ['        if (emprestado) {', 'Quando true, uma nova retirada violaria a regra da biblioteca.'],
        [
          '            throw new IllegalStateException("Já saiu: " + codigo.numero());',
          'Monta a mensagem com o número e interrompe a execução antes da atribuição seguinte.',
        ],
        ['        }', 'O caminho normal continua apenas se a cópia estiver livre.'],
        ['        emprestado = true;', 'Registra a mudança de estado depois da validação.'],
        ['    }', 'Devolve o controle a quem solicitou o empréstimo.'],
        ['}', 'Encerra a entidade.'],
      ],
      'Já saiu: 17',
    ),
    example(
      'design-ddd-value',
      'Comparar.java • igualdade de valores',
      'java',
      'Salve o programa em outra pasta e execute java Comparar.java. Experimente alterar apenas o segundo número.',
      'Compare códigos recebidos por caminhos diferentes, por exemplo o leitor de barras e o formulário.',
      [
        'As duas construções criam referências distintas.',
        'O record implementa equals comparando os componentes. O resultado depende do número.',
      ],
      [
        ['class Comparar {', 'Declara a classe que executa a comparação.'],
        ['    public static void main(String[] args) {', 'Ponto de entrada do programa.'],
        ['        Codigo lido = new Codigo(17);', 'Representa o código lido na etiqueta.'],
        ['        Codigo digitado = new Codigo(17);', 'Representa um segundo objeto criado pelo formulário.'],
        [
          '        System.out.println(lido == digitado);',
          'Para objetos, == verifica se as referências apontam para a mesma instância. Aqui imprime false.',
        ],
        [
          '        System.out.println(lido.equals(digitado));',
          'equals do record compara os números. Como ambos são 17, imprime true.',
        ],
        ['    }', 'Finaliza as duas medições.'],
        ['}', 'Encerra a classe de entrada.'],
        ['record Codigo(int numero) {}', 'Define o tipo imutável com um componente inteiro.'],
      ],
      'false\ntrue',
    ),
  ],
  practice: {
    prompt:
      'Crie devolver() para recusar a devolução de uma cópia já livre. Faça a sequência emprestar, devolver, devolver e mostre a mensagem da última chamada.',
    hint: 'Inverta a condição de emprestar com ! e só mude o estado se a cópia estiver emprestada.',
    solution:
      'Dentro de Exemplar adicione void devolver() { if (!emprestado) throw new IllegalStateException("Já estava livre"); emprestado = false; }. Após a primeira chamada a emprestar ponha copia.devolver();. Dentro do try troque a segunda retirada por copia.devolver();. A saída deve ser Já estava livre.',
  },
  review: {
    question: 'Por que o título de um livro não serve como identidade de um exemplar?',
    answer:
      'Duas cópias físicas têm o mesmo título e podem ter estados diferentes. Cada uma recebe seu próprio código de patrimônio.',
  },
  proTips: [
    'Comece com exemplos concretos de ações permitidas e recusadas. Para um cadastro simples, use apenas os conceitos que ajudam a explicar regras reais.',
  ],
  officialDocs: [
    {
      provider: 'Martin Fowler',
      title: 'Domain-Driven Design',
      url: 'https://martinfowler.com/bliki/DomainDrivenDesign.html',
    },
    {
      provider: 'Martin Fowler',
      title: 'Bounded Context',
      url: 'https://martinfowler.com/bliki/BoundedContext.html',
    },
  ],
  challenge: {
    id: 'challenge:java-ddd',
    expReward: 250,
    prompt:
      'O catálogo tem duas cópias do mesmo título. A cópia 17 saiu e a 18 permanece na estante. Qual modelo preserva essa diferença?',
    codeContext: 'Exemplar 17 → emprestado\nExemplar 18 → livre',
    correctOptionId: 'c',
    options: [
      {
        id: 'a',
        text: 'Um único booleano no título',
        explanation: 'Um campo único não representa dois estados simultâneos.',
      },
      {
        id: 'b',
        text: 'Um aviso desenhado apenas na tela',
        explanation: 'Outra interface poderia ignorar o aviso e executar uma retirada inválida.',
      },
      {
        id: 'c',
        text: 'Um Exemplar por código com a operação emprestar()',
        explanation: 'Cada cópia preserva sua identidade e valida a própria mudança de estado.',
      },
    ],
  },
};
