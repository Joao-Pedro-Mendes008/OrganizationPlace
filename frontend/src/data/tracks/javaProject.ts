import type { CodeExample, Lesson } from '../../types/domain.ts';
import type { LessonPrimer } from '../primers.ts';

export const jdbcExample: CodeExample = {
  id: 'java-jdbc-h2', title: 'src/test/java/br/estudo/diario/BancoTest.java',
  description: 'No projeto Maven da aula de testes, rode ./mvnw -Dtest=BancoTest test. O banco H2 vive somente durante a conexão.',
  language: 'java',
  code: `package br.estudo.diario;

import java.sql.*;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

class BancoTest {
    @Test void gravar() throws SQLException {
        try (var db = DriverManager.getConnection("jdbc:h2:mem:estudo")) {
            try (var sql = db.createStatement()) {
                sql.execute("CREATE TABLE aula (minutos INT NOT NULL)");
            }
            db.setAutoCommit(false);
            try (var inserir = db.prepareStatement("INSERT INTO aula VALUES (?)")) {
                inserir.setInt(1, 25);
                inserir.executeUpdate();
                db.commit();
            } catch (SQLException erro) {
                db.rollback();
                throw erro;
            }
            try (var sql = db.createStatement();
                 var rs = sql.executeQuery("SELECT COUNT(*) FROM aula")) {
                rs.next();
                assertEquals(1, rs.getInt(1));
            }
        }
    }
}`,
  securityTip: 'O teste deve ficar vermelho ao substituir commit por rollback. Confira a contagem esperada antes de restaurar o commit.',
};

export const projectPrimer: LessonPrimer = {
  analogy: 'Na recepção de uma academia, você entrega uma ficha com o tempo de treino. O atendente confere, registra e devolve o número do protocolo. A API usa esse número, o id, para localizar a sessão depois.',
  glossary: [
    { term: 'DTO', meaning: 'Objeto que define os dados expostos no contrato da API.' },
    { term: 'H2', meaning: 'Banco relacional que pode rodar na memória da aplicação.' },
    { term: 'MockMvc', meaning: 'Executa requisições na camada web do Spring sem abrir uma porta HTTP.' },
  ],
  commonMistake: 'Se os testes dependerem da ordem de execução, verifique se cada caso começa com dados conhecidos.',
};

export const javaProject: Lesson = {
  id: 'java-projeto-diario', moduleId: 'java-mod-3', trackId: 'java-backend', order: 0,
  title: 'Projeto base • diário de estudos com Spring Boot, JPA e MockMvc',
  category: 'Implementação & Frameworks', estimatedMinutes: 90, expReward: 120,
  summary: 'Construa e teste uma API local que registra minutos, rejeita valores fora do intervalo e lista sessões persistidas em H2.',
  deepDiveSections: [
    {
      heading: 'Prepare o projeto',
      content: 'Retome o projeto Maven com Java 21, Spring Boot 3, Spring Web, Validation, Spring Data JPA e H2 da aula de JUnit. Mantenha a classe gerada DiarioApplication em br.estudo.diario com @SpringBootApplication e seu método main. Crie os dois arquivos indicados abaixo. Use apenas dados fictícios. Em src/main/resources/application.properties defina server.address=127.0.0.1 para restringir o servidor a esta máquina.',
      keyTakeaways: [
        'O banco H2 em memória perde os dados ao reiniciar. A API de treino ainda não tem autenticação.',
        'Antes de implementar, escreva os testes e rode ./mvnw test. Sem as rotas, o primeiro POST deve falhar com 404.',
      ],
    },
    {
      heading: 'Siga o caminho do POST até o SELECT',
      content: 'O Spring converte JSON em Entrada e valida @Min e @Max. Com entrada inválida o fluxo para em 400. O serviço abre uma transação e salva a entidade. O banco gera o identificador e o serviço devolve apenas os campos de Saida. A consulta ordena por id. O teste usa a aplicação real com H2 e desfaz as mudanças ao final por meio de @Transactional.',
      keyTakeaways: [
        'Execute ./mvnw test e depois ./mvnw spring-boot:run. No Windows use .\\mvnw.cmd no lugar de ./mvnw.',
        'Em outro terminal rode curl -i -H "Content-Type: application/json" -d \'{"minutos":30}\' http://127.0.0.1:8080/sessoes e depois curl http://127.0.0.1:8080/sessoes. Espere 201 e uma lista com o registro. Encerre com Ctrl+C.',
      ],
    },
    {
      heading: 'Critérios para concluir',
      content: 'Aceite 1 e 999, rejeite 0 e 1000 e confira que um POST inválido não muda a lista. Guarde a versão original para o módulo de React Native. Em uma cópia, adicione um campo curso obrigatório com @NotBlank, atualize entidade, construtor, entrada, saída e testes. Depois implemente GET /sessoes/{id} com findById, transformando o Optional em uma resposta 200 ou 404.',
      keyTakeaways: [
        'Teste um identificador inexistente e uma disciplina com apenas espaços. A lista deve manter somente os registros válidos.',
        'Antes de publicar, separe sessões por usuário autenticado, aplique autorização também nas consultas, crie migrações e adicione paginação.',
      ],
    },
  ],
  codeExamples: [
    {
      id: 'java-diario-test', title: 'src/test/java/br/estudo/diario/DiarioTest.java',
      language: 'java', description: 'Comece pelo comportamento observável. O segundo POST não deve inserir uma linha.',
      code: `package br.estudo.diario;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class DiarioTest {
    @Autowired MockMvc mvc;

    @Test void validaELista() throws Exception {
        mvc.perform(post("/sessoes").contentType("application/json")
                .content("{\\"minutos\\":30}"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.id").isNumber());
        mvc.perform(post("/sessoes").contentType("application/json")
                .content("{\\"minutos\\":0}"))
            .andExpect(status().isBadRequest());
        mvc.perform(get("/sessoes"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(1))
            .andExpect(jsonPath("$[0].minutos").value(30));
    }
}`,
      securityTip: 'Acrescente um teste com corpo inválido e confirme que a resposta não inclui detalhes internos.',
    },
    {
      id: 'java-diario-api', title: 'src/main/java/br/estudo/diario/Sessoes.java',
      language: 'java', description: 'Os tipos ficam no mesmo arquivo para facilitar a primeira execução. Depois separe cada um em seu próprio arquivo no mesmo pacote.',
      code: `package br.estudo.diario;

import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

record Entrada(@Min(1) @Max(999) int minutos) {}
record Saida(Long id, int minutos) {}

@Entity
class Sessao {
    @Id @GeneratedValue private Long id;
    private int minutos;
    protected Sessao() {}
    Sessao(int minutos) { this.minutos = minutos; }
    Saida saida() { return new Saida(id, minutos); }
}

interface Sessoes extends JpaRepository<Sessao, Long> {
    List<Sessao> findAllByOrderByIdAsc();
}

@Service
class Diario {
    private final Sessoes banco;
    Diario(Sessoes banco) { this.banco = banco; }

    @Transactional
    public Saida criar(Entrada entrada) {
        return banco.save(new Sessao(entrada.minutos())).saida();
    }

    @Transactional(readOnly = true)
    public List<Saida> listar() {
        return banco.findAllByOrderByIdAsc().stream().map(Sessao::saida).toList();
    }
}

@RestController
@RequestMapping("/sessoes")
class SessoesController {
    private final Diario diario;
    SessoesController(Diario diario) { this.diario = diario; }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Saida criar(@Valid @RequestBody Entrada entrada) {
        return diario.criar(entrada);
    }

    @GetMapping
    public List<Saida> listar() { return diario.listar(); }
}`,
      securityTip: 'O cliente informa apenas os minutos. O id vem do banco. A validação HTTP precisa ser complementada se outros consumidores chamarem o serviço.',
    },
  ],
  proTips: [
    'Para testar os limites, repita o POST com 1 e 999 e espere 201. Com 1000 espere 400. Após os quatro casos válidos e inválidos de limite, apenas dois devem ter sido inseridos.',
    'No GET individual use ResponseEntity.of(banco.findById(id).map(Sessao::saida)) na camada web ou devolva o Optional já convertido pelo serviço.',
  ],
  officialDocs: [
    { title: 'Spring • Testando a camada web', url: 'https://spring.io/guides/gs/testing-web', provider: 'Spring' },
    { title: 'Spring • Persistência com JPA', url: 'https://spring.io/guides/gs/accessing-data-jpa', provider: 'Spring' },
  ],
  challenge: {
    id: 'challenge:java-projeto-diario', prompt: 'Com o banco inicialmente vazio, qual é o resultado do último GET?',
    codeContext: 'POST 30 minutos → POST 0 minutos → GET /sessoes', expReward: 250, correctOptionId: 'b',
    options: [
      { id: 'a', text: 'Dois registros', explanation: 'O segundo pedido não passa pela validação.' },
      { id: 'b', text: 'Um registro com 30 minutos', explanation: 'O primeiro foi salvo e o segundo foi rejeitado antes do serviço.' },
      { id: 'c', text: 'Uma lista vazia', explanation: 'O erro de validação do segundo pedido não remove o registro anterior.' },
    ],
  },
};

export const mavenSetup: CodeExample[] = [
  {
    id: 'java-diario-pom', title: 'pom.xml • configuração manual', language: 'xml',
    description: 'Se o Initializr não oferecer Spring Boot 3, crie uma pasta diario e salve este pom.xml na raiz. Use Maven 3.9 com JDK 21 (mvn -v). Troque ./mvnw por mvn em todos os comandos.',
    code: `<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.4.1</version>
  </parent>
  <groupId>br.estudo</groupId>
  <artifactId>diario</artifactId>
  <version>1.0.0</version>
  <properties>
    <java.version>21</java.version>
  </properties>
  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-validation</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    <dependency>
      <groupId>com.h2database</groupId>
      <artifactId>h2</artifactId>
      <scope>runtime</scope>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-test</artifactId>
      <scope>test</scope>
    </dependency>
  </dependencies>
  <build>
    <plugins>
      <plugin>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-maven-plugin</artifactId>
      </plugin>
    </plugins>
  </build>
</project>`,
    securityTip: 'Esta versão reproduz o ambiente de estudo do repositório. Antes de publicar um serviço, atualize para uma versão com suporte e correções de segurança.',
  },
  {
    id: 'java-diario-main', title: 'src/main/java/br/estudo/diario/DiarioApplication.java',
    description: 'Crie as pastas indicadas a partir de diario. Quem usou o Initializr já possui esta classe.',
    language: 'java',
    code: `package br.estudo.diario;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class DiarioApplication {
    public static void main(String[] args) {
        SpringApplication.run(DiarioApplication.class, args);
    }
}`,
    securityTip: 'Crie src/main/resources/application.properties com server.address=127.0.0.1 antes de iniciar o servidor local.',
  },
];
