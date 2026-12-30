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
          'Domine a base da linguagem Java 21: variáveis tipadas, diferença real entre tipos primitivos e objetos, `BigDecimal` para finanças e como Stack e Heap funcionam na JVM.',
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
              text: 'Porque `double` usa representação binária IEEE 754 e acumula imprecisões em frações decimais; `BigDecimal` garante aritmética decimal exata.',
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
              explanation: 'Incorreto.',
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
          'Escreva código orientado a objetos limpo e desacoplado: composição sobre herança, interfaces de contrato, DTOs imutáveis com `record` e modelagem de domínio com `sealed interface`.',
        deepDiveSections: [
          {
            heading: 'Teste a imutabilidade superficial',
            content: 'O compilador gera um acessor com o nome de cada componente. Um record Turma(List<String> nomes) guarda a referência da lista recebida. Se outra parte adicionar nomes, o conteúdo observado muda. No construtor compacto escreva Turma { nomes = List.copyOf(nomes); } para tirar uma cópia não modificável. Os elementos ainda são compartilhados.',
            keyTakeaways: ['Adicione um quarto resultado ao permits e declare o record correspondente. Recompile sem alterar o switch. Para corrigir a falha de cobertura acrescente o novo case.'],
          },
          {
            heading: 'Composição, Polimorfismo e Modelagem Imutável no Java 21',
            content:
              'Herança profunda (`class A extends B extends C`) acopla classes e gera bugs frágeis. No mercado, usamos **interfaces** para definir contratos (ex: `PaymentGateway`) e **composição** para injetar implementações. Com **`record`** (Java 16+) criamos objetos de valor com componentes finais e métodos equals, hashCode e toString gerados, e com **`sealed interface`** (Java 17+) restringimos exatamente quais subtipos existem — permitindo Pattern Matching exaustivo no `switch` validado pelo compilador!',
            keyTakeaways: [
              'Mantenha campos `private final` sempre que possível: objetos imutáveis são naturalmente seguros entre threads (Thread-Safe).',
              'Use Compact Constructor no `record` para garantir invariantes de domínio logo na criação.',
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
            securityTip: 'Retornar tipos explícitos (`Approved | Declined`) em vez de strings soltas ou `null` elimina NullPointerExceptions e falhas de autorização por estado inesperado.',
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
          prompt: 'Qual a principal vantagem de usar `record` + `sealed interface` para modelar DTOs e resultados de domínio em Java 21?',
          codeContext: 'public sealed interface AuthOutcome permits AuthOutcome.Success, AuthOutcome.MfaRequired {}',
          options: [
            {
              id: 'a',
              text: 'Permite mutar qualquer campo livremente em tempo de execução sem validação.',
              explanation: 'Os componentes são finais, mas um objeto referenciado ainda pode mudar.',
            },
            {
              id: 'b',
              text: 'Oferece componentes finais, permite validar no construtor compacto e verificar a cobertura dos subtipos no switch.',
              explanation: 'Correto! Se alguém adicionar um novo estado no futuro, o compilador aponta todos os lugares que precisam tratá-lo.',
            },
            {
              id: 'c',
              text: 'Substitui a necessidade de banco de dados relacional.',
              explanation: 'Incorreto.',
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
          'Escolha a estrutura certa (`ArrayList` vs `HashMap` vs `ConcurrentHashMap`), domine Generics, exceções de negócio e transformações funcionais limpas com Streams.',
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
              'Jamais engula exceções com `catch (Exception e) {}` vazio — registre o erro com SLF4J sem vazar dados sensíveis.',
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
          prompt: 'Você precisa verificar se 10.000 IDs de usuários recebidos num lote estão em uma lista de 50.000 IDs bloqueados. Qual estrutura evita degradação `O(n*m)`?',
          codeContext: '// 10.000 x 50.000 = 500 milhões de comparações em ArrayList!',
          options: [
            {
              id: 'a',
              text: 'Carregar os IDs bloqueados em um `HashSet<String>` (busca média O(1)) e consultar `blockedSet.contains(id)`.',
              explanation: 'Correto! Reduz 500 milhões de comparações para ~10.000 lookups O(1), rodando em poucos milissegundos.',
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
      ...engineering,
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
          'Entenda o IoC Container do Spring, por que Injeção por Construtor vence `@Autowired` em campo, e como separar Controller, Service e Repository sem acoplamento.',
        deepDiveSections: [
          {
            heading: 'Do pedido ao retorno',
            content: 'O exemplo é um trecho de controller. CourseCatalogService representa um serviço do projeto com o método Optional<CourseResponse> findPublicBySlug(String slug). O Spring liga GET /api/courses/java ao argumento java. O serviço procura os dados e o controller converte presença em 200 ou ausência em 404.',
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
            description: 'Estrutura limpa que facilita testes rápidos e impede dependências circulares ocultas.',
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
          'Ative `spring.main.lazy-initialization=true` em ambientes gratuitos (Render) para acelerar o boot inicial da aplicação.',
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
          codeContext: 'private final PaymentRepository repo;\npublic PaymentService(PaymentRepository repo) { this.repo = repo; }',
          options: [
            {
              id: 'a',
              text: 'Permite referências finais, expõe dependências excessivas imediatamente e habilita testes unitários puros sem reflexão.',
              explanation: 'Correto! Além disso, impede NullPointerExceptions por objetos parcialmente inicializados.',
            },
            {
              id: 'b',
              text: 'Porque `@Autowired` não funciona com bancos MySQL.',
              explanation: 'Incorreto.',
            },
            {
              id: 'c',
              text: 'Para desabilitar o Spring Security.',
              explanation: 'Incorreto.',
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
          'Domine Hibernate/JPA sem destruir o banco MySQL: `FetchType.LAZY`, `JOIN FETCH`, Projeções DTO imutáveis, desativando OSIV e ajustando o pool HikariCP.',
        deepDiveSections: [
          {
            heading: 'Da linha à entidade',
            content: '@Entity identifica uma classe persistente e @Id indica sua chave. JpaRepository<Enrollment, Long> fornece operações de leitura e gravação. A consulta JPQL abaixo pressupõe uma associação track e um DTO com construtor compatível. O identificador do usuário deve vir da autenticação. HikariCP empresta conexões. Se todas estiverem ocupadas, novas tarefas aguardam até o timeout.',
            keyTakeaways: ['Para dez matrículas com dez trilhas distintas, compare até onze consultas com uma projeção. Verifique o SQL gerado antes de aumentar maximum-pool-size.'],
          },
          {
            heading: 'Eliminando o Problema N+1 e Configurando HikariCP',
            content:
              'Relacionamentos `@OneToMany` ou `@ManyToOne` mal carregados disparam 1 query para listar N registros e mais N queries individuais para buscar os filhos — derrubando o banco em produção. Defina `FetchType.LAZY` em todos os relacionamentos e use **`JOIN FETCH`**, `@EntityGraph` ou Projeções DTO (`SELECT new com.app.Dto(...)`) exatamente nas consultas que precisam dos dados.',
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
            description: 'Consulta otimizada que traz apenas as colunas necessárias em 1 único roundtrip SQL.',
            code: `public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {

    // 1 única query SQL com projeção direta para Record imutável (zero overhead de dirty-checking!)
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
          prompt: 'Para evitar a vulnerabilidade IDOR (OWASP API #1) ao atualizar o perfil de um usuário no endpoint PUT /api/profile, de onde o backend deve obter o identificador do usuário?',
          codeContext: '@PutMapping("/api/profile") public ProfileDto update(...) { ... }',
          options: [
            {
              id: 'a',
              text: 'De um campo userId enviado no corpo JSON pelo frontend.',
              explanation: 'Inseguro! Qualquer usuário autenticado poderia trocar o userId no JSON e alterar a conta de outra pessoa.',
            },
            {
              id: 'b',
              text: 'Exclusivamente do objeto Authentication validado pelo filtro JWT no servidor (authentication.getName()).',
              explanation: 'Correto! A identidade vem da assinatura criptográfica do token validado no servidor.',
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
          'Padronize a comunicação entre React/React Native (Vercel) e Spring Boot (Render): CORS restrito, validação declarativa com `@Valid`, compressão GZIP e tratamento global com `@RestControllerAdvice`.',
        deepDiveSections: [
          {
            heading: 'Valide o contrato no servidor',
            content: 'Em um record de entrada declare @NotBlank String nome. Use @Valid @RequestBody no método do controller. Uma string vazia falha antes da regra de negócio. O handler abaixo converte os erros de campo para um ProblemDetail com status 400. O navegador aplica CORS na leitura entre origens. A autorização continua obrigatória no servidor.',
            keyTakeaways: ['Envie um nome em branco e confira fields.nome. Teste também JSON malformado, que passa por outro tratamento de erro.'],
          },
          {
            heading: 'Contratos HTTP Previsíveis e CORS Sem Brechas',
            content:
              'Frontends modernos precisam de contratos determinísticos. Com `jakarta.validation` (`@NotBlank`, `@Email`, `@Size`) no DTO e `@RestControllerAdvice` retornando `ProblemDetail` (RFC 9457), o frontend exibe mensagens claras por campo sem vazar stacktraces Java! Para CORS entre Vercel e Render, jamais use `allowedOrigins("*")` junto com `allowCredentials(true)` — configure `allowedOriginPatterns` explícitos e ative compressão GZIP (`server.compression.enabled=true`) para economizar até 75% de banda em redes móveis.',
            keyTakeaways: [
              'Nunca retorne stacktraces ou mensagens SQL brutas em respostas HTTP 500 de produção.',
              'Use cabeçalho `Cache-Control: public, max-age=3600` em rotas estáticas de catálogo.',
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
          prompt: 'Por que um backend Spring Boot em produção deve ocultar stacktraces Java e retornar um `ProblemDetail` (RFC 9457) controlado?',
          codeContext: '@RestControllerAdvice -> ProblemDetail.forStatus(HttpStatus.INTERNAL_SERVER_ERROR)',
          options: [
            {
              id: 'a',
              text: 'Para impedir vazamento de detalhes internos (estrutura SQL, classes, versões) a atacantes, mantendo um contrato JSON estável para o frontend.',
              explanation: 'Correto! Informações internas ficam apenas nos logs privados do servidor.',
            },
            {
              id: 'b',
              text: 'Porque o JSON não suporta strings com mais de 10 linhas.',
              explanation: 'Incorreto.',
            },
            {
              id: 'c',
              text: 'Para desabilitar a validação CORS no navegador.',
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
              'Para **senhas**, utilize `BCryptPasswordEncoder(10)` ou `Argon2`: o salt aleatório embutido torna cada hash único. Já para **informações pessoais (CPF, telefone, e-mail)** sob LGPD/GDPR, usamos um **Blind Index** `HMAC-SHA256(pepperSecreto, emailNormalizado)` para busca por igualdade com índice e **AES-256-GCM** com IV de 96 bits único por chave para armazenar o dado criptografado e autenticado.',
            keyTakeaways: [
              'Nunca use modo `AES/ECB`! Use sempre `AES/GCM/NoPadding` que garante confidencialidade + integridade (AEAD).',
              'Separe chaves (`JWT_SECRET`, `PII_PEPPER`, `PII_AES_KEY`) via variáveis de ambiente — jamais no Git.',
            ],
          },
          {
            heading: 'Arquitetura JWT Stateless com Escopo de 2FA e Token Versioning',
            content:
              'Inclua uma claim `ver` (`tokenVersion`) no JWT e compare com o contador do usuário. Ao redefinir senha ou detectar invasão, incrementar `tokenVersion` invalida todos os tokens antigos instantaneamente. Para **2FA opcional**, o login primário emite um `preAuthToken` (`scope: "2fa_pending"`) recusado (`403 Forbidden`) pelas rotas de negócio até o TOTP ser validado.',
            keyTakeaways: [
              'Access Tokens curtos (15 min) + Refresh Tokens rotativos reduzem drasticamente a janela de exposição.',
              'Valide sempre o algoritmo (`verifyWith(secretKey)`) para impedir ataques `alg: none`.',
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
          'Aplique Rate Limiting por IP/rota antes do BCrypt nas rotas `/api/auth/**` para evitar saturação de CPU por Credential Stuffing.',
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
              explanation: 'Perfeito! A autoridade fica 100% no servidor.',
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
          'Domine a diferença real entre Concorrência I/O (Virtual Threads / Project Loom) e Paralelismo de CPU, evitando Thread Pinning e efeitos cascata sem timeout.',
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
          prompt: 'Em um microsserviço Spring Boot rodando em container com 512MB RAM, qual abordagem reduz o risco de esgotamento de recursos ao consultar 3 APIs externas lentas por requisição?',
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
            heading: 'Comece com uma regressão',
            content: 'Em um projeto Spring com autenticação, execute ./mvnw test. Com MockMvc, prepare um pedido sem credencial para uma rota privada e verifique o status com andExpect(status().isUnauthorized()). Repita com uma identidade válida sem permissão e espere 403. No projeto final você testará validação e persistência com a mesma ferramenta.',
            keyTakeaways: ['Compare a mesma carga com e sem as flags da imagem. Registre tempo de inicialização, memória máxima e latência no percentil 95.'],
          },
          {
            heading: 'Tuning Cirúrgico da JVM para Containers de 512 MB (Render / Fly.io)',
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
          'Exponha um endpoint `/api/health` levíssimo (<2ms, sem consultar banco em cada ping de liveness) para o health check do Render.',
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
              explanation: 'Incorreto.',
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
lessons.forEach((lesson, index) => { lesson.order = index + 1; });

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
