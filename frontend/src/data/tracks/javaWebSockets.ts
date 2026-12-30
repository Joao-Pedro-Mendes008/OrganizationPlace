import type { Lesson, TrackModule } from '../../types/domain.ts';
import type { LessonPrimer } from '../primers.ts';

const pom = `<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.4.1</version>
  </parent>
  <groupId>br.estudo</groupId>
  <artifactId>tempo-real</artifactId>
  <version>1.0.0</version>
  <properties><java.version>21</java.version></properties>
  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-websocket</artifactId>
    </dependency>
  </dependencies>
  <build><plugins><plugin>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-maven-plugin</artifactId>
  </plugin></plugins></build>
</project>`;

const server = `package br.estudo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.socket.*;
import org.springframework.web.socket.config.annotation.*;
import org.springframework.web.socket.handler.TextWebSocketHandler;

@SpringBootApplication
@EnableWebSocket
public class Servidor implements WebSocketConfigurer {
    public static void main(String[] args) {
        SpringApplication.run(Servidor.class, args);
        System.out.println("Pronto em /diario");
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry rotas) {
        rotas.addHandler(new TextWebSocketHandler() {
            @Override
            protected void handleTextMessage(WebSocketSession sessao,
                    TextMessage mensagem) throws Exception {
                String texto = mensagem.getPayload();
                sessao.sendMessage(new TextMessage("Eco " + texto));
            }
        }, "/diario");
    }
}`;

const client = `import java.net.URI;
import java.net.http.*;
import java.util.concurrent.*;

public class Cliente implements WebSocket.Listener {
    private final BlockingQueue<String> respostas = new LinkedBlockingQueue<>();
    private final StringBuilder partes = new StringBuilder();

    @Override
    public CompletionStage<?> onText(WebSocket canal, CharSequence parte, boolean fim) {
        partes.append(parte);
        if (fim) {
            respostas.add(partes.toString());
            partes.setLength(0);
        }
        canal.request(1);
        return null;
    }

    public static void main(String[] args) throws Exception {
        Cliente ouvinte = new Cliente();
        try (var http = HttpClient.newHttpClient()) {
            WebSocket canal = http.newWebSocketBuilder()
                .buildAsync(URI.create("ws://127.0.0.1:8097/diario"), ouvinte)
                .orTimeout(5, TimeUnit.SECONDS).join();
            try {
                for (String texto : args) {
                    canal.sendText(texto, true).join();
                    String resposta = ouvinte.respostas.poll(5, TimeUnit.SECONDS);
                    if (resposta == null) throw new TimeoutException("Sem resposta");
                    System.out.println(resposta);
                }
                canal.sendClose(1000, "Fim").join();
            } catch (Exception erro) {
                canal.abort();
                throw erro;
            }
        }
    }
}`;

const validated = server.replace('sessao.sendMessage(new TextMessage("Eco " + texto));',
`if (!texto.matches("[1-9][0-9]{0,2}")) {
                    sessao.sendMessage(new TextMessage("ERRO minutos"));
                    return;
                }
                int minutos = Integer.parseInt(texto);
                sessao.sendMessage(new TextMessage("OK " + minutos));`);

const retry = `public class Retomada {
    public static void main(String[] args) {
        for (int tentativa = 0; tentativa < 4; tentativa++) {
            int segundos = Math.min(4, 1 << tentativa);
            System.out.println("Esperar " + segundos + " s");
        }
    }
}`;

type Plan = {
  slug: string; title: string; goal: string; analogy: string; mistake: string;
  terms: [string, string][]; steps: [string, string, string][];
  examples: [string, string, string, string][];
  task: string; solution: string; question: string; context: string; correct: string;
  answers: [string, string][]; docs: string;
};
export const socketPrimers: Record<string, LessonPrimer> = {};
function lesson(plan: Plan): Lesson {
  const id = 'java-ws-' + plan.slug;
  socketPrimers[id] = { analogy: plan.analogy, commonMistake: plan.mistake,
    glossary: plan.terms.map(([term, meaning]) => ({ term, meaning })) };
  return {
    id, order: 0, moduleId: 'java-websockets', trackId: 'java-backend',
    title: plan.title, summary: plan.goal, category: 'Dados, ETL & Tempo Real',
    estimatedMinutes: 20, expReward: 120,
    deepDiveSections: plan.steps.map(([heading, content, check]) => ({ heading, content, keyTakeaways: [check] })),
    codeExamples: plan.examples.map(([title, description, code, expectedOutput], index) => ({
      id: id + '-' + index, title, description, code, expectedOutput,
      requiresProject: code === client || code === server || code === validated,
      language: code === pom ? 'xml' : 'java',
    })),
    practice: { prompt: plan.task, solution: plan.solution },
    proTips: [], officialDocs: [{ title: plan.title, url: plan.docs, provider: new URL(plan.docs).hostname }],
    challenge: {
      id: 'challenge:' + id, expReward: 250, prompt: plan.question, codeContext: plan.context,
      correctOptionId: plan.correct, options: plan.answers.map(([text, explanation], i) => ({ id: 'abc'[i], text, explanation })),
    },
  };
}

export const socketModule: TrackModule = {
  id: 'java-websockets', order: 4, level: 'Avançado', title: 'Módulo 4: WebSockets com Java e Spring Boot',
  description: 'Abra um canal local entre dois programas e acompanhe cada mensagem do diário de estudos.',
  lessons: [
    lesson({
      slug: 'servidor', title: 'Do HTTP a uma conexão WebSocket',
      goal: 'Suba um servidor de eco para observar a primeira mensagem de ida e volta.',
      analogy: 'Consultar a cada segundo se uma sessão começou lembra ligar e desligar o telefone várias vezes. Com a ligação aberta, qualquer lado pode falar quando houver novidade.',
      terms: [['Handshake', 'Negociação inicial do protocolo.'], ['Sessão', 'Objeto que representa a conexão com um cliente.'], ['Eco', 'Resposta que devolve o conteúdo recebido.']],
      mistake: 'Abrir /diario na barra de endereço faz um GET comum. Use um cliente WebSocket.',
      steps: [
        ['Quando manter o canal aberto?', 'Para buscar o histórico uma vez, um GET resolve. Para receber atualizações espontâneas, o cliente pode abrir um canal bidirecional. No HTTP/1.1, ele pede Upgrade para websocket. O servidor aceita com 101 Switching Protocols. Daí em diante, os dois podem enviar mensagens pela conexão aberta.', 'Um 101 confirma o canal. A confirmação de uma atividade salva depende da aplicação.'],
        ['Prepare uma pasta vazia', 'Use JDK 21 e Maven 3.9. Confira java -version e mvn -v. Use a porta 8097 para poder manter a API anterior em execução. Salve o pom.xml na raiz e Servidor.java em src/main/java/br/estudo. O pacote br.estudo corresponde a essas pastas.', 'Na raiz, execute mvn spring-boot:run "-Dspring-boot.run.arguments=--server.address=127.0.0.1 --server.port=8097" e deixe esse terminal aberto.'],
        ['Siga o texto até a resposta', 'O Spring associa /diario ao manipulador. Ao chegar uma mensagem de texto, getPayload entrega seu conteúdo. sendMessage escreve na sessão de quem enviou. Em outro terminal, salve o cliente abaixo na raiz e execute java Cliente.java oi.', 'Abra duas instâncias do cliente. Cada uma recebe apenas seu próprio eco.'],
      ],
      examples: [
        ['pom.xml', 'O starter traz o servidor web e o suporte a WebSockets. Rode mvn validate para conferir o projeto.', pom, 'BUILD SUCCESS'],
        ['Servidor.java', 'A anotação EnableWebSocket ativa o registro da rota. Confira a última linha após a inicialização.', server, 'Pronto em /diario'],
        ['Cliente.java', 'Com o servidor ativo, java Cliente.java oi envia o argumento oi e imprime a resposta. Na próxima aula vamos examinar cada etapa.', client, 'Eco oi'],
      ],
      task: 'Mude o prefixo do eco para Recebi e envie a frase Java hoje como uma mensagem.',
      solution: 'Troque "Eco " por "Recebi " em Servidor.java, pare e inicie o servidor novamente. Execute java Cliente.java "Java hoje". As aspas mantêm a frase em um só argumento. Você verá Recebi Java hoje.',
      question: 'Quem recebe a chamada abaixo?', context: 'sessao.sendMessage(new TextMessage("Eco oi"));', correct: 'b',
      answers: [['Todos os conectados', 'Seria necessário selecionar as outras sessões e enviar a cada uma.'], ['O cliente daquela sessão', 'Cada conexão tem sua própria sessão.'], ['Apenas o banco', 'Ainda não há persistência no programa.']],
      docs: 'https://docs.spring.io/spring-framework/reference/web/websocket/server.html',
    }),
    lesson({
      slug: 'cliente', title: 'Cliente Java 21, mensagens e fragmentos',
      goal: 'Envie duas mensagens na mesma conexão. Descubra por que o cliente precisa esperar uma resposta mesmo quando o envio já terminou.',
      analogy: 'Um bilhete pode chegar em duas tiras. Espere a última antes de ler e limpe a mesa antes do próximo bilhete.',
      terms: [['Listener', 'Objeto que o Java chama quando chega um evento.'], ['Fragmento', 'Parte do texto entregue ao método onText.'], ['Fila', 'Estrutura que permite ao leitor retirar primeiro a resposta mais antiga.']],
      mistake: 'Imprimir cada trecho em uma linha pode transformar uma única mensagem em várias.',
      steps: [
        ['Conecte uma vez', 'Deixe o servidor de eco da aula anterior em execução. No outro terminal, rode java Cliente.java 25 40. buildAsync inicia a negociação. join espera o canal abrir. Como a criação fica antes do for, os dois argumentos usam a mesma conexão.', 'Em sendText(texto, true), true indica a última parte daquela mensagem. O canal continua aberto.'],
        ['Acompanhe a primeira volta', 'O servidor recebe 25 e devolve Eco 25. A conclusão de sendText apenas indica que o envio terminou. O listener recebe o retorno em onText. Se chegarem "Eco " e "25", o acumulador junta as partes. Apenas quando fim é verdadeiro a fila recebe a frase completa.', 'A implementação padrão de onOpen pede a primeira entrega. request(1) libera a próxima chamada, inclusive se ainda faltarem partes.'],
        ['Limite a espera e encerre', 'poll espera até cinco segundos pela resposta. A fila permanece vazia se o servidor ficar em silêncio. Nesse caso o programa interrompe o canal com abort. Depois das duas respostas normais, sendClose inicia o encerramento com código 1000.', 'Use este cliente em testes locais controlados. Em produção limite o tamanho acumulado e a fila para evitar consumo ilimitado de memória.'],
      ],
      examples: [
        ['Cliente.java', 'Salve na raiz do projeto e rode java Cliente.java 25 40 com o eco original. O laço aguarda uma resposta por vez.', client, 'Eco 25\nEco 40'],
        ['Partes.java', 'Rode java Partes.java sem servidor. Os três trechos simulam duas mensagens completas.', `public class Partes {
    public static void main(String[] args) {
        String[] trechos = {"Eco ", "25", "Eco 40"};
        boolean[] fim = {false, true, true};
        var texto = new StringBuilder();
        for (int i = 0; i < trechos.length; i++) {
            texto.append(trechos[i]);
            if (fim[i]) {
                System.out.println(texto);
                texto.setLength(0);
            }
        }
    }
}`, 'Eco 25\nEco 40'],
      ],
      task: 'Antes de executar Partes.java, preveja a segunda linha se você remover setLength(0). Depois teste.',
      solution: 'A segunda linha será Eco 25Eco 40. A primeira frase permaneceu no acumulador. Restaure a limpeza depois da impressão.',
      question: 'O primeiro trecho recebido tem fim igual a false. O que fazer?', context: 'onText(canal, "Eco ", false)', correct: 'c',
      answers: [['Fechar o canal', 'Ainda falta parte da mensagem.'], ['Adicionar o trecho à fila como resposta', 'O consumidor receberia uma frase incompleta.'], ['Acumular e solicitar a próxima parte', 'O texto só entra na fila ao receber o trecho final.']],
      docs: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.net.http/java/net/http/WebSocket.Listener.html',
    }),
    lesson({
      slug: 'confiabilidade', title: 'Validação, desconexão e retomada segura',
      goal: 'Transforme o eco em uma validação de minutos. Teste um valor inválido sem interromper os próximos envios.',
      analogy: 'Ao perder uma ligação após fazer um pedido, confirme se ele foi registrado antes de pedir a mesma coisa de novo.',
      terms: [['ACK', 'Confirmação da aplicação com significado combinado entre os dois lados.'], ['Idempotência', 'Repetir a mesma operação mantém o resultado esperado de uma execução.'], ['Backoff', 'Aumento gradual do intervalo entre tentativas.']],
      mistake: 'Interpretar um tempo de espera esgotado como prova de que o servidor não processou o pedido.',
      steps: [
        ['Combine o formato', 'No projeto da primeira aula, substitua Servidor.java pelo arquivo abaixo. Pare o processo anterior e repita o comando de inicialização. O contrato aceita de 1 a 999, sem espaços nem zero à esquerda. ERRO minutos permite corrigir a entrada na mesma conexão. OK significa apenas que o valor passou na validação.', 'Execute java Cliente.java 25 0 40. Confira se a última resposta ainda chega após o erro.'],
        ['Simule uma falha', 'Pare o servidor e execute o cliente de novo. A conexão recusada antes do envio é diferente da perda de uma confirmação após o envio. Em um diário persistente, gere um ID por atividade, envie o mesmo ID na repetição e imponha unicidade por usuário e ID no banco. Confirme só após a transação terminar.', 'Ao reconectar, consulte o histórico a partir do último evento confirmado. Uma nova conexão não recupera sozinha mensagens antigas.'],
        ['Planeje a reconexão', 'Em falhas transitórias, limite as tentativas e varie um pouco os atrasos para que os clientes não voltem todos juntos. Um fechamento normal 1000 dispensa nova tentativa automática. Um 1008 indica violação de política e exige corrigir a causa. Ping e Pong verificam a conexão, sem confirmar gravações.', 'Antes de publicar, use wss com TLS, valide a origem dos navegadores, autentique a sessão, autorize cada ação e imponha limites de tamanho e frequência. O exemplo é local e não autentica usuários.'],
      ],
      examples: [
        ['Servidor.java', 'A expressão aceita primeiro um dígito de 1 a 9 e depois até dois dígitos. A conversão ocorre só depois dessa verificação. Saída no terminal do servidor.', validated, 'Pronto em /diario'],
        ['Cliente.java', 'Execute java Cliente.java 25 0 40 com o novo servidor e compare a segunda linha com a primeira.', client, 'OK 25\nERRO minutos\nOK 40'],
        ['Retomada.java', 'Execute java Retomada.java. O deslocamento dobra o intervalo e min limita a quatro segundos. Este simulador imprime o plano sem abrir conexões.', retry, 'Esperar 1 s\nEsperar 2 s\nEsperar 4 s\nEsperar 4 s'],
      ],
      task: 'Limite cada sessão de estudo a 180 minutos e teste 180, 181 e 5, nessa ordem.',
      solution: 'Depois de parseInt, acrescente if (minutos > 180) { sessao.sendMessage(new TextMessage("ERRO limite")); return; } e reinicie. java Cliente.java 180 181 5 imprime OK 180, ERRO limite e OK 5.',
      question: 'Como evitar duplicar uma atividade se a confirmação se perder?', context: 'Envio de atividade 42 → gravação → conexão interrompida', correct: 'a',
      answers: [['Reusar o ID 42 e verificar a unicidade no servidor', 'A repetição pode devolver o resultado já gravado.'], ['Gerar outro ID a cada tentativa', 'O servidor pode interpretar o segundo ID como outra atividade.'], ['Enviar um Ping', 'O Pong confirma que o outro lado responde, sem indicar o estado da gravação.']],
      docs: 'https://www.rfc-editor.org/rfc/rfc6455',
    }),
  ],
};
