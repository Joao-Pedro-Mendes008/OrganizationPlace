import type { Lesson } from '../../types/domain.ts';
import { mavenSetup } from './javaProject.ts';

export const localCors = `package br.estudo.diario;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.*;

@Configuration
public class AcessoLocal implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry regras) {
        regras.addMapping("/sessoes/**")
            .allowedOrigins("http://localhost:8081")
            .allowedMethods("GET", "POST", "PUT", "DELETE")
            .allowedHeaders("Content-Type", "Accept");
    }
}`;

const main = 'src/main/java/br/estudo/diario/';
const controller = `package br.estudo.diario;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.net.URI;
import java.util.List;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

record Entrada(@NotNull @Min(1) @Max(999) Integer minutos) {}
record Saida(Long id, int minutos) {}

@RestController
@RequestMapping("/sessoes")
public class SessoesController {
    private final Diario diario;
    public SessoesController(Diario diario) { this.diario = diario; }

    @PostMapping
    public ResponseEntity<Saida> criar(@Valid @RequestBody Entrada dados) {
        Saida criada = diario.criar(dados.minutos());
        return ResponseEntity.created(URI.create("/sessoes/" + criada.id()))
            .body(criada);
    }

    @GetMapping
    public List<Saida> listar() { return diario.listar(); }

    @GetMapping("/{id}")
    public Saida consultar(@PathVariable long id) { return diario.consultar(id); }

    @PutMapping("/{id}")
    public Saida editar(@PathVariable long id, @Valid @RequestBody Entrada dados) {
        return diario.editar(id, dados.minutos());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remover(@PathVariable long id) { diario.remover(id); }
}`;

const entity = `package br.estudo.diario;

import jakarta.persistence.*;

@Entity
public class Sessao {
    @Id @GeneratedValue private Long id;
    @Column(nullable = false) private int minutos;

    protected Sessao() {}
    Sessao(int minutos) { alterar(minutos); }

    void alterar(int valor) {
        if (valor < 1 || valor > 999) throw new IllegalArgumentException();
        minutos = valor;
    }

    Saida saida() { return new Saida(id, minutos); }
}`;

const repository = `package br.estudo.diario;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface Sessoes extends JpaRepository<Sessao, Long> {
    List<Sessao> findAllByOrderByIdAsc();
}`;

const service = `package br.estudo.diario;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

class Ausente extends RuntimeException {}

@Service
@Transactional(readOnly = true)
public class Diario {
    private final Sessoes banco;
    public Diario(Sessoes banco) { this.banco = banco; }

    private Sessao buscar(long id) {
        return banco.findById(id).orElseThrow(Ausente::new);
    }

    public List<Saida> listar() {
        return banco.findAllByOrderByIdAsc().stream().map(Sessao::saida).toList();
    }

    public Saida consultar(long id) { return buscar(id).saida(); }

    @Transactional
    public Saida criar(int minutos) {
        return banco.save(new Sessao(minutos)).saida();
    }

    @Transactional
    public Saida editar(long id, int minutos) {
        Sessao sessao = buscar(id);
        sessao.alterar(minutos);
        return sessao.saida();
    }

    @Transactional
    public void remover(long id) { banco.delete(buscar(id)); }
}`;

const errors = `package br.estudo.diario;

import java.util.Map;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

@RestControllerAdvice
public class Erros {
    @ExceptionHandler(Ausente.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public Map<String, String> ausente() {
        return Map.of("erro", "Sessão não encontrada");
    }

    @ExceptionHandler({MethodArgumentNotValidException.class,
        IllegalArgumentException.class, HttpMessageNotReadableException.class})
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, String> invalida() {
        return Map.of("erro", "Informe minutos inteiros de 1 a 999");
    }
}`;

const tests = `package br.estudo.diario;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:teste")
@AutoConfigureMockMvc
@Transactional
class ApiTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;

    @Test void ciclo() throws Exception {
        var criado = mvc.perform(post("/sessoes").contentType("application/json")
                .content("{\\"minutos\\":30}"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.minutos").value(30))
            .andReturn().getResponse();
        long id = json.readTree(criado.getContentAsString()).get("id").asLong();
        String rota = "/sessoes/" + id;
        mvc.perform(get(rota)).andExpect(status().isOk())
            .andExpect(jsonPath("$.minutos").value(30));
        mvc.perform(put(rota).contentType("application/json")
                .content("{\\"minutos\\":45}"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.minutos").value(45));
        mvc.perform(get("/sessoes")).andExpect(jsonPath("$[0].minutos").value(45));
        mvc.perform(delete(rota)).andExpect(status().isNoContent())
            .andExpect(content().string(""));
        mvc.perform(get(rota)).andExpect(status().isNotFound())
            .andExpect(jsonPath("$.erro").exists());
    }

    @Test void rejeitaSemGravar() throws Exception {
        for (String valor : new String[]{"0", "1000", "2.5", "null"}) {
            mvc.perform(post("/sessoes").contentType("application/json")
                    .content("{\\"minutos\\":" + valor + "}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erro").exists());
        }
        mvc.perform(get("/sessoes")).andExpect(jsonPath("$.length()").value(0));
    }
}`;

export const backendChallenge: Lesson = {
  id: 'java-desafio-backend', trackId: 'java-backend', moduleId: 'java-mod-4', order: 0,
  title: 'Desafio final • construa o backend completo do diário',
  category: 'Implementação & Frameworks', estimatedMinutes: 150, expReward: 120,
  summary: 'Parta de uma pasta vazia e entregue uma API CRUD local em Java 21. Use o aplicativo do módulo como cliente real. Tente cada etapa antes de consultar os arquivos de referência.',
  deepDiveSections: [
    {
      heading: '1. Escreva o contrato e monte o projeto',
      content: 'Pare a API anterior com Ctrl+C. Crie uma nova pasta diario-api. Use JDK 21 e Maven 3.9, conferindo java -version e mvn -v. Salve pom.xml na raiz e crie as pastas dos arquivos indicados. Use o pacote br.estudo.diario. Comece pela classe principal e por application.properties. Execute mvn spring-boot:run. A mensagem Started DiarioApplication indica que o servidor está ouvindo. Por enquanto GET /sessoes deve responder 404.',
      keyTakeaways: [
        'Desenhe o contrato. POST /sessoes recebe {"minutos":30} e retorna 201 com id e minutos. GET /sessoes lista registros. GET /sessoes/{id} devolve um ou 404.',
        'PUT /sessoes/{id} recebe a duração substituta e retorna 200. DELETE na mesma rota retorna 204 sem corpo. Use 400 para duração inválida.',
      ],
    },
    {
      heading: '2. Transforme exemplos em testes',
      content: 'Crie ApiTest.java antes das rotas. Execute mvn test e identifique o primeiro status diferente do esperado. Faça uma funcionalidade por vez. Ao criar uma sessão, leia o id devolvido. Um banco pode deixar lacunas mesmo quando os testes desfazem as transações.',
      keyTakeaways: ['Escreva ainda dois casos por conta própria. Aceite 1 e 999. Rejeite uma edição com zero e prove com GET que o valor antigo foi preservado.'],
    },
    {
      heading: '3. Construa de dentro para fora',
      content: 'Modele a entidade e o repositório. Crie o record Saida junto do controller e o serviço Diario. Compile esses arquivos juntos com mvn compile. O Spring injeta o repositório no serviço e o serviço no controller. A entrada validada se transforma em um número. A entidade protege a regra inclusive quando chamada diretamente. O id nasce no servidor.',
      keyTakeaways: [
        'Em editar, a entidade buscada está gerenciada pela JPA. Ao concluir a transação, o Hibernate detecta mudanças e envia UPDATE. Se a exceção de execução escapar, a transação é revertida.',
        'A configuração rejeita números fracionários em vez de truncá-los. O tratamento global transforma falhas conhecidas em JSON sem expor a pilha.',
      ],
    },
    {
      heading: '4. Faça o teste de ponta a ponta',
      content: 'Rode mvn clean verify e depois mvn spring-boot:run. Com o aplicativo Expo Web em http://localhost:8081, salve 30. Copie o id que apareceu. No terminal, edite para 45 e toque em Atualizar. Pare e reinicie o backend na mesma pasta. A sessão ainda deve existir, pois o H2 agora grava no disco. Remova a sessão e confirme o 404. Compare a aba Network do navegador com as instruções SQL no terminal.',
      keyTakeaways: [
        'Entregue o código, os testes, o README com comandos e uma captura de cada status. Não versione target/ nem dados/.',
        'Escopo local e individual. Sem autenticação, todos os clientes com acesso ao servidor compartilham os registros. Para uso público faltam autorização por usuário, HTTPS, migrações e paginação.',
      ],
    },
  ],
  codeExamples: [
    ...mavenSetup.map(example => ({ ...example, id: example.id + '-final', title: example.title.split(' • ')[0] })),
    {
      id: 'diario-properties', title: 'src/main/resources/application.properties', language: 'properties',
      description: 'Em testes o endereço do banco é sobrescrito para usar memória.',
      code: `server.address=127.0.0.1
server.port=8080
spring.datasource.url=jdbc:h2:file:./dados/diario
spring.jpa.hibernate.ddl-auto=update
spring.jpa.open-in-view=false
spring.jpa.show-sql=true
spring.jackson.deserialization.accept-float-as-int=false`,
      securityTip: 'Use criação automática de tabelas e logs SQL só neste exercício local.',
    },
    ...[
      ['src/test/java/br/estudo/diario/ApiTest.java', 'Automatize os critérios de aceite com MockMvc.', tests],
      [main + 'Sessao.java', 'Guarde o estado e proteja o intervalo permitido.', entity],
      [main + 'Sessoes.java', 'O Spring implementa a consulta a partir do nome do método.', repository],
      [main + 'Diario.java', 'Controle a transação e converta entidades para respostas.', service],
      [main + 'SessoesController.java', 'Ligue verbos HTTP a operações do serviço.', controller],
      [main + 'Erros.java', 'Devolva uma mensagem estável para o aplicativo.', errors],
      [main + 'AcessoLocal.java', 'Autorize a origem do Expo Web no navegador.', localCors],
    ].map(([title, description, code]) => ({
      id: 'diario-' + title.split('/').at(-1), title, description, code, language: 'java' as const,
      hideSolution: true,
      securityTip: 'Salve cada classe pública no arquivo indicado. Execute mvn test após montar as camadas.',
    })),
    {
      id: 'diario-curl', title: 'Terminal • verifique a API', language: 'bash',
      description: 'No Bash, execute uma linha de cada vez. Troque o valor de id pelo recebido no POST. Pause antes do DELETE para testar a reinicialização.',
      code: `api=http://127.0.0.1:8080/sessoes
curl -i -H 'Content-Type: application/json' -d '{"minutos":30}' "$api"
id=1
curl -i "$api/$id"
curl -i -X PUT -H 'Content-Type: application/json' -d '{"minutos":45}' "$api/$id"
curl -i "$api"
curl -i -X DELETE "$api/$id"
curl -i "$api/$id"
curl -i -H 'Content-Type: application/json' -d '{"minutos":0}' "$api"`,
      expectedOutput: 'Status na ordem 201, 200, 200, 200, 204, 404 e 400 para um id recém-criado.',
    },
  ],
  proTips: ['Se a porta estiver ocupada, pare o servidor da aula anterior. Se o aplicativo listar dados antigos, verifique o endereço da API e a pasta usada para iniciar o H2.'],
  officialDocs: [{ title: 'Spring Data JPA • transações', provider: 'Spring', url: 'https://docs.spring.io/spring-data/jpa/reference/jpa/transactions.html' }],
  challenge: {
    id: 'challenge:java-desafio-backend', expReward: 250,
    prompt: 'Depois de entregar a API, qual sequência comprova que a edição inválida foi recusada sem perder o registro?',
    codeContext: 'POST 30 → PUT 0 no id criado → GET desse id', correctOptionId: 'c',
    options: [
      { id: 'a', text: '201, 200, 200 com zero', explanation: 'Zero viola o limite inferior.' },
      { id: 'b', text: '201, 400, 404', explanation: 'Recusar uma alteração não deve excluir a sessão existente.' },
      { id: 'c', text: '201, 400, 200 com 30', explanation: 'A validação barra a edição antes do serviço e o GET confirma o estado anterior.' },
    ],
  },
};
