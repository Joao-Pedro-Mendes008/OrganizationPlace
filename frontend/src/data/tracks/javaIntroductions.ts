import type { Lesson } from '../../types/domain.ts';

function intro(question: string, definition: string, example: string) {
  return { question, definition, example };
}

// Start with the terms in the title, before the exercise or its technical vocabulary.
export const javaIntroductions: Record<string, NonNullable<Lesson['introduction']>> = {
  'java-primeiro-programa': intro(
    'O que é Java e para que serve o JDK?',
    'Java é uma linguagem para escrever instruções que o computador pode executar. Um programa é um conjunto dessas instruções. O JDK (Java Development Kit) é o conjunto de ferramentas para criar e executar programas Java. O número 21 identifica a versão que usaremos.',
    'Imagine que você quer exibir uma saudação. Você escreve a instrução em um arquivo de texto chamado Main.java. Uma ferramenta chamada compilador (javac) verifica e traduz o texto. O comando java inicia a máquina virtual, que executa as instruções traduzidas. Só então a saudação aparece.',
  ),
  'java-variaveis': intro(
    'O que são variáveis, operadores e conversões?',
    'Uma variável é um nome que permite guardar e consultar um valor. O tipo indica que valores ela aceita. Por exemplo, int guarda números inteiros e double representa números que podem ter parte decimal. Um operador é um símbolo que manda fazer algo com os valores, como somar (+) ou dividir (/). Converter é representar um valor em outro tipo.',
    'Se duas sessões somam 45 minutos, a média é 22,5. Em Java, 45 / 2 divide dois inteiros e produz 22. Converter um deles antes da conta, como em 45 / 2.0, produz 22.5. Converter o resultado depois só daria 22.0, porque a fração já se perdeu.',
  ),
  'java-ler-chamadas': intro(
    'O que significa chamar um método?',
    'Um método é uma operação com nome. A chamada é a instrução que pede para executar essa operação agora. Os parênteses delimitam os dados enviados, chamados argumentos. O resultado que volta para quem fez o pedido se chama retorno.',
    'Se nome guarda "Bia", leia nome.startsWith("B") como uma pergunta sobre esse texto. Ele começa com B? O ponto liga o texto à operação, "B" é o argumento e true significa sim. Já nome.length() dispensa argumentos e devolve o número 3.',
  ),
  'java-entrada': intro(
    'Como o que você digita vira uma decisão?',
    'O terminal é uma janela de texto onde você pode executar comandos e conversar com um programa. Entrada é o dado que chega ao programa. Ao ler uma linha, você recebe uma String, o tipo de Java que representa uma sequência de caracteres. Uma condição é uma pergunta com resposta verdadeira ou falsa que permite escolher o próximo passo.',
    'Ao digitar 18, você pode receber o texto "18". Para conferir uma idade mínima, transforme o texto no número 18 e pergunte se ele é maior ou igual a 18. Para guardar um código como "0018", mantenha o texto para preservar os zeros.',
  ),
  'java-lacos': intro(
    'Como guardar vários valores e percorrê-los?',
    'Um array ou vetor é uma sequência de posições de tamanho fixo, numeradas a partir de zero. Uma matriz em Java é um array de arrays, que podemos organizar em linhas e colunas. Um laço repete instruções. Já switch escolhe o que executar de acordo com um valor.',
    'Guarde os minutos de segunda a domingo em sete posições. Um laço visita as posições 0 a 6 para somar a semana. Para comparar semanas, use uma linha por semana e uma coluna por dia. Um switch pode decidir se a opção do menu pede a soma ou a média.',
  ),
  'java-criar-metodos': intro(
    'O que são os parâmetros e o retorno de um método?',
    'Definir um método é dar nome a uma sequência de instruções para poder usá-la várias vezes. Os parâmetros são os nomes e tipos dos dados que o método espera receber. O retorno é o valor que ele entrega a quem o chamou. A palavra void indica que o método não entrega um valor.',
    'Pense em restantes(meta, feitos). Os nomes meta e feitos identificam os parâmetros. Na chamada restantes(60, 25), os valores 60 e 25 ocupam esses lugares na mesma ordem. O método devolve 35. Tanto o aviso quanto o relatório podem usar esse número sem repetir a subtração.',
  ),
  'java-metodos': intro(
    'Como o Java escolhe um método e que dados ele recebe?',
    'Um método reúne instruções sob um nome. Escopo é a região do código em que um nome pode ser usado. Sobrecarga permite declarar métodos de mesmo nome com parâmetros diferentes em quantidade, tipo ou ordem dos tipos. Passagem por valor significa que cada parâmetro recebe uma cópia do valor enviado.',
    'Ao passar uma nota inteira, alterar a cópia dentro do método deixa a nota original intacta. Ao passar uma lista, o valor copiado é uma referência, uma forma de chegar à lista. As duas referências chegam à mesma lista. Por isso adicionar uma nota nela afeta o que você vê fora do método.',
  ),
  'java-01-sintaxe-tipos-memoria': intro(
    'O que fica na memória e por que usar BigDecimal?',
    'Memória é o espaço onde o programa mantém dados enquanto roda. Uma variável de tipo primitivo, como int, guarda diretamente um valor. Uma variável de tipo de objeto guarda uma referência que permite alcançar esse objeto ou null quando não aponta para nenhum. BigDecimal é uma classe de Java para representar números decimais com precisão controlada.',
    'Em um caixa, três itens de R$ 0,10 devem somar R$ 0,30. O tipo double usa frações binárias que aproximam alguns centavos. Construir BigDecimal a partir do texto "0.10" preserva o decimal exato. Ao dividir uma conta em três, você ainda precisa decidir como arredondar os centavos.',
  ),
  'java-classes': intro(
    'O que uma classe descreve?',
    'Uma classe é a definição de um tipo de objeto. Ela descreve os dados que ele guarda e as operações que oferece. Um objeto é uma ocorrência concreta desse tipo. O construtor é o trecho chamado na criação para preparar o objeto. Encapsulamento é controlar o acesso aos dados para manter as regras válidas.',
    'A classe Conta pode definir saldo e saque. Ao criar a conta de Lia, o construtor confere o saldo inicial. Se o saldo ficar privado e só puder mudar por operações da conta, o método de saque consegue recusar uma retirada de 80 quando há apenas 50.',
  ),
  'java-polimorfismo': intro(
    'Como representar várias formas de calcular uma tarifa?',
    'Abstração é escolher o que importa para usar algo e deixar os detalhes internos de lado. Herança permite criar uma classe especializada a partir de outra. Composição é montar um objeto que usa outros objetos para fazer parte do trabalho. Polimorfismo permite usar a mesma operação com objetos de tipos diferentes, cada um com seu comportamento.',
    'Um pedido precisa perguntar quanto custa a entrega. Essa pergunta é a abstração. EntregaExpressa pode herdar de Entrega. O pedido guarda uma entrega, o que exemplifica composição. Ao chamar calcular(), o resultado depende da entrega escolhida. Esse é o polimorfismo em ação.',
  ),
  'java-02-poo-records-sealed': intro(
    'O que é POO e como ela organiza as regras?',
    'POO significa programação orientada a objetos. Organizamos o programa em objetos com dados e responsabilidades. Encapsular é proteger as regras que alteram esses dados. Uma interface define um contrato de operações. Um record é uma declaração compacta para representar dados. Uma classe ou interface sealed restringe quais tipos podem estendê-la ou implementá-la diretamente.',
    'Um pagamento pode terminar em aprovação, recusa ou revisão. Uma interface sealed permite limitar as respostas diretas a esses três tipos. Cada resposta pode ser um record com seus próprios dados, como o motivo da recusa. A tela consegue distinguir os casos sem adivinhar o significado de um campo vazio.',
  ),
  'java-colecoes': intro(
    'O que muda entre lista, conjunto, mapa e fila?',
    'Uma coleção reúne elementos. List é uma lista ordenada por posição que aceita repetições. Set é um conjunto que evita duplicatas. Uma fila (Queue) organiza a retirada dos elementos, muitas vezes por ordem de chegada. Map é um mapa que associa cada chave a um valor. Igualdade de objetos é a regra que determina quando dois objetos contam como equivalentes.',
    'Se Ana se inscrever duas vezes, a lista de tentativas terá dois registros. Um conjunto de números de matrícula contará uma pessoa. Um mapa permite achar o nome pela matrícula. Uma fila por chegada indica quem atender primeiro. Usar só o nome como critério confundiria duas pessoas chamadas Ana.',
  ),
  'java-erros': intro(
    'Qual é a diferença entre validar, tratar uma exceção e depurar?',
    'Validação é conferir se um dado satisfaz as regras antes de usá-lo. Uma exceção é um objeto que sinaliza um problema e interrompe o caminho normal do programa até que algum trecho a trate. Depuração é investigar a execução para descobrir onde e por que o comportamento se desviou do esperado.',
    'Se o aluno digitar "dez", tentar converter esse texto diretamente em inteiro gera uma exceção. Se digitar -10, a conversão funciona, mas a validação deve recusar minutos negativos. Se -10 aparecer no relatório, depure acompanhando o valor desde a leitura até a gravação.',
  ),
  'java-generics': intro(
    'O que são Generics e para que servem?',
    'Generics, ou tipos genéricos, são um recurso do Java que permite escrever uma classe, interface ou método deixando um tipo para ser escolhido no uso. Em List<T>, a letra T representa o tipo dos elementos. Em List<String>, escolhemos texto. Em List<Integer>, escolhemos números inteiros. Assim, quem escreveu o código da lista pôde fazê-lo uma só vez para esses diferentes usos.',
    'Imagine uma lista de nomes declarada como List<String>. Adicionar "Ana" é válido. Tentar adicionar o número 42 faz o compilador apontar o erro antes de o programa rodar. Essa conferência antecipada se chama verificação estática. Ao ler um nome da lista, o Java já sabe que o resultado tem tipo String.',
  ),
  'java-lambdas': intro(
    'O que são lambdas e como elas entram em uma Stream?',
    'Uma lambda é uma forma curta de escrever um comportamento para passar a outro código. Uma interface funcional define uma única operação abstrata, ou seja, a tarefa que a lambda precisa cumprir. Uma Stream é uma sequência de elementos que pode passar por operações como filtrar e transformar. Optional representa um resultado que pode estar presente ou ausente.',
    'Ao procurar um nome, a lambda nome -> !nome.isBlank() recebe um texto e responde se ele tem conteúdo. A seta separa a entrada da resposta. A Stream usa essa regra para filtrar nomes. Pedir o primeiro nome válido devolve um Optional porque todos podem estar em branco.',
  ),
  'java-03-collections-generics-streams': intro(
    'Como coleções, Generics e Streams trabalham juntos?',
    'O Java Collections Framework reúne estruturas para organizar dados. Collections também é o nome da classe com utilitários para coleções. Generics especificam os tipos aceitos. Uma API é o conjunto de operações oferecidas a quem usa um recurso. A API de Streams oferece operações para processar sequências. Tratar exceções com segurança é lidar com falhas previstas sem esconder sua causa.',
    'Ao somar pontos, um Map<String, Integer> associa o nome de cada trilha a um inteiro. Uma Stream pode percorrer os registros e agrupá-los por trilha. Se um registro trouxer "dez" no campo numérico, identificar a linha inválida permite corrigir o lote. Substituir silenciosamente por zero mudaria o total.',
  ),
  'java-algoritmos': intro(
    'O que é um algoritmo e como comparar seu custo?',
    'Um algoritmo é uma sequência de passos para resolver um problema. Ordenação coloca os dados em uma ordem definida. Busca binária procura em dados ordenados descartando metade das possibilidades a cada comparação. Recursão ocorre quando um método chama a si mesmo com um problema menor até chegar a um caso de parada. Custo mede o trabalho ou a memória exigidos conforme a entrada cresce.',
    'Para achar 9 em [2, 5, 7, 9, 12], compare primeiro com 7. Como 9 é maior, procure apenas em [9, 12]. Repetir a busca nesse trecho menor pode ser feito por recursão ou por um laço. Se a lista estivesse embaralhada, descartar a metade esquerda poderia eliminar a resposta.',
  ),
  'java-datas': intro(
    'Qual é a diferença entre uma data, um instante e uma duração?',
    'Data é um dia no calendário. Instante é um ponto na linha do tempo. Um fuso horário reúne as regras que convertem um instante em data e hora de uma região. Duração mede o tempo transcorrido entre dois instantes. Formatação é a escolha de como exibir esses dados em texto.',
    'Às 02h de 10 de maio de 2025 em UTC, a referência mundial de horário, ainda eram 23h do dia 9 em São Paulo. O mesmo estudo entra em dias diferentes conforme o fuso. Uma sessão de 30 minutos continua durando 30 minutos, mesmo que o relatório mostre a data como 09/05/2025.',
  ),
  'java-arquivos': intro(
    'Como o Java transforma bytes de um arquivo em texto?',
    'Um arquivo guarda dados em unidades chamadas bytes. UTF-8 é uma regra para converter caracteres em bytes e vice-versa. NIO (New I/O) é um conjunto de recursos do Java para entrada e saída de dados, incluindo caminhos e arquivos. Fechar um recurso é liberar o acesso que o programa manteve aberto durante a leitura ou escrita.',
    'Ao salvar "ação", o programa usa mais de um byte para representar cada letra acentuada em UTF-8. Ler com a mesma codificação recupera a palavra. Ao processar um relatório grande linha a linha, feche a leitura mesmo se uma linha provocar uma falha.',
  ),
  'java-projeto-cli': intro(
    'O que é uma aplicação de terminal?',
    'Uma aplicação de terminal recebe instruções em texto e pode imprimir resultados na mesma janela. Essa forma de interação se chama interface de linha de comando, ou CLI. Cada informação fornecida depois do nome do programa pode ser recebida como um argumento. O diário é o programa que vai interpretar esses dados como sessões de estudo.',
    'Pense em duas sessões de Java, de 20 e 15 minutos. O terminal entrega textos. O diário precisa separar a disciplina dos minutos, validar os números e reunir os registros da mesma disciplina. O resultado esperado para Java é 35 minutos.',
  ),
  'java-pacotes': intro(
    'Como o Java organiza e encontra classes?',
    'Um pacote dá um nome comum a um grupo de classes, como diario.modelo. Um JAR (Java Archive) é um arquivo que reúne classes compiladas e outros recursos. O classpath é a lista de locais onde o Java procura classes e recursos fora dos módulos nomeados. O JPMS é o sistema de módulos do Java. Um módulo nomeado declara de quais módulos depende e quais pacotes disponibiliza.',
    'Duas bibliotecas podem ter uma classe chamada Sessao. O pacote identifica qual você quer usar. Para encontrá-la, o Java ainda precisa localizar a pasta ou o JAR correspondente. Em um projeto modular, o caminho de módulos permite localizar módulos, e as declarações de acesso determinam quais classes públicas podem ser usadas de fora.',
  ),
  'java-bibliotecas': intro(
    'O que diferencia JDK, biblioteca e framework?',
    'O JDK é o kit para desenvolver em Java. Ele inclui ferramentas e uma biblioteca padrão. Uma biblioteca é um conjunto de código pronto que você chama para resolver tarefas. Um framework fornece uma estrutura para o aplicativo e decide quando chamar partes do seu código. Uma dependência é um componente de que o projeto precisa para funcionar ou ser construído.',
    'Para transformar um texto em data, seu código chama uma operação da biblioteca padrão. Para atender um pedido da internet com Spring, você escreve o método que fornece a resposta e indica seu endereço. O framework recebe o pedido e chama seu método. A diferença aparece em quem inicia a chamada.',
  ),
  'java-testes': intro(
    'O que são Maven, JUnit e desenvolvimento guiado por testes?',
    'Maven é uma ferramenta que organiza a construção do projeto, obtém bibliotecas e coordena a compilação e os testes. JUnit 5 é um framework para escrever e executar verificações automáticas em Java. No desenvolvimento guiado por testes (TDD), você escreve um teste que falha pela falta de uma regra, implementa o necessário para passar e melhora o código mantendo o teste funcionando.',
    'Antes de implementar o cálculo de uma meta de 60 minutos, registre que, após 65 minutos de estudo, devem faltar zero. O teste expõe uma subtração que devolveria -5. Corrija a regra e rode a verificação novamente. O Maven pode repetir esse teste junto com os demais a cada alteração.',
  ),
  'java-http': intro(
    'O que viaja em uma conversa HTTP?',
    'HTTP é um protocolo, um conjunto de regras para trocar pedidos e respostas. O cliente envia uma requisição a um endereço e o servidor responde com um código de status e, às vezes, dados. JSON é um formato de texto para representar esses dados. HttpClient é a classe da biblioteca Java que permite ao programa fazer pedidos HTTP.',
    'Ao consultar uma sessão, o cliente pode receber o status 200, indicando sucesso, e o texto {"minutos":30}. Nesse JSON, minutos é o nome do campo e 30 é o valor numérico. Um status 404 indica que o recurso não foi encontrado. Por isso o cliente confere o status antes de interpretar os dados.',
  ),
  'java-jdbc': intro(
    'Como um programa Java conversa com um banco de dados?',
    'SQL é a linguagem usada para consultar e alterar dados organizados em tabelas. JDBC é a API do Java para enviar essas instruções por meio de um driver, o componente que sabe falar com o banco escolhido. Um parâmetro reserva um lugar para um valor separado do comando SQL. Uma transação agrupa operações para confirmar ou desfazer as mudanças em conjunto.',
    'Imagine mover 20 minutos de uma disciplina para outra. Os minutos entram como parâmetro. A primeira atualização desconta 20 e a segunda acrescenta 20. Se a segunda falhar, desfazer a transação impede que o aluno perca tempo registrado.',
  ),
  'java-04-spring-di-arquitetura': intro(
    'O que é Spring Boot e por que dividir o programa em camadas?',
    'Spring é um framework que cria e conecta objetos do aplicativo. Spring Boot 3 é a versão 3 do projeto que facilita iniciar e configurar aplicações Spring. Injeção de dependências é entregar a um objeto os colaboradores de que precisa, por exemplo pelo construtor. Arquitetura em camadas separa responsabilidades para que cada parte tenha uma tarefa clara.',
    'Em uma busca de curso, o controlador recebe o pedido, o serviço aplica a regra de negócio e o repositório consulta os dados. Se o serviço precisa do repositório, o Spring pode entregá-lo ao criar o serviço. Assim, um teste pode fornecer um repositório simulado sem abrir o banco.',
  ),
  'java-jpa-frontend-integration': intro(
    'O que são JPA, o problema N+1 e o HikariCP?',
    'JPA é o conjunto de regras para associar objetos Java a registros de um banco relacional. Spring Data JPA facilita criar repositórios que usam essas regras. N+1 é o problema de fazer uma consulta inicial e mais uma para cada resultado. HikariCP gerencia um conjunto de conexões reutilizáveis com o banco. Dimensioná-lo é decidir quantas conexões simultâneas permitir.',
    'Uma tela busca 20 cursos e depois consulta o professor de cada curso separadamente. São 21 consultas. Trazer os dados necessários juntos pode reduzir as viagens ao banco. Aumentar o número de conexões permite mais trabalho simultâneo, mas o pedido ainda faria 21 consultas.',
  ),
  'java-06-integracao-cors-rfc9457': intro(
    'Que regras ligam o formulário ao servidor?',
    'Frontend é a parte que o usuário vê e controla. Backend é a parte que recebe pedidos e aplica regras no servidor. Bean Validation permite declarar restrições nos dados de objetos Java. CORS é o mecanismo pelo qual o navegador verifica se uma página pode acessar uma resposta de outra origem. A RFC 9457 é uma especificação para descrever problemas em respostas HTTP de forma padronizada.',
    'Se uma tela envia zero minutos, o servidor pode rejeitar o valor e responder com um problema explicando o motivo. A aplicação pode incluir uma lista de campos inválidos como extensão desse formato. Se a origem da tela não tiver permissão de leitura, o navegador pode impedir que ela veja até essa explicação.',
  ),
  'java-reflexao': intro(
    'Como uma biblioteca descobre o que fazer com o seu código?',
    'Metadados são informações que descrevem outros dados ou partes do programa. Uma anotação é uma marca iniciada por @ que associa metadados a uma declaração. Reflexão é o recurso do Java que permite examinar classes, campos e métodos enquanto o programa roda e descobrir, entre outras coisas, anotações preservadas para esse momento.',
    'Quando você marca um método com @Test, a marca informa que ele é um teste. O JUnit pode procurar os métodos marcados e executá-los. A anotação sozinha é uma descrição. O comportamento vem do código que lê essa descrição.',
  ),
  'java-concorrencia': intro(
    'O que pode acontecer quando duas threads usam o mesmo dado?',
    'Uma thread é um fluxo de execução dentro do programa. Visibilidade trata de quando uma thread consegue observar uma alteração feita por outra. Atomicidade é a garantia de que uma operação se comporta como um passo indivisível para as demais. Sincronização é a coordenação dos acessos para garantir a ordem e a visibilidade necessárias.',
    'Duas threads leem um contador com valor 7. Cada uma soma 1 e grava 8. O esperado era 9. Mesmo que ambas enxerguem cada gravação, ler, somar e gravar ainda são passos separados. Proteger a sequência inteira com o mesmo bloqueio evita que as duas usem o mesmo valor inicial.',
  ),
  'java-executores': intro(
    'Quem executa uma tarefa e como acompanhar o resultado?',
    'Um executor é um componente que recebe tarefas e organiza sua execução. Um Future é um objeto que representa o resultado de uma tarefa que pode ainda estar em andamento. Interrupção é um sinal para que uma thread responda a um pedido de parada. Um limite de carga restringe quanto trabalho pode ocupar um recurso ao mesmo tempo.',
    'Se 100 relatórios precisam de um serviço que aceita cinco chamadas simultâneas, permita que apenas cinco o utilizem por vez. O executor organiza as tarefas e cada Future permite consultar seu término. Se o usuário cancelar, a tarefa precisa respeitar a interrupção e liberar os recursos que ocupou.',
  ),
  'java-jvm': intro(
    'O que a JVM faz enquanto o programa roda?',
    'A JVM é a máquina virtual que executa as instruções compiladas do Java, chamadas bytecode. A coleta de lixo recupera memória de objetos que já não podem ser alcançados pelo programa. O compilador JIT (Just-In-Time) traduz trechos durante a execução para instruções do processador. O JFR (Java Flight Recorder) registra eventos da JVM para investigar o desempenho.',
    'Se o diário fica lento ao gerar relatórios, uma gravação do JFR pode mostrar onde o programa cria muitos objetos e quando houve pausas da coleta. Compare os horários com a lentidão percebida. Uma pausa que ocorreu muito depois do atraso não explica aquele pedido.',
  ),
  'java-spring-security-jwt-pii': intro(
    'Qual é o papel de Spring Security, JWT, BCrypt e criptografia?',
    'Spring Security 6 é um framework que ajuda a verificar a identidade de quem faz um pedido e decidir o que essa pessoa pode acessar. JWT é um formato de token, uma credencial que pode transportar declarações assinadas sobre o usuário. BCrypt transforma uma senha em um resumo para conferência. PII são dados que identificam pessoas. A criptografia permite proteger dados e recuperá-los com a chave adequada.',
    'No login, o servidor confere a senha com BCrypt. Nos pedidos seguintes, pode verificar a assinatura e a validade de um JWT antes de autorizar o acesso. Quem tem um JWT apenas assinado consegue ler seu conteúdo. Por isso evite incluir dados pessoais desnecessários, como o CPF, no token.',
  ),
  'java-foundations-parallelism': intro(
    'Como concorrência e paralelismo se diferenciam?',
    'Concorrência é lidar com tarefas cujos períodos de execução se sobrepõem, inclusive alternando entre elas. Paralelismo é executar trabalho simultaneamente, por exemplo em dois núcleos do processador. Virtual threads são fluxos leves gerenciados pela JVM, úteis quando há muita espera. CompletableFuture representa um resultado futuro e permite definir o que fazer quando ele chegar.',
    'O painel precisa de notas e presença. Enquanto uma consulta espera a rede, a outra pode avançar. Isso já é concorrência, mesmo em um único núcleo. Com CompletableFuture você pode combinar as respostas quando ambas chegarem. Uma thread virtual reduz o custo de esperar, mas o banco continua tendo capacidade limitada.',
  ),
  'java-09-tdd-jvm-tuning-render': intro(
    'O que estamos testando e o que estamos ajustando?',
    'Um teste de integração verifica partes do sistema trabalhando juntas. MockMvc simula requisições na camada web do Spring sem abrir uma porta de rede. TDD é desenvolver a partir de testes que primeiro falham. Tuning da JVM é ajustar a máquina virtual com base em medições. Docker empacota o aplicativo e seu ambiente em uma imagem. Render é uma plataforma que pode executar essa imagem em um ambiente isolado, o contêiner.',
    'Para confirmar que um pedido com zero minutos recebe status 400, use MockMvc com a validação configurada. Para saber se o aplicativo cabe na memória disponível no Render, execute o contêiner com limite semelhante e meça o consumo. São perguntas diferentes sobre o mesmo serviço.',
  ),
  'java-projeto-diario': intro(
    'Quais peças formam o diário de estudos?',
    'O diário é um serviço que recebe pedidos para registrar e consultar sessões de estudo. Spring Boot inicia a aplicação e configura a infraestrutura web. JPA define como os objetos que representam sessões correspondem aos dados das tabelas. MockMvc permite testar o caminho de um pedido dentro da aplicação sem precisar de uma tela ou de uma conexão de rede.',
    'Imagine salvar 25 minutos. O controlador recebe o número, a regra confere se ele é permitido e o repositório grava a sessão. O teste envia o mesmo pedido pelo MockMvc e confere a resposta. Um segundo pedido com zero verifica se o serviço protege os dados mesmo quando alguém ignora o formulário.',
  ),
  'java-ws-servidor': intro(
    'O que é um WebSocket e como ele começa?',
    'HTTP organiza a comunicação em pedidos e respostas. WebSocket é um protocolo que mantém um canal aberto para que os dois lados possam enviar mensagens por iniciativa própria. Na abertura com HTTP/1.1, o cliente pede uma troca de protocolo. Se o servidor aceitar, a conexão passa a transportar mensagens WebSocket.',
    'Ao consultar o histórico de uma conversa, um pedido HTTP pode bastar. Para receber uma mensagem assim que outra pessoa a envia, o servidor pode usar o canal WebSocket aberto. Um servidor de eco devolve o que recebeu e permite observar essa ida e volta antes de criar um chat.',
  ),
  'java-ws-cliente': intro(
    'O que o cliente WebSocket recebe?',
    'Cliente é o programa que inicia a conexão com o servidor. O Java 21 inclui um cliente WebSocket na biblioteca java.net.http. Uma mensagem é uma unidade de informação enviada pela aplicação. Um fragmento é uma parte dela. O cliente pode ser avisado várias vezes até receber a mensagem inteira.',
    'Se o texto "30 minutos" chegar como "30 mi" e "nutos", a primeira parte ainda não representa a mensagem completa. Guarde cada pedaço na ordem de chegada. Quando o aviso indicar que aquele é o último, junte os pedaços, entregue o texto à aplicação e prepare espaço para a próxima mensagem.',
  ),
  'java-ws-confiabilidade': intro(
    'O que significa retomar uma conversa com segurança?',
    'Validação é conferir o formato e as regras de cada mensagem. Desconexão é o fim do canal entre cliente e servidor. Reconectar abre um novo canal. Retomar exige descobrir quais mensagens já foram processadas e quais ainda faltam. O WebSocket por si só não mantém esse histórico depois da queda.',
    'Se a rede cair depois de salvar 30 minutos e antes de chegar a confirmação, o cliente fica sem saber se a gravação ocorreu. Um identificador único por envio permite ao servidor reconhecer uma repetição se ele mantiver esse registro. Já um valor inválido deve ser corrigido antes de tentar novamente.',
  ),
  'java-rn-typescript': intro(
    'O que é TypeScript e por que usá-lo na tela?',
    'Java e JavaScript são linguagens diferentes. TypeScript acrescenta ao JavaScript uma forma de descrever e verificar tipos antes da execução. No diário, o servidor usa Java e a tela usa TypeScript. Cada lado tem seu próprio código e os dois combinam como representar os dados que vão trocar.',
    'Se a tela espera uma sessão com o campo minutos do tipo number, o TypeScript pode apontar quando seu código coloca "25" ali em vez de 25. Dados recebidos pela rede chegam durante a execução. A tela ainda precisa verificar se o que chegou tem o formato combinado.',
  ),
  'java-rn-tela': intro(
    'O que são React Native e Expo?',
    'React Native é um framework para construir interfaces de aplicativos com componentes React. Um componente é uma parte da tela descrita pelo código, como um campo ou uma linha de texto. Expo é um conjunto de ferramentas e bibliotecas para criar, executar e distribuir aplicativos React Native, inclusive com uma versão para a web.',
    'Para exibir o diário, use um componente View para agrupar o conteúdo e um Text para mostrar o título. O Expo ajuda a iniciar o projeto e abrir a tela durante o desenvolvimento. Alterar o texto visível é uma mudança no componente. Nenhuma consulta ao servidor é necessária para mostrar um título fixo.',
  ),
  'java-rn-estado': intro(
    'O que é o estado da tela e quando entra o JSON?',
    'Estado é a informação que um componente mantém entre atualizações da interface. Quando o estado muda, o React pode desenhar a tela de novo com o valor atualizado. JSON é um formato de texto usado para trocar dados com o servidor. Preparar o JSON é escolher os campos e os tipos que o servidor espera e convertê-los em texto.',
    'Ao digitar 30, o campo entrega o texto "30". O estado pode guardar esse texto enquanto você edita. Ao enviar, confira se o campo foi preenchido e converta o valor em número. Em {"minutos":30}, a ausência de aspas ao redor de 30 informa que o valor enviado é numérico.',
  ),
  'java-rn-rede': intro(
    'Como URL, porta, origem e CORS se relacionam?',
    'Uma URL é o endereço de um recurso. A porta identifica o ponto de atendimento de um serviço na máquina. No navegador, a origem reúne protocolo, nome da máquina e porta. CORS é o mecanismo que usa informações da resposta do servidor para dizer ao navegador quais outras origens podem ler os dados.',
    'Uma página em http://localhost:8081 e uma API em http://localhost:8080 ficam na mesma máquina, mas têm origens diferentes por causa da porta. Para certos pedidos, o navegador envia antes uma consulta OPTIONS para verificar permissões. Em um celular, localhost aponta para o próprio aparelho.',
  ),
  'java-rn-post': intro(
    'O que acontece entre fetch, POST e INSERT?',
    'fetch é a função que a tela usa para iniciar uma requisição HTTP. POST é o método HTTP usado aqui para pedir a criação de uma sessão. INSERT é a instrução SQL para inserir uma linha em uma tabela. O backend recebe o pedido e decide se deve gravar os dados.',
    'Ao tocar em Salvar, a tela envia 30 minutos. O servidor valida o número, solicita a gravação e pode devolver o status 201 com o identificador criado. Se receber zero e responder 400, o pedido chegou ao servidor, mas a validação impediu a inserção.',
  ),
  'java-rn-lista': intro(
    'Como GET, SELECT e FlatList levam os dados até a tela?',
    'GET é o método HTTP para pedir uma representação de um recurso. SELECT é a instrução SQL que consulta dados no banco. FlatList é o componente do React Native que recebe uma lista e uma função para desenhar cada item conforme necessário. O servidor liga a consulta do banco ao pedido da tela.',
    'Quando o aluno abre o histórico, a tela pede as sessões. O banco devolve linhas para o servidor, que as transforma em dados JSON. A tela lê a resposta e entrega a lista à FlatList. Se a resposta for uma lista vazia, a consulta pode ter funcionado perfeitamente e ainda não haver registros.',
  ),
  'java-rn-diagnostico': intro(
    'O que significa diagnosticar uma falha de integração?',
    'Diagnosticar é localizar a causa de um problema por meio de evidências. Integração é a troca de dados entre partes do sistema. Na conversa entre tela e servidor, cada etapa tem uma entrada e uma saída. Procure a primeira etapa em que o resultado observado difere do esperado.',
    'Se uma sessão não aparece, confira o envio, o status recebido e o conteúdo da consulta seguinte. Um status 400 indica que o servidor respondeu e recusou o pedido. Se a consulta já devolve a sessão correta, examine como a tela atualiza a lista antes de alterar a gravação.',
  ),
  'java-desafio-backend': intro(
    'O que significa entregar o backend completo deste diário?',
    'Backend é o programa que atende pedidos, aplica regras e mantém dados no servidor. A API é o contrato que descreve os pedidos aceitos e as respostas possíveis. Neste projeto, o conjunto básico de operações se chama CRUD, das palavras inglesas Create, Read, Update e Delete. São as ações de criar, consultar, atualizar e excluir uma sessão.',
    'Imagine registrar 30 minutos e perceber que foram 45. O servidor cria a sessão, devolve um identificador e permite corrigir aquele registro. A consulta deve mostrar 45 mesmo após reiniciar o serviço. Depois de excluir a sessão, consultar o mesmo identificador deve indicar que ela não foi encontrada.',
  ),
};
