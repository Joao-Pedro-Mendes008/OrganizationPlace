import { addDiagram } from './javaDiagrams.ts';
import { maven, mvc, ddd } from './javaDesign.ts';
import { addJavaGuide } from './javaGuides.ts';
import { socketModule } from './javaWebSockets.ts';
import { mobileModule } from './javaMobile.ts';
import { firstSteps, objects, dataStructures, functional, applications, engineering, advanced } from './javaLabs.ts';
import { javaProject } from './javaProject.ts';
import type { Track, TrackModule } from '../../types/domain.ts';

const modules: TrackModule[] = [
  // =========================================================================
  // MÓDULO 1 — INICIANTE
  // =========================================================================
  {
    id: 'java-mod-1',
    order: 1,
    level: 'Iniciante',
    title: 'Módulo 1: Fundamentos do Java (Do Zero à POO Moderna)',
    description:
      'Do primeiro programa no terminal até métodos, classes, interfaces, records, coleções e exceções.',
    lessons: [
      ...firstSteps,
      {
        id: 'java-01-sintaxe-tipos-memoria',
        trackId: 'java-backend',
        moduleId: 'java-mod-1',
        order: 0,
        title: 'Valores, referências e memória • cálculo com BigDecimal',
        category: 'Fundamentos',
        estimatedMinutes: 20,
        expReward: 120,
        summary:
          'Calcule o preço final de uma compra e entenda por que a forma de representar o valor muda o resultado.',
        deepDiveSections: [
          {
            heading: 'Faça a conta antes de executar',
            content: 'Para subtotal 100.00 e plano PRO, o switch escolhe 0.08. multiply produz o desconto 8.0000 e subtract deixa 92.0000. setScale(2, HALF_EVEN) conserva duas casas e, em empate, escolhe o vizinho de último dígito par. compareTo compara valor numérico, enquanto equals também leva em conta a escala.',
            keyTakeaways: ['Em jshell, digite new java.math.BigDecimal("2.345").setScale(2, java.math.RoundingMode.HALF_EVEN). Confira 2.34 e repita com 2.355 para obter 2.36.'],
          },
          {
            heading: 'Tipos Primitivos, Wrappers e Como a Memória Funciona',
            content:
              'Cada chamada tem um quadro de pilha para variáveis locais e resultados intermediários. Objetos e arrays pertencem ao heap no modelo da JVM. Um primitivo também pode ser campo de um objeto. Uma referência pode ser null. Wrappers como Integer permitem usar números em coleções, mas converter um Integer nulo em int lança NullPointerException. Para dinheiro, prefira centavos inteiros ou BigDecimal construído de texto e defina uma política de arredondamento.',
            keyTakeaways: [
              'Para comparar conteúdo de texto use Objects.equals(a, b), inclusive se houver null. Em referências, == testa identidade.',
              'Use `StringBuilder` ao concatenar texto dentro de loops para evitar alocar centenas de `String` imutáveis na Heap.',
              'Para dinheiro e impostos, use `new BigDecimal("19.90")` com `RoundingMode.HALF_EVEN`.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'java-basics-money-code',
            title: 'Cálculo Financeiro Preciso e Controle de Fluxo Moderno (Switch Expression)',
            language: 'java',
            description: 'Exemplo introdutório com padrões de mercado: BigDecimal, switch expression do Java 21 e validação de entrada.',
            code: `package br.estudo.java.basics;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Objects;

public final class InvoiceCalculator {

    public static BigDecimal calculateFinalTotal(BigDecimal subtotal, String planTier) {
        Objects.requireNonNull(subtotal, "subtotal não pode ser nulo");
        if (subtotal.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("subtotal não pode ser negativo");
        }

        // Switch expression (Java 14+): exaustivo e sem risco de fall-through acidental
        BigDecimal discountRate = switch (planTier == null ? "" : planTier.toUpperCase(java.util.Locale.ROOT)) {
            case "ENTERPRISE" -> new BigDecimal("0.15");
            case "PRO" -> new BigDecimal("0.08");
            default -> BigDecimal.ZERO;
        };

        BigDecimal discount = subtotal.multiply(discountRate);
        return subtotal.subtract(discount).setScale(2, RoundingMode.HALF_EVEN);
    }
}`,
            securityTip: 'Sempre valide pré-condições (`requireNonNull`, valores negativos) na borda dos métodos — falhar cedo (Fail-Fast) evita corrupção silenciosa de estado.',
          },
        ],
        proTips: [
          'Prefira `var` apenas quando o tipo à direita for óbvio (`var items = new ArrayList<String>()`), preservando legibilidade em Code Reviews.',
        ],
        officialDocs: [
          {
            title: 'Oracle Java Tutorials — Primitive Data Types & Variables',
            url: 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/datatypes.html',
            provider: 'Oracle Docs',
          },
        ],
        challenge: {
          id: 'challenge:java-01',
          prompt: 'Por que preferir new BigDecimal("10.50") a double quando se exige representação decimal exata?',
          codeContext: 'double total = 0.1 + 0.2; // 0.30000000000000004',
          options: [
            {
              id: 'a',
              text: 'Porque o texto preserva os dígitos decimais fornecidos e algumas frações ficam aproximadas em double.',
              explanation: 'Correto! `BigDecimal` construído a partir de String preserva o valor decimal de entrada. Divisões podem exigir arredondamento.',
            },
            {
              id: 'b',
              text: 'Porque `double` não aceita números maiores que 1000.',
              explanation: 'Incorreto: `double` tem grande alcance, o problema é precisão decimal.',
            },
            {
              id: 'c',
              text: 'Porque `BigDecimal` desativa o Garbage Collector.',
              explanation: 'BigDecimal representa números. A coleta de objetos sem uso continua sendo administrada pela JVM.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
      ...objects,
      {
        id: 'java-02-poo-records-sealed',
        trackId: 'java-backend',
        moduleId: 'java-mod-1',
        order: 0,
        title: 'POO Profissional: Encapsulamento, Interfaces, Records e Sealed Classes',
        category: 'Fundamentos',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Modele aprovação, recusa e revisão de pagamentos. Veja como o compilador ajuda a tratar cada resultado.',
        deepDiveSections: [
          {
            heading: 'Teste a imutabilidade superficial',
            content: 'O compilador gera um acessor com o nome de cada componente. Um record Turma(List<String> nomes) guarda a referência da lista recebida. Se outra parte adicionar nomes, o conteúdo observado muda. No construtor compacto escreva Turma { nomes = List.copyOf(nomes); } para tirar uma cópia não modificável. Os elementos ainda são compartilhados.',
            keyTakeaways: ['Adicione um quarto resultado ao permits e declare o record correspondente. Recompile sem alterar o switch. Para corrigir a falha de cobertura acrescente o novo case.'],
          },
          {
            heading: 'Composição, Polimorfismo e Modelagem Imutável no Java 21',
            content:
              'A classe Pedido da aula de tarifas usa composição porque guarda uma Tarifa e delega o cálculo a ela. Aqui o objetivo muda. Queremos representar alternativas de resposta. Um record fornece equals para comparar componentes, hashCode para organizar valores em tabelas de dispersão e toString para descrever o registro como texto. A interface selada reúne as alternativas em um único tipo.',
            keyTakeaways: [
              'final impede reatribuir o campo. Se o campo apontar para uma lista que outras pessoas ainda conseguem editar, os dados podem mudar.',
              'Um construtor compacto verifica as regras antes de guardar os dados. Por exemplo, uma aprovação precisa ter um identificador preenchido.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'java-records-sealed-code',
            title: 'Domínio Modelado com Sealed Interface, Records e Pattern Matching (Java 21)',
            language: 'java',
            description: 'Evita hierarquias frágeis e garante que o compilador valide todos os cenários de retorno de pagamento.',
            code: `package br.estudo.java.oop;

import java.math.BigDecimal;

public sealed interface PaymentResult
        permits PaymentResult.Approved, PaymentResult.Declined, PaymentResult.PendingReview {

    record Approved(String transactionId, BigDecimal amount) implements PaymentResult {
        public Approved {
            if (transactionId == null || transactionId.isBlank()) {
                throw new IllegalArgumentException("transactionId obrigatório");
            }
        }
    }

    record Declined(String reasonCode) implements PaymentResult {}
    record PendingReview(String auditQueueId) implements PaymentResult {}

    static String toHttpSummary(PaymentResult result) {
        return switch (result) {
            case Approved a -> "PAID:" + a.transactionId();
            case Declined d -> "REJECTED:" + d.reasonCode();
            case PendingReview p -> "HOLD:" + p.auditQueueId();
        };
    }
}`,
            securityTip: 'Tipos explícitos ajudam a distinguir uma recusa de uma revisão pendente. Ainda é preciso validar os dados de cada caso e definir como tratar uma referência ausente.',
          },
        ],
        proTips: [
          'Evite retornar `null` em coleções ou buscas: retorne `List.of()` (lista vazia imutável) ou `Optional<T>`.',
        ],
        officialDocs: [
          {
            title: 'Java 21 Sealed Classes & Pattern Matching for switch',
            url: 'https://docs.oracle.com/en/java/javase/21/language/sealed-classes-and-interfaces.html',
            provider: 'Oracle Docs',
          },
        ],
        challenge: {
          id: 'challenge:java-02',
          prompt: 'Ao representar os três resultados de um pagamento com record e sealed interface, o que o compilador consegue verificar?',
          codeContext: 'sealed interface PaymentResult permits Approved, Declined, PendingReview { … }',
          options: [
            {
              id: 'a',
              text: 'Permite alterar o identificador da aprovação depois da criação.',
              explanation: 'Os componentes são finais, mas um objeto referenciado ainda pode mudar.',
            },
            {
              id: 'b',
              text: 'O switch trata todos os tipos de resultado permitidos pela interface.',
              explanation: 'Como as alternativas são conhecidas, o compilador detecta um caso ausente ao recompilar este switch sem default.',
            },
            {
              id: 'c',
              text: 'Substitui a necessidade de banco de dados relacional.',
              explanation: 'Um record representa dados na memória. Guardar esses dados entre execuções exige uma forma de persistência.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
      ...dataStructures,
    ],
  },

  // =========================================================================
  // MÓDULO 2 — INTERMEDIÁRIO
  // =========================================================================
  {
    id: 'java-mod-2',
    order: 2,
    level: 'Intermediário',
    title: 'Módulo 2: Java aplicado, testes e APIs com Spring Boot',
    description:
      'Generics, Streams, algoritmos, datas, arquivos, projeto de terminal, Maven, JUnit, HTTP, JDBC e Spring Data JPA.',
    lessons: [
      ...functional,
      {
        id: 'java-03-collections-generics-streams',
        trackId: 'java-backend',
        moduleId: 'java-mod-2',
        order: 0,
        title: 'Collections, Generics, Exceções Seguras e Streams API na Prática',
        category: 'Fundamentos',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Some os pontos por trilha e compare duas maneiras de procurar identificadores em um lote.',
        deepDiveSections: [
          {
            heading: 'Simule o agrupamento',
            content: 'ActivityLog::trackId extrai a chave. groupingBy reúne entradas de mesma chave, enquanto summingInt soma os pontos de cada grupo. O filtro elimina chaves nulas e valores não positivos antes de agrupar.',
            keyTakeaways: ['Simule Java 10, Java 5, SQL 3 e SQL -1. Confira Java=15 e SQL=3. Se os totais puderem ultrapassar int, use summingLong e Map<String, Long>.'],
          },
          {
            heading: 'Complexidade Big-O nas Collections e Streams Sem Armadilhas',
            content:
              'Procurar cada um de n identificadores em uma lista de m itens pode exigir n × m comparações. Construir um HashSet com os m itens custa espaço extra e reduz o tempo esperado total para O(n + m) com boa dispersão. Em mapas compartilhados use operações atômicas como ConcurrentHashMap.merge para combinar leitura e escrita.',
            keyTakeaways: [
              'Use `List.copyOf(...)` ou `Collections.unmodifiableList(...)` ao expor coleções internas para fora de uma classe.',
              'Se uma atividade for rejeitada, registre o motivo e a quantidade de linhas descartadas para que o responsável possa verificar o lote.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'java-streams-map-code',
            title: 'Agrupamento O(n) com Streams, Collectors e Lookup Seguro',
            language: 'java',
            description: 'Agrupa métricas de estudo por trilha em uma única passagem linear sem mutação externa.',
            code: `package br.estudo.java.collections;

import java.util.*;
import java.util.stream.Collectors;

public final class StudyMetricsAggregator {

    public record ActivityLog(String trackId, int expEarned) {}

    public static Map<String, Integer> sumExpByTrack(List<ActivityLog> logs) {
        if (logs == null || logs.isEmpty()) {
            return Map.of();
        }
        return logs.stream()
                .filter(log -> log.trackId() != null && log.expEarned() > 0)
                .collect(Collectors.groupingBy(
                        ActivityLog::trackId,
                        Collectors.summingInt(ActivityLog::expEarned)
                ));
    }
}`,
            securityTip: 'Sempre limite o tamanho máximo de listas aceitas pela API antes de processá-las em memória para evitar ataques de negação de serviço (OOM).',
          },
        ],
        proTips: [
          'Se uma chave de `HashMap` for uma classe sua, ela deve ser imutável (ou `record`), pois alterar o `hashCode()` após inserção faz a chave "sumir" do mapa!',
        ],
        officialDocs: [
          {
            title: 'Java Collections Framework Overview',
            url: 'https://docs.oracle.com/en/java/javase/21/core/java-collections-framework.html',
            provider: 'Oracle Docs',
          },
        ],
        challenge: {
          id: 'challenge:java-03',
          prompt: 'Você tem 10.000 identificadores para consultar e 50.000 bloqueados. Qual estrutura permite evitar uma busca linear a cada consulta?',
          codeContext: '// 10.000 x 50.000 = até 500 milhões de comparações na busca linear',
          options: [
            {
              id: 'a',
              text: 'Criar um HashSet com os identificadores bloqueados e consultar contains para cada candidato.',
              explanation: 'O conjunto é montado uma vez com os 50 mil itens. Cada uma das 10 mil consultas tem custo constante em média.',
            },
            {
              id: 'b',
              text: 'Usar `LinkedList.contains()` dentro de dois loops `for` aninhados.',
              explanation: 'Cada busca em LinkedList pode visitar a lista inteira, levando o lote a O(n × m).',
            },
            {
              id: 'c',
              text: 'Converter todos os IDs para uma única String gigante e usar `.contains()`.',
              explanation: 'Incorreto e propenso a falsos positivos de substring.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
      ...applications,
      ...engineering.flatMap(lesson => lesson.id === 'java-testes' ? [maven, lesson] : [lesson]),
      mvc,
      ddd,
      {
        id: 'java-04-spring-di-arquitetura',
        trackId: 'java-backend',
        moduleId: 'java-mod-2',
        order: 0,
        title: 'Spring Boot 3, Injeção de Dependências e Arquitetura em Camadas',
        category: 'Implementação & Frameworks',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Siga a busca por um curso desde o endereço da página até a resposta do servidor. Veja como testar a busca com um catálogo de teste.',
        deepDiveSections: [
          {
            heading: 'Do pedido ao retorno',
            content: 'No Spring, a sigla IoC significa inversão de controle. O framework, conjunto de ferramentas que organiza a aplicação, cuida de criar e ligar os componentes. O exemplo é um trecho de controlador. CourseCatalogService representa um serviço do projeto com o método Optional<CourseResponse> findPublicBySlug(String slug). O Spring liga GET /api/courses/java ao argumento java. O serviço procura os dados e o controller converte presença em 200 ou ausência em 404.',
            keyTakeaways: ['Desenhe dois testes com um serviço falso. Para java devolva Optional.of com um curso e para desconhecido devolva Optional.empty(). Confira os dois status.'],
          },
          {
            heading: 'Injeção por Construtor e Separação Limpa de Responsabilidades',
            content:
              'O Spring cria os objetos gerenciados (beans) a partir de classes anotadas como @Service e @RestController. Quando há um único construtor, o contêiner resolve seus argumentos por tipo. Ao declarar a referência final, o controller não pode trocar a dependência. O objeto referenciado ainda pode ter estado mutável.',
            keyTakeaways: [
              'Controller só lida com HTTP (validação de DTO, status code, headers) — zero regra de negócio no Controller.',
              'Service concentra regras de domínio e fronteiras transacionais (`@Transactional`).',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'spring-constructor-di-code',
            title: 'Controller + Service Desacoplados com Injeção por Construtor',
            language: 'java',
            description: 'Neste trecho de uma aplicação Spring, o construtor mostra qual serviço é necessário para atender ao pedido.',
            code: `@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private final CourseCatalogService catalogService;

    public CourseController(CourseCatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping("/{slug}")
    public ResponseEntity<CourseResponse> getBySlug(@PathVariable String slug) {
        return catalogService.findPublicBySlug(slug)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}`,
            securityTip: 'Nunca retorne entidades JPA diretamente do Controller — mapeie sempre para DTOs `record` dedicados para evitar vazamento de campos internos.',
          },
        ],
        proTips: [
          'Para testar a resposta de ausência, configure o catálogo de teste para devolver Optional.empty() e verifique se o status é 404.',
        ],
        officialDocs: [
          {
            title: 'Spring Framework Core — Dependency Injection',
            url: 'https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html',
            provider: 'Spring Docs',
          },
        ],
        challenge: {
          id: 'challenge:java-04',
          prompt: 'Que vantagem a injeção por construtor oferece em relação à injeção em campos?',
          codeContext: 'public CourseController(CourseCatalogService catalogService) { this.catalogService = catalogService; }',
          options: [
            {
              id: 'a',
              text: 'Permite guardar o serviço em um campo final e fornecer um serviço de teste ao criar o controlador.',
              explanation: 'O construtor torna a dependência explícita. No teste você pode fornecer um catálogo de teste ao criar o controlador.',
            },
            {
              id: 'b',
              text: 'Porque `@Autowired` não funciona com bancos MySQL.',
              explanation: 'A injeção de objetos é independente do banco escolhido. Um serviço pode ser injetado mesmo sem usar um banco.',
            },
            {
              id: 'c',
              text: 'Para desabilitar o Spring Security.',
              explanation: 'Fornecer o serviço ao construtor não muda as permissões de acesso às rotas.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
      {
        id: 'java-jpa-frontend-integration',
        trackId: 'java-backend',
        moduleId: 'java-mod-2',
        order: 0,
        title: 'Spring Data JPA, Resolvendo N+1 e Dimensionamento HikariCP',
        category: 'Implementação & Frameworks',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Monte cartões de progresso com uma consulta e entenda por que o carregamento de dados relacionados pode multiplicar o trabalho do banco.',
        deepDiveSections: [
          {
            heading: 'Da linha à entidade',
            content: '@Entity identifica uma classe persistente e @Id indica sua chave. JpaRepository<Enrollment, Long> fornece operações de leitura e gravação. A consulta JPQL abaixo pressupõe uma associação track e um DTO com construtor compatível. O identificador do usuário deve vir da autenticação. HikariCP empresta conexões. Se todas estiverem ocupadas, novas tarefas aguardam até o timeout.',
            keyTakeaways: ['Para dez matrículas com dez trilhas distintas, compare até onze consultas com uma projeção. Verifique o SQL gerado antes de aumentar maximum-pool-size.'],
          },
          {
            heading: 'Eliminando o Problema N+1 e Configurando HikariCP',
            content:
              'Uma consulta traz N matrículas. Se o código fizer outra consulta para cada trilha ao acessar os títulos, serão N + 1 consultas. LAZY adia o carregamento até o acesso e pode produzir esse padrão. JOIN FETCH carrega a relação junto com a entidade. Quando o painel usa poucos campos, a projeção abaixo busca diretamente os valores do cartão.',
            keyTakeaways: [
              'Configure spring.jpa.open-in-view=false e carregue os dados necessários dentro da transação para evitar consultas durante a serialização.',
              'Use paginação por cursor (`WHERE id > :lastId LIMIT 20`) em listas grandes.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'spring-jpa-join-fetch',
            title: 'Projeção Imutável e Prevenção de N+1 no Spring Data JPA',
            language: 'java',
            description: 'Este trecho de repositório usa as classes de matrícula e de cartão do painel para buscar os cinco campos em uma consulta.',
            code: `public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {

    // O construtor do cartão recebe os campos selecionados na consulta.
    @Query("""
        SELECT new br.estudo.dto.TrackProgressView(
            e.id, t.slug, t.title, e.completedLessons, e.updatedAt
        )
        FROM Enrollment e
        JOIN e.track t
        WHERE e.userId = :userId
        ORDER BY e.updatedAt DESC
    """)
    List<TrackProgressView> findDashboardCardsByUserId(@Param("userId") String userId);
}`,
            securityTip: 'Sempre filtre pelo userId extraído do SecurityContext (`Authentication.getName()`), NUNCA por um userId enviado livremente no body pelo cliente (prevenção contra IDOR)!',
          },
        ],
        proTips: [
          'Habilite `spring.jpa.properties.hibernate.generate_statistics=true` apenas em ambiente de teste/homologação para contar quantas queries SQL cada endpoint realmente dispara.',
        ],
        officialDocs: [
          {
            title: 'Spring Data JPA Query Methods & Projections',
            url: 'https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html',
            provider: 'Spring Docs',
          },
        ],
        challenge: {
          id: 'challenge:java-3',
          prompt: 'Na consulta do painel pessoal, de onde deve vir o valor de userId para impedir que alguém consulte as matrículas de outra pessoa?',
          codeContext: 'WHERE e.userId = :userId ORDER BY e.updatedAt DESC',
          options: [
            {
              id: 'a',
              text: 'De um campo userId enviado no corpo JSON pelo frontend.',
              explanation: 'Inseguro! Qualquer usuário autenticado poderia trocar o userId no JSON e pedir os dados de outra pessoa.',
            },
            {
              id: 'b',
              text: 'Da identidade do usuário já autenticado pelo servidor.',
              explanation: 'O servidor deve vincular a consulta a quem entrou na conta. O filtro só protege os dados se receber o identificador correto.',
            },
            {
              id: 'c',
              text: 'De um parâmetro de query ?userId=123 codificado em Base64.',
              explanation: 'Inseguro: Base64 não é autenticação.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
      {
        id: 'java-06-integracao-cors-rfc9457',
        trackId: 'java-backend',
        moduleId: 'java-mod-2',
        order: 0,
        title: 'Integração Backend ↔ Frontend: Bean Validation, CORS e Erros RFC 9457',
        category: 'Implementação & Frameworks',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Transforme os problemas de um formulário em uma resposta que a tela consiga associar a cada campo.',
        deepDiveSections: [
          {
            heading: 'Valide o contrato no servidor',
            content: 'Em um record de entrada declare @NotBlank String nome. Use @Valid @RequestBody no método do controller. Uma string vazia falha antes da regra de negócio. O handler abaixo converte os erros de campo para um ProblemDetail com status 400. O navegador aplica CORS na leitura entre origens. A autorização continua obrigatória no servidor.',
            keyTakeaways: ['Envie um nome em branco e confira fields.nome. Teste também JSON malformado, que passa por outro tratamento de erro.'],
          },
          {
            heading: 'Contratos HTTP Previsíveis e CORS Sem Brechas',
            content:
              'No objeto de entrada, @NotBlank exige texto preenchido, @Email checa o formato de um endereço e @Size restringe o tamanho. @Valid ativa essas verificações. O formato ProblemDetail é descrito na especificação RFC 9457. CORS controla quais origens podem ler respostas no navegador. Para pedidos com credenciais, autorize origens específicas. GZIP comprime respostas para transmissão quando o cliente oferece suporte.',
            keyTakeaways: [
              'Nunca retorne stacktraces ou mensagens SQL brutas em respostas HTTP 500 de produção.',
              'Escolha uma mensagem que ajude o aluno a corrigir o campo, como “Informe de 1 a 999 minutos”.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'spring-problem-detail-code',
            title: 'Tratamento Global de Erros RFC 9457 ProblemDetail + Validação',
            language: 'java',
            description: 'Retorna respostas de erro padronizadas e seguras para o frontend React Native / Web.',
            code: `@RestControllerAdvice
public class GlobalProblemHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail handleValidation(MethodArgumentNotValidException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                HttpStatus.BAD_REQUEST,
                "Um ou mais campos enviados são inválidos."
        );
        problem.setTitle("Validation Error");
        Map<String, String> fieldErrors = ex.getBindingResult().getFieldErrors().stream()
                .collect(Collectors.toMap(
                        FieldError::getField,
                        fe -> fe.getDefaultMessage() != null ? fe.getDefaultMessage() : "inválido",
                        (first, second) -> first
                ));
        problem.setProperty("fields", fieldErrors);
        return problem;
    }
}`,
            securityTip: 'Este handler cobre erros de validação. Trate falhas inesperadas separadamente com mensagem genérica e identificador de correlação.',
          },
        ],
        proTips: [
          'Envie um `X-Request-Id` / correlation ID nos logs e respostas de erro para rastrear incidentes entre frontend e backend em segundos.',
        ],
        officialDocs: [
          {
            title: 'Spring Framework — Error Responses (RFC 9457 ProblemDetail)',
            url: 'https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html',
            provider: 'Spring Docs',
          },
        ],
        challenge: {
          id: 'challenge:java-06',
          prompt: 'Por que devolver os erros de validação em fields, dentro de ProblemDetail, em vez de enviar o stack trace?',
          codeContext: 'problem.setProperty("fields", fieldErrors);',
          options: [
            {
              id: 'a',
              text: 'Para a tela identificar os campos inválidos sem expor as chamadas internas do servidor.',
              explanation: 'Correto! Informações internas ficam apenas nos logs privados do servidor.',
            },
            {
              id: 'b',
              text: 'Porque o JSON não suporta strings com mais de 10 linhas.',
              explanation: 'O formato JSON aceita textos extensos. O cuidado aqui é comunicar o erro com precisão e proteger detalhes internos.',
            },
            {
              id: 'c',
              text: 'Para desabilitar a validação CORS no navegador.',
              explanation: 'CORS trata do acesso entre origens no navegador. O corpo de um erro de validação não altera essas permissões.',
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
    id: 'java-mod-3',
    order: 3,
    level: 'Avançado',
    title: 'Módulo 3: Segurança Avançada, Paralelismo & Tuning de Produção',
    description:
      'Spring Security 6, JWT com Token Versioning e escopo 2FA, BCrypt + PII Crypto (HMAC/AES-GCM), Virtual Threads (Project Loom), TDD com MockMvc e Tuning JVM para Render.',
    lessons: [
      ...advanced,
      {
        id: 'java-spring-security-jwt-pii',
        trackId: 'java-backend',
        moduleId: 'java-mod-3',
        order: 0,
        title: 'Segurança Profunda: Spring Security 6, JWT, BCrypt e Criptografia de PII',
        category: 'Segurança & Produção',
        estimatedMinutes: 30,
        expReward: 120,
        summary:
          'Estude como o filtro de autenticação conversa com a autorização, a proteção de senhas e o armazenamento de dados pessoais.',
        deepDiveSections: [
          {
            heading: 'Separe autenticação e autorização',
            content: 'Autenticar identifica quem enviou o pedido. Autorizar verifica se essa identidade pode acessar o recurso. O trecho de filtro pressupõe um serviço que valida assinatura, emissor, destinatário e expiração. A política da aplicação deve exigir ROLE_USER nas rotas de negócio e aceitar a credencial temporária apenas na confirmação do segundo fator.',
            keyTakeaways: ['Teste sem credencial, com segundo fator pendente e com acesso completo ao próprio recurso. Espere 401, 403 e 200, respectivamente, em uma API configurada para esses status.'],
          },
          {
            heading: 'Senhas com BCrypt vs Dados Pessoais (PII) com Blind Index + AES-256-GCM',
            content:
              'BCrypt e Argon2 permitem conferir uma senha sem armazenar o texto original. Cada cadastro recebe um valor aleatório chamado salt, para que senhas iguais não gerem sempre o mesmo resultado armazenado. Já um e-mail que precisa ser recuperado exige outra estratégia. Uma aplicação pode guardar o texto protegido com AES-GCM e um índice separado calculado com HMAC sobre o e-mail normalizado para buscas por igualdade. O índice revela repetições e também requer proteção.',
            keyTakeaways: [
              'Use uma biblioteca de criptografia autenticada. No AES-GCM, cada gravação exige um valor de inicialização único para aquela chave. A verificação de integridade permite detectar alterações antes de aceitar os dados.',
              'Separe chaves (`JWT_SECRET`, `PII_PEPPER`, `PII_AES_KEY`) via variáveis de ambiente — jamais no Git.',
            ],
          },
          {
            heading: 'Arquitetura JWT Stateless com Escopo de 2FA e Token Versioning',
            content:
              'Uma declaração do token pode incluir a versão da conta. O servidor compara esse número com a versão atual a cada pedido. Após uma redefinição de senha, incrementar a versão faz a próxima comparação rejeitar os tokens antigos. Para uma conta com duas etapas, a senha correta pode gerar uma credencial provisória de cinco minutos com escopo 2fa_pending. A confirmação do código temporário libera a emissão do token completo.',
            keyTakeaways: [
              'Um token de acesso de curta duração reduz o tempo em que uma credencial perdida pode ser usada. O token de renovação permite solicitar outro e deve ser protegido e substituído após o uso.',
              'Configure o algoritmo e a chave esperados no servidor. Só aceite os campos após validar assinatura, validade, emissor e destinatário.',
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
            securityTip: 'Macete Seguro: Nunca retorne detalhes internos da exceção JWT ("assinatura inválida" vs "usuário inexistente") — mensagens genéricas impedem enumeração de contas.',
          },
        ],
        proTips: [
          'Limite a quantidade de tentativas de login por intervalo. Verificar uma senha consome processamento mesmo quando ela está errada.',
        ],
        officialDocs: [
          {
            title: 'Spring Security 6 Architecture & FilterChain',
            url: 'https://docs.spring.io/spring-security/reference/servlet/architecture.html',
            provider: 'Spring Docs',
          },
          {
            title: 'OWASP JWT Cheat Sheet for Java',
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
              explanation: 'Vulnerabilidade crítica! Um atacante poderia ignorar o frontend e usar o accessToken diretamente no curl.',
            },
            {
              id: 'b',
              text: 'Emitir apenas um preAuthToken de 5 min com escopo restrito (2fa_pending), recusado pelas rotas protegidas até validar o TOTP.',
              explanation: 'A credencial restrita permite completar o segundo fator sem conceder acesso antecipado ao diário.',
            },
            {
              id: 'c',
              text: 'Retornar o segredo TOTP do usuário no JSON do login.',
              explanation: 'Vulnerabilidade fatal: expor o segredo TOTP anula o segundo fator.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
      {
        id: 'java-foundations-parallelism',
        trackId: 'java-backend',
        moduleId: 'java-mod-3',
        order: 0,
        title: 'Concorrência & Paralelismo Avançado: Virtual Threads e CompletableFuture',
        category: 'Segurança & Produção',
        estimatedMinutes: 30,
        expReward: 120,
        summary:
          'Combine duas consultas independentes e defina quanto tempo o aplicativo pode esperar por cada uma.',
        deepDiveSections: [
          {
            heading: 'Componha resultados sem mascarar falhas',
            content: 'supplyAsync envia cada consulta ao executor. thenCombine exige os dois resultados e cria o retrato financeiro. Se uma consulta falhar, a composição também falha. get com prazo limita a espera do chamador. Feche o serviço ao encerrar seu ciclo de vida. close aguarda as tarefas pendentes.',
            keyTakeaways: ['Faça a consulta de risco lançar IllegalStateException. Verifique a causa da ExecutionException e confirme que nenhum retrato parcial foi gerado.'],
          },
          {
            heading: 'Platform Threads vs Virtual Threads (Project Loom)',
            content:
              'Uma thread de plataforma ocupa uma thread do sistema operacional. Uma thread virtual é escalonada pela JVM e pode liberar a thread de plataforma durante muitas esperas de rede. No Java 21, bloqueios em regiões sincronizadas ou em código nativo podem impedir essa liberação. Para tarefas intensivas de CPU (hash criptográfico em massa, compressão), limite o paralelismo a `Runtime.getRuntime().availableProcessors()`.',
            keyTakeaways: [
              'Evite blocos `synchronized` longos dentro de Virtual Threads para prevenir "Thread Pinning"; prefira `ReentrantLock`.',
              'Defina prazos nas operações externas e só use valores alternativos quando a regra de negócio permitir.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'java-virtual-threads-code',
            title: 'Agregação Paralela Segura com Virtual Threads e Timeout (Java 21)',
            language: 'java',
            description: 'Executa múltiplas consultas I/O em paralelo com limites de espera. As consultas simuladas retornam valores fixos.',
            code: `package br.estudo.examples;

import java.math.BigDecimal;
import java.util.concurrent.*;

public final class AccountAggregatorService implements AutoCloseable {

    public record FinancialSnapshot(String userId, BigDecimal balance, int riskScore) {}

    private final ExecutorService ioExecutor = Executors.newVirtualThreadPerTaskExecutor();

    public FinancialSnapshot loadSnapshotParallel(String userId) throws Exception {
        CompletableFuture<BigDecimal> balanceFuture = CompletableFuture
                .supplyAsync(() -> queryLedgerBalanceFromMySql(userId), ioExecutor)
                .orTimeout(1500, TimeUnit.MILLISECONDS);

        CompletableFuture<Integer> riskFuture = CompletableFuture
                .supplyAsync(() -> fetchFraudScoreHttp(userId), ioExecutor)
                .orTimeout(1500, TimeUnit.MILLISECONDS);

        return balanceFuture
                .thenCombine(riskFuture, (bal, risk) -> new FinancialSnapshot(userId, bal, risk))
                .get(2, TimeUnit.SECONDS);
    }

    @Override public void close() { ioExecutor.close(); }

    private BigDecimal queryLedgerBalanceFromMySql(String userId) { return new BigDecimal("14250.75"); }
    private int fetchFraudScoreHttp(String userId) { return 12; }
}`,
            securityTip: 'orTimeout encerra a espera do futuro e pode deixar a consulta rodando. Configure prazos no cliente HTTP e no driver JDBC. Não invente um valor de risco em caso de falha.',
          },
        ],
        proTips: [
          'Sempre valide limites de paginação (`size <= 100`) antes de disparar paralelismo em fan-out.',
        ],
        officialDocs: [
          {
            title: 'Oracle Java 21 — Virtual Threads Official Guide',
            url: 'https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html',
            provider: 'Oracle Docs',
          },
        ],
        challenge: {
          id: 'challenge:java-1',
          prompt: 'No serviço que monta o resumo financeiro, qual abordagem reduz o risco de esgotamento de recursos ao consultar saldo e risco em serviços lentos durante a mesma requisição?',
          codeContext: '// Escolha a estratégia mais segura de concorrência na JVM 21',
          options: [
            {
              id: 'a',
              text: 'Criar new Thread() manual sem limite e aguardar com Thread.join() infinito.',
              explanation: 'Incorreto: Platform Threads consomem ~1MB de stack cada e sem timeout causam DoS.',
            },
            {
              id: 'b',
              text: 'Usar threads virtuais, limitar chamadas simultâneas e configurar prazos nos clientes externos.',
              explanation: 'Correto! Os limites protegem os serviços externos e reduzem esperas indefinidas.',
            },
            {
              id: 'c',
              text: 'Usar parallelStream() dentro do controller para todas as chamadas HTTP bloqueantes.',
              explanation: 'Incorreto: parallelStream() bloqueia o ForkJoinPool.commonPool() global.',
            },
          ],
          correctOptionId: 'b',
          expReward: 250,
        },
      },
      {
        id: 'java-09-tdd-jvm-tuning-render',
        trackId: 'java-backend',
        moduleId: 'java-mod-3',
        order: 0,
        title: 'Testes de Integração (MockMvc/TDD) e Tuning da JVM para Render & Docker',
        category: 'Segurança & Produção',
        estimatedMinutes: 25,
        expReward: 120,
        summary:
          'Planeje testes com MockMvc e meça os custos de uma imagem Docker com memória limitada.',
        deepDiveSections: [
          {
            heading: 'Como detectar se uma mudança quebrou a autenticação',
            content: 'Em um projeto Spring com autenticação, execute ./mvnw test. MockMvc é um cliente de teste que simula chamadas sem abrir uma porta de rede. Com ele, prepare um pedido sem credencial para uma rota privada e verifique o status com andExpect(status().isUnauthorized()). Repita com uma identidade válida sem permissão e espere 403. No projeto final você testará validação e persistência com a mesma ferramenta.',
            keyTakeaways: ['Compare a mesma carga com e sem as flags da imagem. Registre tempo de inicialização, memória máxima e latência no percentil 95.'],
          },
          {
            heading: 'Como medir o consumo de memória do contêiner',
            content:
              'JVMs modernas reconhecem limites de containers. Compare o padrão com SerialGC e compilação limitada ao primeiro nível em testes equivalentes. Essas opções podem reduzir custo de inicialização e também diminuir desempenho sustentado. MaxRAMPercentage dimensiona o heap, sem impor teto ao processo. Pilhas pequenas podem causar StackOverflowError. Meça memória residente, pausas e latência antes de alterar limites.',
            keyTakeaways: [
              'Sempre escreva testes automatizados de regressão para regras críticas de segurança (401/403, revogação de token, vazamento de PII).',
              'Use Dockerfile multi-stage (`jdk-alpine` para compilar -> `jre-alpine` para rodar) reduzindo a imagem final e a superfície de ataque.',
            ],
          },
        ],
        codeExamples: [
          {
            id: 'java-render-dockerfile-code',
            title: 'Dockerfile Multi-Stage Java 21 Otimizado para 512 MB RAM (Non-Root)',
            language: 'bash',
            description: 'Exemplo para um projeto Maven com finalName definido como diario. Rode os testes antes de construir a imagem.',
            code: `# Stage 1: Build enxuto
FROM eclipse-temurin:21-jdk-alpine AS builder
WORKDIR /workspace
COPY .mvn .mvn
COPY mvnw pom.xml ./
RUN chmod +x mvnw && ./mvnw -B dependency:go-offline
COPY src src
RUN ./mvnw -B clean package -DskipTests

# Stage 2: Runtime mínimo sem usuário root
FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S orgplace && adduser -S orgplace -G orgplace
WORKDIR /app
COPY --from=builder /workspace/target/diario.jar /app/app.jar
USER orgplace

ENV JAVA_TOOL_OPTIONS="-XX:+UseSerialGC -XX:MaxRAMPercentage=68.0 -XX:TieredStopAtLevel=1 -Xss256k -XX:MaxMetaspaceSize=96m -Dspring.jmx.enabled=false"
ENTRYPOINT ["java", "-jar", "/app/app.jar"]`,
            securityTip: 'Rodar containers como usuário non-root (`USER orgplace`) limita drasticamente o dano caso ocorra uma falha de execução remota (RCE).',
          },
        ],
        proTips: [
          'Compare o tempo de início com o tempo por pedido depois de o serviço aquecer. Uma configuração pode melhorar o primeiro e piorar o segundo.',
        ],
        officialDocs: [
          {
            title: 'Spring Boot in Containers & Docker Best Practices',
            url: 'https://docs.spring.io/spring-boot/reference/packaging/container-images/dockerfiles.html',
            provider: 'Spring Docs',
          },
        ],
        challenge: {
          id: 'challenge:java-09',
          prompt: 'Por que usar `-XX:+UseSerialGC -XX:TieredStopAtLevel=1 -XX:MaxRAMPercentage=68.0` em um container Docker de 512 MB no Render?',
          codeContext: 'ENV JAVA_TOOL_OPTIONS="-XX:+UseSerialGC -XX:MaxRAMPercentage=68.0 -XX:TieredStopAtLevel=1"',
          options: [
            {
              id: 'a',
              text: 'Para avaliar se a redução do custo de compilação e a reserva para memória nativa compensam a possível perda de desempenho.',
              explanation: 'Correto! O percentual orienta o tamanho do heap. Meça o processo inteiro sob carga para verificar se cabe no limite.',
            },
            {
              id: 'b',
              text: 'Para desabilitar a coleta de lixo e manter todos os objetos na RAM para sempre.',
              explanation: 'Incorreto: `UseSerialGC` é um coletor real otimizado para pouca CPU e baixa memória.',
            },
            {
              id: 'c',
              text: 'Porque o Java 21 não funciona em Linux Alpine sem essas flags.',
              explanation: 'As opções ajustam o uso de recursos. Uma imagem compatível com Alpine já contém o ambiente Java necessário.',
            },
          ],
          correctOptionId: 'a',
          expReward: 250,
        },
      },
      javaProject,
    ],
  },
  socketModule,
  mobileModule,
];

const lessons = modules.flatMap(module => module.lessons);
lessons.forEach((lesson, index) => {
  lesson.order = index + 1;
  addDiagram(lesson);
  if (!lesson.introduction) addJavaGuide(lesson);
});

export const javaTrack: Track = {
  id: 'java-backend',
  shortName: 'Java',
  title: 'Backend Java & Spring Security',
  subtitle:
    'Do primeiro programa em Java 21 a uma API com Spring Boot integrada a um aplicativo React Native, passando por POO, arquivos, Streams, JDBC, segurança, concorrência e WebSockets.',
  accentColor: '#d29922',
  badgeLabel: `${modules.length} Módulos • ${lessons.length} Aulas`,
  iconKey: 'java',
  marketFocus: 'Bancos digitais, sistemas financeiros de alta criticidade, ERPs corporativos e microsserviços.',
  coreTechnologies: ['Java 21 LTS', 'Spring Boot 3.4', 'Spring Security 6', 'Hibernate/JPA', 'Virtual Threads', 'JWT & BCrypt'],
  modules,
  lessons,
};
