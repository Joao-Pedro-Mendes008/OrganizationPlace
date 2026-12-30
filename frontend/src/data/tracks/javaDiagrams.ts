import type { Lesson } from '../../types/domain.ts';

type Diagram = NonNullable<Lesson['diagram']>;
const diagrams: Record<string, Diagram> = {};
function illustrate(ids: string[], title: string, steps: Diagram['steps']) {
  for (const id of ids) diagrams['java-' + id] = { title, steps };
}

illustrate(['primeiro-programa', 'jvm', 'pacotes'], 'Da linha de código à saída no terminal', [
  ['file', 'Main.java', 'Você salva o texto da classe. O nome Main.java corresponde à classe pública Main.'],
  [
    'gear',
    'javac',
    'O compilador verifica nomes, tipos e sintaxe. Se encontrar um erro, corrija a linha indicada e compile novamente.',
  ],
  [
    'box',
    'Main.class',
    'O arquivo guarda bytecode, instruções que uma máquina virtual Java compatível pode executar.',
  ],
  [
    'screen',
    'JVM',
    'Com java Main, a JVM carrega a classe, chama main e envia a saída de println ao terminal.',
  ],
]);
illustrate(['maven', 'testes', '09-tdd-jvm-tuning-render'], 'O caminho de mvn package', [
  ['file', 'pom.xml', 'O Maven lê as coordenadas e descobre quais plugins e dependências serão necessários.'],
  [
    'gear',
    'compile',
    'O compilador transforma os fontes de src/main/java em arquivos .class dentro de target/classes.',
  ],
  [
    'check',
    'test',
    'Depois de compilar os testes, o plugin Surefire executa os testes unitários encontrados. Uma falha normalmente interrompe o build.',
  ],
  [
    'box',
    'package',
    'Em um projeto do tipo jar, o Maven reúne as classes e os recursos. Para diario na versão 1.0, procure target/diario-1.0.jar.',
  ],
]);
illustrate(['mvc'], 'MVC no terminal • uma cópia livre?', [
  [
    'screen',
    'Entrada',
    'A consulta começa com o título Java e zero cópias livres. A classe de entrada chama Controle.consultar(livro).',
  ],
  ['route', 'Controlador', 'Controle recebe a referência e pergunta ao livro se há exemplares disponíveis.'],
  [
    'book',
    'Modelo',
    'Livro.disponivel() calcula 0 > 0 e devolve false ao controlador. A decisão independe da interface escolhida.',
  ],
  ['route', 'Controlador', 'O controlador entrega à visão o título e o valor lógico retornado pelo modelo.'],
  ['screen', 'Visão', 'Tela.mostrar("Java", false) escolhe a mensagem e exibe Java • Indisponível.'],
]);
illustrate(['ddd'], 'Exemplar 17 • duas tentativas de retirada', [
  [
    'book',
    'Livre',
    'O objeto Codigo guarda 17. O exemplar tem identidade própria e começa com emprestado igual a false.',
  ],
  [
    'gear',
    'Retirada',
    'A primeira chamada a emprestar() encontra a cópia livre. O método muda o estado para true.',
  ],
  [
    'lock',
    'Emprestado',
    'O mesmo código 17 identifica a cópia depois da retirada. O título continua existindo no catálogo.',
  ],
  [
    'stop',
    'Recusa',
    'Uma segunda tentativa encontra true e dispara IllegalStateException. O primeiro empréstimo continua válido.',
  ],
]);
illustrate(
  ['04-spring-di-arquitetura', 'jpa-frontend-integration', 'projeto-diario', 'desafio-backend', 'jdbc'],
  'Camadas de uma aplicação • consultar uma sessão',
  [
    [
      'phone',
      'Interface',
      'Ao tocar na sessão 7, a tela envia GET /sessoes/7 e aguarda a resposta. A tela conhece a URL da API.',
    ],
    [
      'route',
      'Controller',
      'A camada de apresentação recebe a requisição HTTP. O controlador extrai o número 7 e chama o serviço de aplicação.',
    ],
    [
      'gear',
      'Service',
      'O serviço coordena o caso de uso. Confere as permissões e pede ao repositório a sessão. O domínio concentra regras como duração positiva.',
    ],
    [
      'file',
      'Repository',
      'A camada de persistência traduz a busca em uma operação de dados, por exemplo SELECT com um parâmetro para o identificador.',
    ],
    [
      'db',
      'Banco',
      'O banco devolve a linha. O repositório reconstrói o objeto, o serviço prepara o resultado, o controlador devolve HTTP 200 com JSON e a tela mostra a sessão. Se ela não existir, a API pode responder 404.',
    ],
  ],
);
illustrate(
  ['http', 'rn-rede', 'rn-post', 'rn-lista', 'rn-diagnostico', '06-integracao-cors-rfc9457'],
  'O que viaja entre a tela e a API',
  [
    [
      'phone',
      'Aplicativo',
      'O usuário informa 25 minutos. A tela cria um objeto com a propriedade minutos e o valor numérico 25.',
    ],
    [
      'file',
      'Pedido',
      'JSON.stringify produz o texto {"minutos":25}. O cliente envia esse corpo com POST /sessoes e Content-Type: application/json.',
    ],
    [
      'gear',
      'Servidor',
      'A API converte o JSON em um objeto Java, valida a duração e salva o registro. Neste exemplo, o banco atribui o identificador 7.',
    ],
    [
      'check',
      'Resposta',
      'O servidor responde 201 Created com {"id":7,"minutos":25}. O cliente verifica o status antes de interpretar o corpo.',
    ],
    [
      'screen',
      'Tela',
      'A tela lê o JSON, atualiza a lista e mostra a nova sessão. Um erro de validação deve manter os dados digitados para correção.',
    ],
  ],
);
illustrate(['ws-servidor', 'ws-cliente', 'ws-confiabilidade'], 'Uma conexão, várias mensagens', [
  [
    'screen',
    'Cliente',
    'O navegador inicia uma conexão WebSocket. Em HTTP/1.1, pede a mudança de protocolo com Upgrade.',
  ],
  [
    'route',
    'Servidor',
    'Após validar a solicitação, o servidor responde 101 Switching Protocols. A conexão permanece aberta.',
  ],
  [
    'file',
    'Mensagem',
    'O cliente envia um quadro de texto. O servidor lê a mensagem e escolhe os destinatários autorizados.',
  ],
  [
    'phone',
    'Destinatário',
    'Outra conexão já aberta recebe a mensagem. O evento de chegada permite atualizar a interface sem consultar o servidor repetidamente.',
  ],
]);
illustrate(['colecoes', 'lambdas', '03-collections-generics-streams'], 'Uma sequência de transformações', [
  [
    'box',
    'Lista',
    'Começamos com [10, 25, 30]. stream() cria uma sequência de processamento a partir desses valores.',
  ],
  ['route', 'filter', 'O predicado n -> n >= 20 deixa passar 25 e 30. O número 10 não atende à condição.'],
  ['gear', 'map', 'A função n -> n * 2 transforma 25 em 50 e 30 em 60. A lista original continua intacta.'],
  [
    'check',
    'toList',
    'A operação terminal dispara o processamento e coleta [50, 60]. Na execução sequencial cada item pode passar por todas as etapas antes do próximo.',
  ],
]);
export function addDiagram(lesson: Lesson) {
  if (diagrams[lesson.id]) lesson.diagram = diagrams[lesson.id];
}
