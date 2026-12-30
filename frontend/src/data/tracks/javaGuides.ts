import type { Lesson } from '../../types/domain.ts';

interface Guide {
  heading: string;
  concept: string;
  application: string;
  hint: string;
  exercise?: [string, string];
  examples: Record<string, string[]>;
}

// Stable IDs keep the walkthrough attached to its code when a lesson is reordered.
const guides: Record<string, Guide> = {
  "java-primeiro-programa": {
    heading: "Como dar uma instrução ao computador",
    concept: "Imagine um painel de recepção que deve mostrar uma saudação. O programa é a sequência de instruções que produz esse painel. Você escreve o código-fonte em um editor de texto simples. O terminal é a janela em que digita comandos para trabalhar com arquivos. O JDK é o conjunto de ferramentas que permite transformar o texto em um programa e executá-lo.",
    application: "Abra o terminal na pasta de Main.java. O comando dir no Windows ou ls no macOS e Linux deve mostrar esse nome exato. Se aparecer Main.java.txt, corrija a extensão. PATH é a lista de pastas em que o sistema procura comandos como java.",
    hint: "No primeiro exemplo, localize a linha que escreve a saudação. Duplique essa linha antes da chave que fecha main e mude apenas o texto entre aspas. Salve e compile novamente depois de cada edição.",
    examples: {
      "java-primeiro-programa-main": [
        "Main é o nome da classe, o bloco que agrupa o código. public permite acesso de fora. O Java diferencia maiúsculas de minúsculas, por isso Main.java e main.java podem identificar arquivos diferentes.",
        "O método main é a primeira rotina chamada. static permite chamá-la pela classe. void diz que ela termina sem devolver um valor. String[] args é a lista de textos recebidos no terminal. Sem argumentos, ela começa vazia. throws Exception permite que uma falha saia do método.",
        "Em System.out.println, System é uma classe do Java, out é a saída padrão e println é a ação de escrever e mudar de linha. Os pontos ligam esses nomes. Os parênteses contêm o texto, as aspas delimitam o texto e o ponto e vírgula encerra a instrução.",
        "Ao executar javac Main.java, procure Main.class na pasta. Ele contém instruções chamadas bytecode. Com java Main, a máquina virtual lê esse arquivo e escreve Olá, Java! sem aspas.",
      ],
      "java-primeiro-programa-extra": [
        "print escreve Curso e o espaço depois dos dois-pontos. O cursor continua na mesma linha, logo após o espaço.",
        "println escreve Java a partir dali e avança para a linha seguinte. O último println põe Aula 1 na segunda linha. Troque o primeiro print por println e conte três linhas.",
      ],
    },
  },
  "java-variaveis": {
    heading: "Por que a média pode perder uma parte?",
    concept: "Um aluno fez sete pontos em dois dias. Para dividir os pontos igualmente precisamos representar meio ponto. int guarda números inteiros e double representa números com parte fracionária, às vezes com aproximação. O tipo dos valores usados na divisão determina como a conta é feita antes de guardar o resultado.",
    application: "Com 9 pontos em 4 dias, a divisão inteira dá 2, o resto é 1 e a média com fração é 2.25. O resto conta unidades que sobraram. A parte .25 representa uma dessas unidades dividida pelos quatro dias.",
    hint: "No primeiro programa, altere os valores nas declarações. Execute uma vez com (double) antes de pontos e outra sem ele. Anote o resultado da divisão antes de olhar para a variável media.",
    examples: {
      "java-variaveis-main": [
        "pontos recebe 7 e dias recebe 2. final impede atribuir outro valor a dias durante essa execução. Você ainda pode editar o arquivo e executar de novo.",
        "O cast (conversão explícita) transforma 7 em 7.0 antes da divisão. Assim 7.0 / 2 vale 3.5. Em (double) (7 / 2) a divisão já teria descartado a fração, dando 3.0.",
        "O operador % calcula o resto inteiro. Duas vezes 3 consomem 6 pontos e sobra 1. A presença de \" resto \" faz o sinal + unir os valores em uma frase.",
      ],
      "java-variaveis-extra": [
        "A loja cobra 1000 centavos em três parcelas. A divisão inteira reserva 333 para cada uma e deixa 1 centavo fora.",
        "A última recebe a base mais o resto, chegando a 334. As aspas com espaço separam os valores na impressão. Confira a cobrança somando 333 + 333 + 334.",
      ],
    },
  },
  "java-entrada": {
    heading: "Do teclado à decisão",
    concept: "Uma ficha de inscrição chega como texto. Mesmo que o usuário veja 18, o programa recebe os caracteres 1 e 8. Primeiro reconheça o formato permitido. Só então transforme o texto em número para comparar com o limite da inscrição.",
    application: "O símbolo ! inverte uma condição. Em if, else if e else apenas o primeiro caminho aplicável roda. Para \"x\", a primeira pergunta é se o formato está errado. Para \"16\", a pergunta seguinte é se a idade é insuficiente.",
    hint: "Substitua o texto dentro de new Scanner a cada teste. Para ter três respostas, use um ramo para formato inválido, outro para menores de idade e um último para inscrição.",
    examples: {
      "java-entrada-main": [
        "new Scanner cria um leitor. Aqui ele lê o texto fornecido no programa, o que permite repetir o mesmo teste sem digitar. nextLine lê a linha e strip remove os espaços das pontas.",
        "matches exige que a linha inteira siga o padrão. [0-9] aceita um dígito e {1,2} exige uma ou duas ocorrências. Com abc a primeira condição falha e && dispensa a segunda.",
        "Integer.parseInt converte \"18\" em 18. O operador >= inclui o próprio limite. Com 18 a inscrição é aceita. Com 17 o programa segue para else.",
      ],
      "java-entrada-extra": [
        "var pede ao compilador que descubra o tipo do leitor a partir de new. O nome java.util.Scanner mostra também o pacote em que a classe está organizada.",
        "strip deixa SIM. equalsIgnoreCase compara o conteúdo ignorando diferenças de maiúsculas. O primeiro ramo escreve Confirmado e os demais são pulados. Com \"talvez\", os dois testes falham e sobra a orientação final.",
      ],
    },
  },
  "java-lacos": {
    heading: "Como percorrer uma semana sem perder dias",
    concept: "Um vetor é uma sequência de posições numeradas a partir de zero. Em três dias de estudo, as posições são 0, 1 e 2. O tamanho é 3. Um acumulador guarda a resposta parcial enquanto o laço repete o trabalho para cada posição.",
    application: "Um int[][] guarda vetores de inteiros. Imagine duas linhas, uma com 10 e 20 e outra com 5. O laço externo escolhe a linha. O interno visita cada valor dela. Se o total começa antes dos dois laços, termina em 35 mesmo com linhas de tamanhos diferentes.",
    hint: "Use o primeiro exemplo. Troque o vetor por duas semanas e o for por dois laços com dois-pontos. Deixe o total fora deles e mantenha o switch depois de percorrer as duas linhas.",
    examples: {
      "java-lacos-main": [
        "int[] indica vários inteiros. O for começa com i igual a 0, testa i < minutos.length antes de cada volta e usa i++ para avançar uma posição depois da soma.",
        "total += minutos[i] soma o valor atual ao que já havia. O total passa por 15, 15 e 45. O dia com zero também ocupa uma posição.",
        "switch escolhe um texto pelo valor de total. A seta entrega o resultado do caso. case 0 entrega Pausa e default cobre os outros valores. Com um vetor vazio o corpo do laço não roda.",
      ],
      "java-lacos-extra": [
        "Em for (int minutos : dias), minutos recebe um valor do vetor por vez, na ordem. atual mede a sequência em andamento e maior guarda o recorde.",
        "Os valores de atual são 1, 2, 0, 1, 2, 3 e 0. Cada zero encerra a sequência atual. Como maior só muda quando o recorde é superado, o último zero preserva o resultado 3.",
      ],
    },
  },
  "java-metodos": {
    heading: "O que entra e o que volta de um método",
    concept: "Um método reúne instruções sob um nome. O parâmetro é o nome usado dentro da rotina. O argumento é o valor enviado na chamada. Em uma função que dobra 4, o parâmetro n recebe 4 e return entrega 8 ao ponto que fez a chamada.",
    application: "Duas rotinas podem ter o mesmo nome se os parâmetros forem diferentes. Isso se chama sobrecarga. Um vetor guarda seus elementos em um objeto. A variável que aponta para ele contém uma referência, como o endereço de uma ficha. Java copia o valor do argumento, inclusive quando esse valor é uma referência.",
    hint: "No primeiro exemplo, compare editar o elemento de uma ficha compartilhada com trocar apenas o endereço que a rotina recebeu. Escreva o valor de notas[0] depois da primeira chamada, antes de calcular o dobro.",
    examples: {
      "java-metodos-main": [
        "notas guarda a referência para um vetor com 5. somar(notas) recebe um vetor, então o compilador escolhe a versão void. dados e notas dão acesso ao mesmo elemento.",
        "dados[0]++ altera o elemento de 5 para 6. Já dados = new int[]{9} faria a variável local apontar para outro vetor, deixando o original intacto.",
        "somar(notas[0]) recebe o inteiro 6. A versão int retorna 6 + 6 sem alterar o vetor. A barra está entre aspas, por isso o resultado é o texto 12 / 6.",
      ],
      "java-metodos-extra": [
        "aceita devolve um boolean, que só pode ser true ou false. As duas comparações ligadas por && precisam ser verdadeiras.",
        "O laço testa os dois limites e seus vizinhos de fora. Zero falha no limite inferior, 1 e 999 passam e 1000 ultrapassa o superior. Assim se testa se as pontas fazem parte da faixa.",
      ],
    },
  },
  "java-01-sintaxe-tipos-memoria": {
    heading: "Do preço ao valor cobrado",
    concept: "Em uma compra de 50 reais com 10% de desconto, a taxa é 0.10. Multiplicar 50 por 0.10 dá 5 e subtrair 5 de 50 dá 45. Em Java, BigDecimal representa o valor decimal usando dígitos inteiros e uma escala, a quantidade de casas depois do ponto neste exemplo.",
    application: "Um número como 0.1 tem representação infinita em base dois. Por isso double pode guardar um valor vizinho. Ao passar \"0.10\" entre aspas ao construtor de BigDecimal, a leitura começa pelos dígitos decimais. Defina também como arredondar se o cálculo gerar frações de centavo.",
    hint: "O trecho é uma classe de cálculo sem main. Acompanhe o retorno no papel. Localize a taxa pelo nome do plano, calcule o desconto e só no fim arredonde o total.",
    exercise: [
      "Calcule o retorno para 200.00 no plano ENTERPRISE e depois com plano ausente. O que ocorre com subtotal negativo?",
      "ENTERPRISE aplica 0.15. De 200.00 saem 30.00 e restam 170.00. O plano ausente usa taxa zero e retorna 200.00. Um subtotal negativo interrompe a chamada antes do switch com IllegalArgumentException.",
    ],
    examples: {
      "java-basics-money-code": [
        "package organiza a classe e import permite escrever nomes curtos. O método static pode ser chamado como InvoiceCalculator.calculateFinalTotal. Ele recebe o subtotal e o plano e devolve outro BigDecimal.",
        "requireNonNull interrompe a chamada se não houver subtotal. compareTo devolve um número negativo quando o subtotal é menor que zero. throw encerra o cálculo com uma indicação de erro.",
        "A expressão com ? e : escolhe texto vazio quando o plano é null. Nos demais casos toUpperCase normaliza o nome. Para \"pro\", o switch encontra PRO e escolhe 0.08. Um plano desconhecido recebe taxa zero.",
        "Com 80.00, multiply calcula 6.4000 e subtract produz 73.6000. setScale(2, HALF_EVEN) retorna 73.60. Em um empate exato, a última casa mantida fica par. O método devolve esse valor ao chamador, sem imprimir.",
      ],
    },
  },
  "java-classes": {
    heading: "Como manter o saldo correto",
    concept: "Uma classe descreve quais dados e operações uma conta possui. Cada conta criada é uma instância. O saldo atual é o estado dela. Encapsular é restringir a alteração desse estado a operações que conferem as regras, como recusar um débito maior que o disponível.",
    application: "Se b recebe a, os dois nomes passam a indicar a mesma conta. Um novo comando new Conta cria outra conta. Para contar instâncias, conte quantas vezes o construtor foi executado.",
    hint: "Comece com new Conta(3). Faça cada tentativa em uma instrução separada. Imprima o retorno e o saldo após cada uma para distinguir recusa de pagamento aprovado.",
    examples: {
      "java-classes-main": [
        "O construtor Conta tem o nome da classe. Ele rejeita um valor inicial negativo. Em this.saldo = saldo, o lado esquerdo é o campo do objeto e o direito é o valor recebido.",
        "O operador || significa ou. Basta valor ser zero, negativo ou maior que o saldo para return false sair antes da subtração. Um valor aceito reduz o saldo e retorna true.",
        "A conta começa em 10. A primeira chamada debita 7 e deixa 3. A segunda pede 4, falha e mantém o saldo. A impressão combina false com 3.",
      ],
      "java-classes-extra": [
        "Cada new Diario cria um campo total próprio, inicialmente zero. registrar soma minutos somente quando estão entre 1 e 999.",
        "As chamadas de ana alteram a mesma instância, primeiro para 15 e depois para 35. A chamada de bia altera a outra para 10. total() permite consultar cada valor sem atribuir diretamente ao campo.",
      ],
    },
  },
  "java-polimorfismo": {
    heading: "Como trocar uma regra de preço",
    concept: "Uma interface declara operações que um objeto deve oferecer. Uma implementação fornece as instruções dessas operações. Um pedido pode pedir o preço a qualquer objeto que cumpra o contrato Tarifa. Esse uso de uma mesma chamada com comportamentos diferentes é polimorfismo.",
    application: "implements assume o contrato. extends herda comportamento de uma classe. Uma classe abstract serve como base e não pode ser criada diretamente com new. @Override pede ao compilador que confira se a nova versão realmente substitui um método herdado.",
    hint: "Use NORMAL antes de criar outra tarifa. Para oferecer gratuidade, copie a estrutura de Bolsa, faça calcular devolver zero e passe uma instância dessa classe ao construtor de Pedido.",
    examples: {
      "java-polimorfismo-main": [
        "enum Plano limita as escolhas a NORMAL e BOLSA. A expressão condição ? a : b escolhe a quando o teste é verdadeiro. Aqui ela cria uma Bolsa.",
        "Pedido guarda a tarifa recebida. total pede calcular(80). O tipo Tarifa garante que o método existe e o objeto Bolsa determina qual implementação será usada.",
        "super.calcular(80) executa o cálculo de Base e devolve 80. A divisão por 2 deixa 40. Normal apenas herda o cálculo integral.",
      ],
      "java-polimorfismo-extra": [
        "Curto e Relogio cumprem o contrato Formato. O vetor pode reunir os dois porque ambos oferecem exibir.",
        "Na primeira volta saem 95 min. Na segunda, 95 / 60 conta uma hora inteira e 95 % 60 deixa 35 minutos. A mesma chamada apresenta duas representações do mesmo tempo.",
      ],
    },
  },
  "java-02-poo-records-sealed": {
    heading: "Como descrever todos os resultados de um pagamento",
    concept: "Um pagamento aprovado precisa de identificador e valor. Uma recusa precisa de motivo. Uma revisão precisa do nome da fila. Ao criar um tipo para cada situação, o código que recebe uma aprovação já sabe quais dados pode consultar.",
    application: "record cria um tipo de dados com construtor, métodos de leitura e comparação por componentes. DTO é um objeto usado para transportar dados. sealed restringe as implementações diretas permitidas. Assim o compilador consegue verificar se um switch cobre todos os resultados possíveis.",
    hint: "Este arquivo define tipos e um método de conversão. Simule uma chamada de toHttpSummary com cada tipo. Procure o campo que aparece depois do ponto em cada caso.",
    exercise: [
      "Qual texto volta para uma recusa com motivo LIMITE e uma revisão na fila Q2? O que acontece se uma aprovação receber apenas espaços no identificador?",
      "Declined seleciona REJECTED:LIMITE e PendingReview seleciona HOLD:Q2. A aprovação inválida falha no construtor com IllegalArgumentException e não chega ao switch.",
    ],
    examples: {
      "java-records-sealed-code": [
        "PaymentResult é o contrato. permits lista os três resultados permitidos. Cada record declara os dados entre parênteses e implements PaymentResult permite que todos sejam enviados ao mesmo método.",
        "Em Approved, o construtor compacto verifica o identificador antes de guardar os componentes. isBlank detecta inclusive um texto feito só de espaços. Um identificador inválido interrompe a criação.",
        "No switch, case Approved a verifica o tipo e dá o nome a ao objeto. a.transactionId() lê seu identificador. Uma aprovação com código T7 produz PAID:T7. Uma recusa lê reasonCode e uma revisão lê auditQueueId.",
      ],
    },
  },
  "java-colecoes": {
    heading: "Uma lista de presença com três perguntas",
    concept: "Uma escola quer saber quem já veio, quem chegou primeiro e quantas visitas cada aluno fez. Um conjunto guarda elementos distintos. Uma fila guarda a ordem de atendimento. Um mapa associa uma chave a um valor, como um nome a uma contagem.",
    application: "Em Map<Aluno, Integer>, os sinais de menor e maior delimitam os tipos aceitos. O record Aluno compara o nome por conteúdo. Dois objetos com nome Ana são iguais para este cadastro. Em um sistema com homônimos use um identificador único.",
    hint: "O programa já remove a primeira pessoa. Depois da impressão use removeFirst mais uma vez e consulte size. A remoção da fila não apaga o histórico do mapa.",
    examples: {
      "java-colecoes-main": [
        "vistos.add devolve true quando o aluno é novo. Assim entram Ana e Bia em fila.addLast. A terceira visita é de outra instância com o mesmo nome Ana e não entra de novo.",
        "getOrDefault procura o número anterior ou usa zero. put grava o valor mais um. O mapa passa por Ana 1, Bia 1 e Ana 2.",
        "removeFirst retira Ana do início. primeiro.nome() lê o nome e visitas.get(primeiro) busca as duas visitas. Bia continua esperando.",
      ],
      "java-colecoes-extra": [
        "7L é um inteiro do tipo long usado como identificador. put registra 30 minutos. putIfAbsent só preenche a posição se ela estiver sem valor.",
        "Como já existe 30, a tentativa com 45 retorna o anterior e mantém o mapa. containsKey(8L) pergunta por outro identificador e retorna false.",
      ],
    },
  },
  "java-erros": {
    heading: "Separar uma entrada ilegível de uma regra violada",
    concept: "Um arquivo de duração pode conter \"x\", \"-2\" e \"5\". O primeiro texto não representa um inteiro. O segundo representa um inteiro permitido pelo Java, mas proibido pelo diário. O terceiro serve para a soma. Cada caso pede uma resposta diferente.",
    application: "Uma exceção interrompe o caminho normal de execução. try delimita a tentativa e catch recebe um tipo específico de falha. Quando o bloco está dentro do laço, uma falha tratada permite passar ao próximo item.",
    hint: "Inclua \"-2\" na sequência do primeiro programa. Dentro de try, separe a conversão da soma. Use if para aprovar o sinal do número e deixe o catch cuidar apenas do formato.",
    examples: {
      "java-erros-main": [
        "O laço lê textos, mesmo quando contêm números. Na primeira passagem parseInt devolve 3 e a soma passa a 3.",
        "Com x, parseInt lança NumberFormatException antes da atribuição. catch escreve inválido com um espaço. A próxima volta soma 4 e println completa a linha com 7.",
      ],
      "java-erros-extra": [
        "O índice i permite identificar a posição que deu problema. O texto abc está no índice 1. A expressão (i + 1) mostra a linha 2 para quem conta a partir de 1.",
        "O laço mantém os 15 minutos já lidos e soma os 20 seguintes. A saída informa a linha inválida antes do total de 35.",
      ],
    },
  },
  "java-generics": {
    heading: "Ler e gravar valores de tipos diferentes",
    concept: "Integer representa inteiros como objetos e Double representa valores com fração. Ambos são tipos de Number. Uma lista de Integer só aceita inteiros desse tipo. Uma lista de Number pode receber os dois. O compilador verifica o contrato para evitar uma leitura incompatível mais tarde.",
    application: "T representa um tipo escolhido para uma chamada. O curinga ? representa um tipo específico que o método desconhece. Em ? extends Number, é seguro ler como Number. Em ? super Integer, é seguro inserir um Integer porque a lista aceita esse tipo ou um tipo mais geral.",
    hint: "Acrescente destino.add(2.5) após copiar e observe a lista. Experimente a cópia inversa em uma linha separada e remova essa linha depois de observar o erro de compilação.",
    examples: {
      "java-generics-main": [
        "A declaração antes de void exige que T seja Number ou um subtipo. A origem fornece valores compatíveis com T. O destino pode recebê-los. O for lê um n por vez e add o coloca no final.",
        "Na chamada, List.of cria uma lista de inteiros 2 e 3. ArrayList permite acréscimos. O destino aceita Number, logo pode receber esses inteiros. O sentido inverso seria arriscado se houvesse um Double.",
      ],
      "java-generics-extra": [
        "primeiro usa o mesmo T na lista e no resultado. Optional indica um valor que pode faltar. Uma lista vazia retorna empty antes de tentar get(0).",
        "Com nomes, o primeiro item é Ana. Para a lista de inteiros vazia, orElse fornece 0. O tipo explícito em List.<Integer>of() informa ao compilador o tipo mesmo sem elementos.",
      ],
    },
  },
  "java-lambdas": {
    heading: "Transformar, escolher e encerrar uma busca",
    concept: "Uma lambda descreve uma operação curta. Em s -> s.length() >= 4, s é o texto recebido e a expressão após a seta produz verdadeiro ou falso. Predicate é o contrato para esse teste. Uma referência como String::strip equivale aqui a s -> s.strip().",
    application: "Um stream descreve uma sequência de operações. map transforma cada valor e filter conserva os que passam no teste. Uma operação terminal como findFirst ou sum solicita os resultados. Para fazer outra pergunta sobre a lista, crie um novo stream.",
    hint: "Aplique o limite de quatro caracteres depois de strip. Para contar todas as letras, recomece na lista original e use mapToInt com String::length sem o filtro de tamanho.",
    examples: {
      "java-lambdas-main": [
        "O primeiro texto vira uma cadeia vazia após strip. O sinal ! inverte isBlank e o filtro descarta o texto vazio. A segunda entrada vira Ana e passa.",
        "findFirst pode parar ali sem processar Bia. orElseGet chama a função sem parâmetros () -> \"Visitante\" somente quando nenhum nome foi encontrado.",
      ],
      "java-lambdas-extra": [
        "A versão com for soma 15 e 30. Os valores 0 e 1000 estão fora do intervalo permitido. A outra versão repete a regra com filter.",
        "mapToInt extrai o valor inteiro de cada Integer e sum produz 45. O operador != verifica se as contas divergiram. Se divergirem, AssertionError interrompe o programa antes de imprimir um total incorreto.",
      ],
    },
  },
  "java-03-collections-generics-streams": {
    heading: "Como passar de eventos a um resumo",
    concept: "Cada atividade gera um registro com a trilha e os pontos recebidos. A pergunta “quantos pontos por trilha?” exige somar vários registros sob a mesma chave. A pergunta “essa trilha está bloqueada?” pede apenas um teste de presença. Um mapa resolve a primeira e um conjunto serve à segunda.",
    application: "Se há 100 itens bloqueados, procurar um ausente em uma lista pode visitar os 100. Um HashSet usa um código calculado pelo objeto para localizar um grupo menor de candidatos. Montá-lo tem custo inicial. Muitas consultas podem compensar esse custo.",
    hint: "Leia a função como uma transformação de dados. Risque primeiro as linhas rejeitadas e abra uma coluna de soma para cada chave sobrevivente. O resultado é um mapa sem ordem de impressão garantida.",
    exercise: [
      "Agrupe Java 12, SQL 0, Java 8, SQL 3 e um evento sem identificador de 15 pontos. Depois diga como verificar várias vezes se um identificador pertence aos bloqueados.",
      "O filtro retira o zero e o identificador nulo. Java soma 20 e SQL soma 3. Para muitas verificações, crie um HashSet com os identificadores bloqueados e consulte contains para cada candidato.",
    ],
    examples: {
      "java-streams-map-code": [
        "ActivityLog guarda trackId e expEarned. A função recebe uma lista desses registros e devolve um mapa de textos para totais inteiros. Uma lista ausente ou vazia produz Map.of(), um mapa vazio.",
        "O filtro exige uma chave presente e pontos positivos. collect reúne os eventos aprovados. groupingBy escolhe trackId como chave e summingInt decide como combinar os pontos de cada grupo.",
        "Com Java 10, SQL 5 e Java 20, a terceira linha volta ao grupo Java. O resultado contém Java com 30 e SQL com 5, embora só existam duas chaves para três eventos.",
      ],
    },
  },
  "java-algoritmos": {
    heading: "Procurar em um catálogo ordenado",
    concept: "Ao procurar um livro em uma estante em ordem alfabética, olhar um título do meio permite abandonar um lado inteiro. Em uma busca recursiva, o método chama a si mesmo passando limites mais próximos. O caso base é a condição que encerra essas chamadas.",
    application: "Em 2, 5, 7 e 9, o valor 6 entraria no índice 2. Arrays.binarySearch codifica uma ausência como menos o índice de inserção menos um. Aqui devolveria -3. Assim até uma inserção na posição zero resulta em número negativo.",
    hint: "Substitua só o alvo do primeiro programa. Imprima também Arrays.binarySearch(notas, 8) após a ordenação. Compare o significado dos sinais antes dos valores exatos.",
    examples: {
      "java-algoritmos-main": [
        "Arrays.sort muda a ordem do próprio vetor para 2, 5, 7 e 9. Os limites inclusivos começam em 0 e 3. A divisão inteira dá o índice central 1, onde está 5.",
        "Como 7 é maior, a nova chamada fica entre 2 e 3. O índice central agora é 2 e contém 7. Cada return repassa o índice encontrado até println.",
        "Se inicio ultrapassar fim, não sobrou posição para verificar. Retornar -1 encerra a recursão antes de acessar o vetor.",
      ],
      "java-algoritmos-extra": [
        "O record Nota associa uma pessoa à pontuação. A cópia em ArrayList pode ser reordenada. comparingInt usa os pontos como critério e reversed coloca os maiores primeiro.",
        "thenComparing usa o nome apenas para desempatar. Ana e Bia têm 9 e aparecem nessa ordem alfabética. Ivo, com 7, aparece depois.",
      ],
    },
  },
  "java-datas": {
    heading: "Um instante, dois calendários",
    concept: "Uma aula transmitida ao vivo começa no mesmo instante para duas cidades, mas os relógios podem marcar horas ou até dias diferentes. UTC é a referência mundial de horários. O Z no fim de uma data indica essa referência. Um fuso determina como mostrar esse instante em um lugar.",
    application: "LocalDate registra apenas uma data, como um aniversário. LocalDateTime combina data e horário sem indicar fuso. Instant marca um ponto na linha do tempo e Duration mede o intervalo entre pontos.",
    hint: "Troque o argumento de ofMinutes. Primeiro some em UTC, depois aplique o fuso. Acrescente uma impressão de Duration.between(inicio, fim).toMinutes() para conferir o intervalo.",
    examples: {
      "java-datas-main": [
        "Instant.parse lê 1º de fevereiro às 01h30 UTC. plus cria outro instante 40 minutos adiante, às 02h10 UTC, mantendo o início original.",
        "Em São Paulo naquela data, subtraem-se três horas. O relógio volta ao dia anterior, às 23h10. dd indica dia, MM mês, HH hora de 0 a 23 e mm minutos.",
      ],
      "java-datas-extra": [
        "Entre 23h50 e meia-noite passam 10 minutos. Até 00h15 passam outros 15. As duas datas permitem a between calcular os 25 minutos mesmo atravessando o mês.",
        "plus soma o intervalo ao início. equals compara esse novo valor com o fim. O resultado true confirma a conta no calendário local.",
      ],
    },
  },
  "java-arquivos": {
    heading: "Ler um arquivo sem deixar recursos abertos",
    concept: "Um arquivo guarda dados após o programa terminar. Path descreve onde ele fica. Files reúne operações como ler e escrever. Uma leitura pode manter um recurso do sistema aberto enquanto ainda há linhas a consumir.",
    application: "Com try seguido de parênteses, o Java fecha o recurso registrado ao sair do bloco, inclusive quando há erro. finally executa uma ação de limpeza ao sair da tentativa. Fechar a leitura e apagar um arquivo temporário são operações distintas.",
    hint: "Troque os textos de teste por \" 20 \", \"1000\" e \"15\". Antes de converter, remova espaços com strip e aceite só de um a três dígitos. Confira se o total fica em 35.",
    examples: {
      "java-arquivos-main": [
        "createTempFile reserva um caminho temporário. write grava três linhas, incluindo uma vazia. lines abre uma sequência lida sob demanda.",
        "O filtro mantém 20 e 15. mapToInt usa parseInt em cada texto. sum percorre a sequência e resulta em 35.",
        "O try interno fecha a leitura. O finally externo apaga o arquivo de teste. Se a conversão falhar, esses dois cuidados ainda se aplicam.",
      ],
      "java-arquivos-extra": [
        "A primeira escrita cria o conteúdo Java,30. Na segunda, APPEND coloca SQL,15 no fim. Sem essa opção, a escrita padrão substituiria o conteúdo anterior.",
        "readAllLines lê todas as linhas em uma lista. Os colchetes impressos representam a lista e não fazem parte do arquivo. Use essa leitura quando o conteúdo couber na memória.",
      ],
    },
  },
  "java-projeto-cli": {
    heading: "De uma ficha de estudo ao relatório",
    concept: "No terminal, cada argumento separado por espaço representa uma ficha. Dentro dela a vírgula separa curso e duração. Uma ficha como Java,20 é válida. Java, não informa a duração. O nome pode se repetir porque uma pessoa pode fazer várias sessões do mesmo curso.",
    application: "Um relatório separa a validação da soma. TreeMap mantém as chaves ordenadas. merge insere a primeira duração ou combina a nova com a anterior. values fornece os totais sem os nomes. mapToLong extrai números que sum consegue adicionar.",
    hint: "Rode primeiro o comando da atividade com quatro argumentos. Depois crie sessoes.txt com uma ficha por linha na mesma pasta do programa. Compare as saídas das duas fontes antes de mudar a regra de cálculo.",
    examples: {
      "java-projeto-cli-main": [
        "Quando args está vazio, o programa usa quatro fichas de demonstração. split com -1 preserva até um último campo vazio. strip limpa as pontas de cada campo.",
        "O padrão exige um primeiro dígito de 1 a 9 e até dois seguintes. ler devolve Optional.empty para uma ficha inválida. continue passa à próxima depois de contar o erro.",
        "Depois do teste de presença, orElseThrow obtém a sessão. Long::sum une os 20 e 10 minutos de Java. SQL mantém 5 e a ficha erro foi rejeitada. TreeMap imprime Java antes de SQL.",
      ],
      "java-projeto-cli-extra": [
        "entrySet entrega pares de curso e minutos. Embora SQL tenha sido inserido primeiro, a ordem das chaves coloca Java antes.",
        "Para Java, 60 menos 35 deixa 25. Para SQL, 60 menos 75 daria -15. Math.max escolhe o maior entre isso e zero, então ninguém fica devendo minutos negativos.",
      ],
    },
  },
  "java-pacotes": {
    heading: "Onde o Java procura uma classe?",
    concept: "O pacote é parte do nome da classe. Em curso.Main, curso é o pacote e Main é a classe. O classpath é a lista de locais em que o Java começa a procurar as classes. Se a raiz for out, ele procura curso/Main.class dentro dela.",
    application: "JAR é um arquivo que reúne classes e outros recursos. O manifesto é um documento interno que pode informar qual classe iniciar. Um módulo organiza pacotes e explicita quais outros módulos precisa acessar.",
    hint: "Use o primeiro código em src/curso/Main.java com package curso; como primeira linha. A partir da pasta que contém src, rode javac -d out src/curso/Main.java. Só depois empacote a pasta compilada.",
    examples: {
      "java-pacotes-main": [
        "String.class representa a descrição do tipo String. getModule consulta o módulo ao qual esse tipo pertence. getName lê o nome desse módulo.",
        "A saída java.base identifica o módulo fundamental do JDK. Mudar o pacote de Main não move String para outro módulo.",
      ],
      "java-pacotes-extra": [
        "O nome curto Date aparece em dois pacotes. Escrever java.util.Date e java.sql.Date identifica sem ambiguidade qual tipo está sendo consultado.",
        "getName na classe mostra seu nome completo. Chamado no módulo de java.sql.Date, getName retorna java.sql. A classe e o módulo são entidades diferentes.",
      ],
    },
  },
  "java-testes": {
    heading: "Como provar que uma regra funciona no limite",
    concept: "Considere a meta de estudar pelo menos 30 minutos. Anote as entradas 29, 30 e 31 e, antes de rodar, marque o que espera de cada uma. Uma asserção compara essa expectativa com o resultado do programa. Um teste automatizado refaz a comparação sempre que o código muda.",
    application: "JUnit é a biblioteca que localiza métodos marcados com @Test. assertTrue exige verdadeiro e assertFalse exige falso. Maven organiza as etapas de compilação e teste. Se montar a pasta manualmente, use o pom.xml e a classe inicial abaixo, instale Maven 3.9 e use mvn no lugar de ./mvnw.",
    hint: "Copie o método static boolean atingida para dentro da classe Meta. Mantenha o teste de 30 e adicione a verificação para 29 no mesmo método limite. Force a regra a devolver true para observar a falha antes de corrigi-la.",
    examples: {
      "java-testes-main": [
        "atingida compara o valor com 30. O teste une os sinais de erro com o operador ou. Aceitar 29 é erro. O sinal ! transforma a recusa de 30 ou 31 em outro sinal de erro.",
        "Se qualquer sinal aparecer, throw interrompe a execução com AssertionError. A mensagem de sucesso só aparece depois que as três condições de erro foram descartadas.",
      ],
      "java-testes-extra": [
        "Os vetores entrada e esperado formam pares pelo índice. Na posição 0 estão 0 e false. Na posição 1 estão 1 e true.",
        "Para cada número, o programa compara o resultado com a expectativa daquela posição. Uma diferença interrompe a execução e indica qual valor falhou. As quatro linhas OK confirmam as duas fronteiras.",
      ],
      "java-diario-pom": [
        "O arquivo XML configura o Maven. Cada elemento entre marcas de abertura e fechamento descreve uma parte do projeto. groupId identifica o grupo, artifactId nomeia o projeto e version identifica a versão.",
        "parent fornece versões compatíveis das bibliotecas. java.version escolhe o Java 21. As dependências web, validation e data-jpa cuidam de HTTP, validação e persistência.",
        "H2 é o banco usado durante a execução. O escopo test reserva bibliotecas para os testes. O plugin do Spring Boot prepara a aplicação executável durante a construção do pacote.",
      ],
      "java-diario-main": [
        "A primeira linha situa a classe em br.estudo.diario. Os imports trazem o iniciador e a anotação. @SpringBootApplication indica a configuração inicial e a busca de componentes nesse pacote e abaixo dele.",
        "O Java chama main. SpringApplication.run recebe a classe de configuração e os argumentos. Com o suporte web instalado, o Spring inicia o servidor. As rotas só surgem quando os controladores forem adicionados.",
      ],
    },
  },
  "java-http": {
    heading: "O que viaja em uma requisição HTTP?",
    concept: "Ao carregar o diário, o aplicativo é o cliente e o programa que responde é o servidor. O endereço informa a máquina, a porta identifica o serviço e o caminho /sessoes seleciona o recurso. O verbo GET pede uma leitura e POST envia uma solicitação de criação neste diário.",
    application: "Cabeçalhos descrevem a mensagem. Accept informa qual formato o cliente gostaria de receber. Content-Type declara o formato do corpo enviado. JSON representa dados com chaves e valores. A resposta traz um código de estado, como 200 para leitura bem-sucedida, 201 para criação e 400 para entrada inválida.",
    hint: "No primeiro código, mantenha o endereço e o prazo. Substitua a escolha do verbo por um POST com o corpo do segundo exemplo. Compare o texto impresso com o conteúdo da requisição construída.",
    examples: {
      "java-http-main": [
        "URI.create interpreta o endereço. newBuilder inicia uma configuração passo a passo. timeout define o prazo da requisição e header pede uma resposta JSON.",
        "GET escolhe a operação e build termina a construção. method e getPath consultam o próprio pedido. O programa imprime GET /sessoes sem precisar de servidor ativo, pois não chamou send.",
      ],
      "java-http-extra": [
        "As barras antes das aspas permitem escrever aspas dentro da string Java. O texto que será enviado contém a chave minutos e o número 30.",
        "BodyPublishers.ofString fornece o texto ao POST. Content-Type informa que é JSON. As três impressões mostram o verbo e caminho, o cabeçalho e o corpo. Uma resposta 201 só poderia vir do servidor após um envio real.",
      ],
    },
  },
  "java-jdbc": {
    heading: "Como ler uma tabela e confirmar uma gravação",
    concept: "Em uma tabela, cada linha representa um registro e cada coluna um campo. SQL é a linguagem usada para pedir operações ao banco. JDBC é a API Java para enviar esses pedidos e ler os resultados. Os dois primeiros exemplos simulam linhas em memória. O último usa um banco H2 pelo Maven da aula de testes.",
    application: "Um cursor indica a posição atual da leitura. Ele começa antes da primeira linha. Uma transação reúne operações que devem ser confirmadas juntas com commit ou desfeitas com rollback. O modo automático confirma cada instrução ao terminar.",
    hint: "Use BancoTest no projeto Maven. Observe o teste passar com commit. Substitua apenas esse commit por rollback, rode o teste e leia o valor obtido antes de ajustar a expectativa para zero.",
    examples: {
      "java-jdbc-main": [
        "Os metadados descrevem a tabela simulada. Ela terá uma coluna inteira chamada minutos. As colunas JDBC começam em 1. O CachedRowSet permite experimentar sem conectar um servidor.",
        "moveToInsertRow prepara uma nova linha. updateInt coloca 25 na primeira coluna e insertRow confirma a inclusão nesse conjunto. moveToCurrentRow sai do modo de inserção.",
        "beforeFirst reposiciona a leitura. next avança e retorna true para a linha disponível. getInt lê 25. O segundo next devolve false e encerra o laço.",
      ],
      "java-jdbc-extra": [
        "updateNull registra que o valor é desconhecido. Depois de next, getInt retorna zero para um NULL porque o int de Java não representa ausência.",
        "wasNull consulta a última leitura. O resultado true permite mostrar Sem registro. Se trocar updateNull por updateInt(1, 0), a leitura numérica ainda dá zero, mas wasNull passa a false.",
      ],
      "java-jdbc-h2": [
        "DriverManager abre o banco em memória. CREATE TABLE prepara uma coluna inteira obrigatória. Só depois o programa desliga a confirmação automática.",
        "O ponto de interrogação reserva o lugar do dado no INSERT. setInt preenche o primeiro parâmetro com 25. executeUpdate executa a escrita. commit confirma e o catch desfaz se houver uma falha SQL.",
        "SELECT COUNT(*) produz uma linha com a quantidade de registros, inclusive quando a quantidade é zero. next entra nessa linha e assertEquals compara a primeira coluna com o valor previsto.",
      ],
    },
  },
  "java-04-spring-di-arquitetura": {
    heading: "Quem recebe o pedido e quem busca os dados?",
    concept: "Ao abrir a página de um curso, o navegador envia GET /api/courses/java. A parte java é o slug, um nome curto usado no endereço. O controlador traduz o pedido HTTP, o serviço aplica as regras de visibilidade e o repositório consulta o armazenamento.",
    application: "Uma dependência é um objeto que outra classe precisa para trabalhar. Injeção por construtor é receber esse objeto ao criar a classe. Para testar o controlador podemos entregar um serviço de teste que devolve sempre o mesmo curso, sem acessar o banco.",
    hint: "O controlador abaixo é um trecho de um projeto. Para simular a execução bastam dois retornos do serviço, Optional com um curso e Optional vazio. Siga o caminho de cada um até o código HTTP.",
    exercise: [
      "Simule GET /api/courses/sql com um serviço que conhece somente java. Que argumento chega ao serviço e qual resposta sai? Como testar o outro caminho?",
      "O argumento é sql e a busca devolve Optional.empty(), levando a 404. Passe java a getBySlug e configure o serviço de teste para retornar Optional.of(curso). O controlador deve produzir 200 com esse curso no corpo.",
    ],
    examples: {
      "spring-constructor-di-code": [
        "@RestController indica que o valor retornado será escrito na resposta. @RequestMapping define o começo do endereço. O construtor recebe o serviço e o guarda no campo final para uso nas requisições.",
        "@GetMapping acrescenta o trecho variável da rota. @PathVariable associa o texto java ao parâmetro slug. O controlador pede ao serviço uma busca pelo nome recebido.",
        "Se o Optional contiver o curso, map aplica ResponseEntity.ok e gera status 200 com os dados. Se estiver vazio, orElseGet cria uma resposta 404 sem corpo. O aplicativo pode então mostrar Curso não encontrado.",
      ],
    },
  },
  "java-jpa-frontend-integration": {
    heading: "Como montar o painel de um aluno",
    concept: "Uma matrícula liga uma pessoa a uma trilha. O painel precisa do título da trilha e da quantidade de aulas concluídas. Uma junção combina os dados relacionados. Uma projeção escolhe apenas os campos que vão compor cada cartão do painel.",
    application: "JPA define como trabalhar com dados persistentes em Java. Hibernate implementa essas regras. JPQL descreve uma consulta usando entidades e seus campos. O parâmetro :userId limita o resultado ao dono. Para exibir “meu painel”, use a identidade que o servidor já conferiu na sessão.",
    hint: "Simule a consulta com uma tabela no papel. Separe as linhas de cada pessoa, associe o título da trilha e ordene as datas das mais recentes para as mais antigas. A consulta precisa das classes de matrícula e de cartão do projeto.",
    exercise: [
      "Ana atualizou Java no dia 3 e SQL no dia 5 do mesmo mês. Bia atualizou Python no dia 6. Quais cartões aparecem no painel de Ana e em qual ordem?",
      "WHERE conserva apenas as duas matrículas de Ana. A ordenação decrescente põe SQL antes de Java. A atualização de Bia fica fora, mesmo sendo mais recente.",
    ],
    examples: {
      "spring-jpa-join-fetch": [
        "JpaRepository indica o tipo da entidade e o tipo Long da chave. @Query fornece a consulta. As três aspas delimitam uma string de várias linhas em Java.",
        "FROM dá à matrícula o apelido e. JOIN segue e.track e chama a trilha de t. WHERE exige que o dono da matrícula coincida com o valor vinculado por @Param.",
        "SELECT new chama o construtor de TrackProgressView com os cinco campos indicados, na ordem. DESC coloca as atualizações recentes primeiro. O método retorna uma lista de cartões, que pode estar vazia.",
      ],
    },
  },
  "java-06-integracao-cors-rfc9457": {
    heading: "Como explicar ao usuário por que um cadastro falhou",
    concept: "Imagine um formulário com um nome em branco e um e-mail incompleto. A validação confere os valores antes de executar o serviço. @Valid pede essa conferência. Uma resposta útil informa o campo que precisa de correção e uma mensagem que a tela possa exibir.",
    application: "Um stack trace lista as chamadas internas que levaram à falha. O desenvolvedor pode usá-lo para investigar. Para o cliente, o formato ProblemDetail reúne status, título e detalhe em campos conhecidos. Uma extensão chamada fields pode associar cada campo inválido ao seu aviso.",
    hint: "Considere o caso de validação tratado pelo código, com status 400. Siga duas falhas para o mesmo campo e observe qual mensagem fica no mapa. Outros erros exigem tratamento próprio.",
    exercise: [
      "Chegam, nesta ordem, dois avisos para nome, “obrigatório” e “muito curto”, e um erro de email sem mensagem. Quais valores a tela recebe em fields e qual o status?",
      "O mapa mantém nome com “obrigatório” e email com “inválido”. A combinação conserva o primeiro aviso da chave repetida. O status 400 indica que o pedido precisa de correção.",
    ],
    examples: {
      "spring-problem-detail-code": [
        "@RestControllerAdvice permite compartilhar o tratamento entre controladores. @ExceptionHandler escolhe este método quando a validação do argumento gera MethodArgumentNotValidException.",
        "forStatusAndDetail cria um problema com status 400 e uma descrição geral. getFieldErrors recupera a lista de falhas e stream inicia o processamento.",
        "toMap usa o nome do campo como chave. A expressão condicional usa a mensagem disponível ou o texto inválido. Se a chave se repetir, a função de combinação mantém a primeira mensagem.",
        "setProperty inclui o mapa em fields. O Spring converte o objeto em uma resposta que o aplicativo pode ler para posicionar avisos junto aos campos.",
      ],
    },
  },
  "java-reflexao": {
    heading: "Como uma ferramenta encontra uma rota",
    concept: "Uma anotação é uma informação anexada a uma parte do código. Pense na etiqueta /sessoes sobre o método listar. A etiqueta sozinha não executa o método. Um programa precisa procurar essa marca e decidir como usá-la.",
    application: "Reflexão permite examinar os tipos e métodos durante a execução. Target limita onde colocar a marca. Retention controla até quando ela fica disponível. CLASS mantém a informação no arquivo compilado e RUNTIME também a expõe à reflexão durante a execução.",
    hint: "Altere somente RetentionPolicy.RUNTIME e mantenha o método anotado. Se não houver saída, observe a condição do if e pergunte qual valor getAnnotation devolveu.",
    examples: {
      "java-reflexao-main": [
        "@interface declara a marca Rota. O elemento value guarda uma string. @Target permite aplicar a marca a um método e @Retention define a visibilidade durante a execução.",
        "@Rota(\"/sessoes\") marca listar. getDeclaredMethods percorre os métodos declarados em Main, inclusive o próprio main. Para o que não tem a marca, getAnnotation retorna null.",
        "A verificação evita consultar um valor ausente. Só a marca de listar produz a linha /sessoes. O programa inspeciona a declaração sem precisar chamar listar.",
      ],
      "java-reflexao-extra": [
        "O record Saida declara id do tipo long e minutos do tipo int. getRecordComponents entrega os componentes na ordem em que foram escritos.",
        "getName lê o nome de cada componente. getType consulta seu tipo e getSimpleName dá o nome curto. A saída descreve a estrutura sem criar uma sessão.",
      ],
    },
  },
  "java-concorrencia": {
    heading: "Por que dois incrementos podem virar um só?",
    concept: "Imagine dois atendentes lendo um contador com valor 5. Cada um calcula 6 e grava 6. Duas ações aconteceram, mas só uma ficou registrada. Essa dependência da ordem das operações é uma condição de corrida.",
    application: "Uma thread é um caminho de execução. Uma operação atômica se comporta como uma etapa indivisível para os outros participantes. join espera a thread terminar e permite observar o resultado. Esperar no fim não corrige uma atualização que já se perdeu.",
    hint: "Crie c com o mesmo trabalho de a e b. Inicie as três antes de chamar join em cada uma. Compare com a versão em que todas alteram o mesmo elemento de um vetor.",
    examples: {
      "java-concorrencia-main": [
        "AtomicInteger inicia em zero. Runnable guarda uma tarefa sem resultado de retorno. Cada execução do for faz mil incrementos com incrementAndGet, que lê e atualiza de modo atômico.",
        "start inicia duas execuções da tarefa sobre o mesmo contador. Os dois join fazem main esperar. get lê 2000 ao final, qualquer que tenha sido a ordem dos incrementos.",
      ],
      "java-concorrencia-extra": [
        "O vetor tem duas posições. Uma thread virtual escreve 20 na posição 0. A outra escreve 15 na posição 1. As escritas têm destinos separados.",
        "Após os dois join, Arrays.toString mostra os valores na ordem dos índices, independentemente de qual trabalho terminou primeiro. A soma feita pela thread principal dá 35.",
      ],
    },
  },
  "java-executores": {
    heading: "Distribuir trabalho sem sobrecarregar o banco",
    concept: "Um executor recebe tarefas e organiza sua execução. Callable representa uma tarefa que pode devolver um resultado. submit entrega um Future, um objeto pelo qual consultamos o resultado mais tarde. get espera a conclusão ou informa uma falha.",
    application: "Um semáforo limita quantas tarefas entram ao mesmo tempo em um trecho. Com duas permissões e três tarefas, no máximo duas podem ocupar a região protegida. O número de vagas altera a concorrência possível, enquanto a quantidade de trabalho permanece a mesma.",
    hint: "Troque somente o número de vagas e execute. Depois provoque a exceção no corpo do try. Para observar a causa, envolva a linha dos get com try e use catch (ExecutionException e) { System.out.println(e.getCause()); }.",
    examples: {
      "java-executores-main": [
        "acquire espera uma vaga e a ocupa. No try a consulta simulada devolve 10. O bloco finally libera a vaga mesmo se o trabalho terminar com exceção.",
        "O executor cria uma thread virtual por tarefa. Três submit usam a mesma regra. Cada get fornece 10 e a impressão resulta em 30. Ao sair do try o executor é fechado.",
      ],
      "java-executores-extra": [
        "supplyAsync agenda o cálculo dos minutos de Java e SQL no executor informado. Cada chamada entrega uma promessa de resultado, aqui um CompletableFuture.",
        "thenCombine espera os dois valores e aplica Integer::sum a 30 e 15. get espera por até dois segundos pela soma. Se ela estiver disponível, imprime 45. O limite de espera não cancela automaticamente os trabalhos.",
      ],
    },
  },
  "java-jvm": {
    heading: "Quando um objeto pode sair da memória?",
    concept: "Um cache guarda dados para reutilizar depois. Se um programa retiver toda imagem que já abriu, pode ficar sem espaço. O coletor de lixo, ou GC, pode recuperar a memória de um objeto quando já não existe caminho a partir das referências vivas até ele.",
    application: "Heap é a área usada para objetos. A opção -Xmx limita essa área. O processo precisa ainda de espaço para a própria máquina virtual, métodos em execução e outras estruturas. Um byte contém oito bits e um MiB corresponde a 1024 vezes 1024 bytes.",
    hint: "Conte quantas vezes new byte é executado e multiplique pelo comprimento de cada vetor. Na segunda versão desenhe duas setas apontando para o mesmo vetor antes do primeiro clear.",
    examples: {
      "java-jvm-main": [
        "ArrayList<byte[]> guarda referências para vetores de bytes. O laço passa por i de 0 a 15. Cada volta adiciona outro vetor com 65536 bytes de conteúdo.",
        "size conta entradas, portanto a primeira saída é 16. clear remove as referências da lista. O segundo size retorna zero, mesmo que o coletor ainda não tenha recuperado o espaço.",
      ],
      "java-jvm-extra": [
        "Um vetor de 1024 bytes entra em cache. O construtor de copia cria outra lista com a mesma referência para o vetor. É uma cópia superficial.",
        "Depois de cache.clear(), a primeira lista está vazia. copia.get(0) ainda alcança o vetor e length continua 1024. O segundo clear esvazia também a cópia.",
      ],
    },
  },
  "java-spring-security-jwt-pii": {
    heading: "Entrar na conta e ganhar permissão",
    concept: "A autenticação verifica a identidade. A autorização decide se a pessoa pode realizar uma ação. No login em duas etapas, o acerto da senha deixa uma verificação pendente. O segundo fator pode ser um TOTP, código temporário calculado pelo aplicativo autenticador.",
    application: "Um token é uma credencial apresentada a cada pedido. Um JWT assinado contém declarações, como identidade, validade e escopo. Escopo delimita o que a credencial permite. Neste exemplo, o acesso provisório só serve para completar a segunda etapa. A rota de dados deve exigir o papel de usuário completo.",
    hint: "O filtro é parte de uma aplicação Spring Security. Acompanhe um token válido com escopo pendente, depois um completo. Verifique também o que ocorre se a versão da conta tiver mudado desde a emissão.",
    exercise: [
      "Uma rota exige ROLE_USER. Compare um token pendente de versão 4, um completo de versão 3 e um completo de versão 4. A conta está na versão 4. Qual permite ler o diário?",
      "Só o completo de versão 4 satisfaz os dois testes. O pendente ganha papel restrito e o completo antigo não passa na comparação de versão. Após confirmar o segundo fator, o servidor pode emitir a credencial completa.",
    ],
    examples: {
      "spring-jwt-filter-code": [
        "O filtro lê Authorization antes do controlador. Bearer e um espaço ocupam sete caracteres. substring(7) remove o prefixo. O serviço parseToken deve conferir assinatura e validade antes de confiar nos campos.",
        "findById consulta a conta. A versão no token precisa coincidir com a atual. Aumentar a versão da conta invalida credenciais anteriores mesmo antes da data de expiração.",
        "O filtro escolhe ROLE_USER para full e um papel restrito para os demais escopos aceitos pelo serviço. SecurityContextHolder registra essa identidade para a requisição. Rotas privadas precisam exigir o papel correto.",
        "Se a leitura lançar JwtException, o contexto é limpo. chain.doFilter continua pelos demais filtros. A decisão de permitir a rota ainda cabe às regras de autorização.",
      ],
    },
  },
  "java-foundations-parallelism": {
    heading: "Quando duas consultas independentes podem começar juntas?",
    concept: "Um painel mostra saldo e risco. Se o saldo leva 400 ms e o risco leva 600 ms, esperar um para começar o outro custa cerca de 1000 ms. Se ambos puderem começar juntos, o resultado pode chegar em cerca de 600 ms mais o custo de coordenação.",
    application: "I/O significa entrada e saída de dados, como aguardar a rede. CPU é o processador que faz as contas. Concorrência permite que tarefas progridam em intervalos sobrepostos. Paralelismo significa executar trabalho simultaneamente. Threads virtuais ajudam sobretudo quando há espera.",
    hint: "Este serviço simula as fontes com valores fixos. Siga os dois resultados separados até o construtor de FinancialSnapshot. Depois imagine que uma fonte ultrapassou o prazo individual e observe se a combinação ainda pode ocorrer.",
    exercise: [
      "O saldo chega em 300 ms, mas o risco só ficaria pronto em 1800 ms. O prazo de dois segundos garante um retrato completo? Como proteger uma fonte com apenas dez vagas?",
      "O futuro do risco excede o próprio prazo de 1500 ms. A combinação falha antes de entregar o retrato. Use um semáforo compartilhado com dez permissões ao redor da chamada, libere a vaga em finally e configure o prazo da conexão.",
    ],
    examples: {
      "java-virtual-threads-code": [
        "O serviço mantém um executor e recebe userId a cada chamada. Cada supplyAsync agenda uma função que captura esse identificador. Os métodos no fim do arquivo representam fontes externas sem acessar uma rede real.",
        "orTimeout limita a conclusão normal de cada futuro a 1500 milissegundos. thenCombine usa bal e risk apenas quando as duas operações têm sucesso. Para o usuário A7, o retrato guarda A7, 14250.75 e 12.",
        "get limita a espera pela composição a dois segundos. Uma falha individual pode encerrar a espera antes disso. Em serviços reais configure também prazos na rede e limite chamadas concorrentes. close encerra o executor no fim da vida do serviço.",
      ],
    },
  },
  "java-09-tdd-jvm-tuning-render": {
    heading: "O que precisa caber em 512 MiB?",
    concept: "Um contêiner executa a aplicação em um ambiente com limites de recursos. A imagem é o pacote usado para iniciar esse ambiente. O Dockerfile descreve como montá-la. No primeiro estágio precisamos do JDK, que compila. No segundo usamos o JRE, que executa o programa pronto.",
    application: "O heap guarda objetos. Metaspace guarda informações sobre classes. Cada thread de plataforma precisa de uma pilha. O compilador JIT transforma trechos usados em código de máquina durante a execução. Essas partes disputam a memória disponível.",
    hint: "Faça a estimativa no papel antes de construir uma imagem. Multiplique a memória por 0.68 e calcule quanto sobra. Para executar o Dockerfile, use um projeto com o wrapper Maven e configure <finalName>diario</finalName> dentro de build no pom.xml.",
    exercise: [
      "Calcule o orçamento aproximado do heap para 512 MiB com MaxRAMPercentage igual a 68. Por que é preciso medir o processo mesmo se ele respeitar essa estimativa?",
      "512 × 0.68 dá 348.16 MiB. Restam cerca de 163.84 MiB para outras áreas. É uma estimativa sujeita aos ajustes da JVM. Meça o uso total, o tempo de resposta e as pausas de coleta com a mesma carga antes e depois.",
    ],
    examples: {
      "java-render-dockerfile-code": [
        "FROM escolhe uma imagem inicial. AS builder nomeia a etapa de construção. WORKDIR escolhe o diretório. COPY leva arquivos do projeto a ele. chmod permite executar o wrapper e dependency:go-offline antecipa dependências.",
        "clean package monta o JAR. A opção -DskipTests pressupõe testes já executados. O segundo FROM começa uma nova imagem. COPY --from=builder traz apenas o arquivo gerado. USER seleciona a conta sem privilégios administrativos.",
        "JAVA_TOOL_OPTIONS entrega parâmetros à JVM. SerialGC usa uma thread de coleta. TieredStopAtLevel=1 limita as otimizações do compilador. Xss controla a pilha e MaxMetaspaceSize limita metadados. ENTRYPOINT executa o arquivo com java -jar.",
      ],
    },
  },
  "java-projeto-diario": {
    heading: "Da tela ao armazenamento, com um teste de ponta a ponta",
    concept: "Uma sessão precisa de minutos para entrar no diário e de um identificador para ser encontrada depois. O cliente envia os minutos. O controlador converte o pedido em Entrada. O serviço aplica a operação e o repositório salva uma Sessao. O objeto Saida devolve ao cliente o identificador e os minutos.",
    application: "MockMvc simula uma chamada HTTP dentro do teste sem abrir uma porta. O teste verifica tanto o status quanto os valores da resposta. O símbolo $ indica o começo do JSON. Em uma lista, [0] seleciona o primeiro registro e .minutos seleciona seu campo.",
    hint: "Monte os arquivos da aula de Maven e os dois desta aula no mesmo projeto. No teste, altere os números que aparecem no corpo dos pedidos e na comparação final. Execute mvn test na pasta do pom.xml.",
    exercise: [
      "No teste, substitua o pedido válido por 999 e o inválido por 1000. Ajuste a verificação final. Que status e que conteúdo da lista comprovam que o limite foi respeitado?",
      "O primeiro pedido retorna 201 e o segundo 400. O GET retorna 200 com um único item. Mantenha a verificação do tamanho e troque a última por andExpect(jsonPath(\"$[0].minutos\").value(999)). Rode o teste e restaure os dados antes do próximo módulo.",
    ],
    examples: {
      "java-diario-test": [
        "@SpringBootTest inicia o contexto da aplicação. @AutoConfigureMockMvc prepara o cliente de teste e @Autowired o entrega ao campo mvc. @Transactional permite desfazer as gravações ao final do teste.",
        "perform simula o primeiro POST. contentType informa JSON e content fornece o texto enviado. andExpect exige 201 e verifica se id é numérico. O segundo POST envia zero e deve receber 400.",
        "O GET final deve retornar 200, uma lista de tamanho 1 e o valor 30 no primeiro registro. Essas três verificações detectam uma gravação indevida mesmo que o servidor tenha respondido com erro.",
      ],
      "java-diario-api": [
        "Entrada aceita de 1 a 999. Saida inclui também o id. A entidade Sessao representa a linha armazenada. @GeneratedValue pede a geração da chave. O construtor sem argumentos permite ao provedor JPA reconstruir objetos.",
        "Sessoes declara o acesso ao banco. O serviço recebe esse repositório no construtor. criar converte minutos em entidade, salva e produz a resposta. listar busca em ordem crescente e transforma cada entidade com Sessao::saida.",
        "O controlador liga /sessoes aos métodos de criação e leitura. @RequestBody lê o corpo e @Valid ativa a validação. Um pedido válido chega ao serviço. Com zero, o Spring rejeita a entrada antes da gravação.",
      ],
    },
  },
  "java-ws-servidor": {
    heading: "Qual programa fala primeiro?",
    concept: "Para ver um aviso imediatamente, abra dois terminais na mesma pasta. O primeiro mantém o servidor ativo, à espera de conexões. O segundo inicia o cliente. A porta 8097 identifica o servidor no computador e /diario identifica o canal dentro desse servidor.",
    application: "O prefixo ws indica uma conexão WebSocket. A negociação inicial cria o canal. Depois dela, uma mensagem pode partir de qualquer lado. Neste exercício o servidor só responde quando recebe um texto, o que permite prever a ordem dos acontecimentos.",
    hint: "Procure a criação de TextMessage dentro de handleTextMessage. Mantenha o espaço após o novo prefixo. Salve, reinicie o servidor e só então execute o cliente com a frase entre aspas.",
    examples: {
      "java-ws-servidor-0": [
        "O parent organiza as versões do Spring Boot. O nome do projeto é tempo-real e a configuração de compilação pede Java 21. O starter de WebSocket inclui as classes do canal e o servidor web.",
        "O plugin do Maven oferece spring-boot:run. validate verifica a estrutura do projeto. BUILD SUCCESS nessa etapa indica que a validação terminou, mas ainda falta iniciar o programa.",
      ],
      "java-ws-servidor-1": [
        "SpringApplication.run inicia a aplicação. @EnableWebSocket ativa o suporte ao protocolo. A interface WebSocketConfigurer permite indicar qual objeto cuida de qual caminho.",
        "addHandler associa /diario a uma implementação de TextWebSocketHandler criada ali mesmo. handleTextMessage é chamado a cada mensagem de texto. O parâmetro sessao aponta para a conexão do remetente.",
        "getPayload fornece oi. O servidor une o prefixo Eco ao texto e cria outra mensagem. sendMessage a devolve pela sessão. Pronto em /diario aparece no servidor e Eco oi aparece no cliente.",
      ],
      "java-ws-servidor-2": [
        "main cria um ouvinte e pede uma conexão no endereço do servidor. buildAsync inicia a abertura e join espera que termine. O for lê os argumentos fornecidos depois de Cliente.java.",
        "sendText envia oi. Quando o eco chega, onText junta as partes e coloca a mensagem pronta em respostas. poll retira esse texto para impressão. O limite de cinco segundos evita esperar para sempre pela resposta.",
        "sendClose com código 1000 solicita encerramento normal. Em caso de erro, abort interrompe o canal e throw repassa a falha a quem chamou.",
      ],
    },
  },
  "java-ws-cliente": {
    heading: "Distinguir envio, entrega e processamento",
    concept: "O cliente envia uma frase. Concluir a escrita no canal diz que o envio terminou do lado do cliente. Para saber o que o servidor entendeu, é preciso receber e interpretar outra mensagem. Por isso o programa tem um caminho para enviar e outro para ouvir.",
    application: "StringBuilder é um acumulador de texto que permite acrescentar trechos sem reconstruir manualmente toda a frase. Uma BlockingQueue guarda as respostas completas até o programa principal conseguir lê-las.",
    hint: "No exemplo Partes.java faça uma tabela com três colunas, trecho recebido, conteúdo acumulado e fim. Marque em quais linhas acontece println. Compare a tabela com e sem a limpeza do acumulador.",
    examples: {
      "java-ws-cliente-0": [
        "Cliente implementa Listener para receber eventos. A fila e o acumulador são campos da mesma instância ouvinte. onText é chamado pelo cliente HTTP quando há dados, enquanto main pode estar aguardando em poll.",
        "append acrescenta a parte recebida. Quando fim é verdadeiro, toString cria a mensagem completa para a fila e setLength(0) prepara a próxima. request(1) solicita outra entrega. O retorno null indica que o trecho já foi processado.",
        "Na execução com 25 e 40, o primeiro poll retira Eco 25. Só depois o laço envia 40. Os dois envios usam o mesmo canal. Uma fila vazia após o prazo leva a TimeoutException.",
      ],
      "java-ws-cliente-1": [
        "Os dois vetores se correspondem pelo índice. No índice zero, Eco com um espaço fica guardado porque fim vale false.",
        "No índice um, 25 completa a frase. println imprime Eco 25 e o acumulador é limpo. No último índice, Eco 40 já chega completo e forma outra linha.",
      ],
    },
  },
  "java-ws-confiabilidade": {
    heading: "O que um aviso de sucesso garante?",
    concept: "Uma mensagem de resposta pode confirmar apenas a leitura, a validação ou a gravação definitiva. Combine previamente qual dessas etapas o servidor confirma. Neste programa OK quer dizer que o texto representa minutos dentro da faixa.",
    application: "Uma queda pode ocorrer antes do envio ou depois de o servidor ter efetuado uma gravação. No segundo caso repetir uma criação às cegas pode duplicar o registro. Um identificador de operação estável permite ao servidor reconhecer tentativas repetidas.",
    hint: "Preserve o teste de formato do servidor. Acrescente a nova comparação numérica entre parseInt e o envio de OK. Use return para encerrar apenas o tratamento daquela mensagem quando o valor passar do limite.",
    examples: {
      "java-ws-confiabilidade-0": [
        "A rota permanece /diario. O primeiro teste inverte matches com !. Para 0 ou abc o servidor envia ERRO minutos e return impede a conversão. A conexão continua ativa.",
        "Com 25, o teste permite prosseguir. parseInt transforma o texto em inteiro e o servidor escreve OK 25. Não há chamada a repositório, portanto nenhuma sessão foi gravada.",
      ],
      "java-ws-confiabilidade-1": [
        "Cada argumento vira uma mensagem. A fila recebe OK 25, ERRO minutos e OK 40 em sequência porque o laço aguarda cada resposta antes de enviar a próxima.",
        "O cliente imprime ERRO minutos como texto normal. O catch trata falhas da execução, como falta de resposta. Isso explica por que ainda há uma terceira saída após o valor recusado.",
      ],
      "java-ws-confiabilidade-2": [
        "A contagem das tentativas começa em zero. Deslocar o número binário 1 para a esquerda por zero, uma, duas e três posições produz 1, 2, 4 e 8.",
        "Math.min escolhe o menor entre o valor calculado e 4. Por isso a última linha repete 4. O exemplo só calcula intervalos, sem pausar a execução ou chamar o servidor.",
      ],
    },
  },
  "java-rn-tela": {
    heading: "Como uma função vira uma tela",
    concept: "React Native usa componentes, peças que descrevem partes visíveis da interface. Em um arquivo .tsx, TypeScript permite indicar os tipos dos dados e a sintaxe JSX permite escrever a estrutura da tela dentro de uma função. Expo prepara o ambiente para executar essa interface.",
    application: "Assim como um método Java pode devolver um objeto, a função App devolve uma árvore de componentes. View agrupa elementos e Text mostra texto. Dentro de Text, letras aparecem literalmente e chaves pedem que uma expressão seja calculada.",
    hint: "Edite App.tsx na pasta do aplicativo. Insira o terceiro Text dentro da mesma View e coloque a soma entre chaves. Salve o arquivo e confira a tela aberta pelo Expo.",
    examples: {
      "rn-setup": [
        "npx executa uma ferramenta de projeto. create-expo-app cria a pasta diario-mobile com um modelo TypeScript vazio. cd entra nessa pasta para os próximos comandos.",
        "expo install escolhe bibliotecas compatíveis com a versão do Expo para a execução no navegador. expo start inicia o ambiente web na porta 8081. Mantenha o terminal aberto enquanto edita.",
      ],
      "rn-inicio": [
        "Os imports trazem React e os componentes. export default indica a função principal do arquivo. const minutos fixa o número 30 durante essa execução da função.",
        "return descreve uma View com duas linhas de texto. padding afasta o conteúdo das bordas. As chaves em {minutos} leem a variável e produzem 30 minutos. Sem chaves apareceria a palavra minutos.",
      ],
    },
  },
  "java-rn-estado": {
    heading: "Por que o aplicativo precisa guardar o que foi digitado?",
    concept: "A tela muda quando o usuário digita. Estado é o dado que o componente conserva entre essas atualizações. useState fornece o valor atual e uma função para pedir uma nova renderização, que é a próxima construção da tela com os dados atualizados.",
    application: "O teclado numérico facilita a digitação, mas o campo ainda recebe texto. Uma expressão regular testa o formato. trim remove espaços apenas das extremidades. Number converte o texto já validado para um número que a API espera receber.",
    hint: "Experimente \" 30 \" e \"3 0\". Mantenha o texto original no campo. Valide e converta uma segunda variável com o texto limpo. A primeira entrada deve passar e a segunda deve falhar.",
    examples: {
      "rn-form": [
        "useState começa com texto vazio. value mostra esse estado. A cada alteração, onChangeText chama setTexto com o conteúdo atual e a tela é calculada de novo.",
        "Os marcadores ^ e $ delimitam todo o texto. O primeiro dígito deve ir de 1 a 9 e pode ser seguido por até dois dígitos. Isso aceita 30 e rejeita 0, 030 e 1000.",
        "Se valido for verdadeiro, Number obtém o número e JSON.stringify mostra o objeto como texto JSON. O outro ramo exibe a orientação. O botão Limpar pede a volta ao estado vazio. Ainda não houve envio.",
      ],
    },
  },
  "java-rn-rede": {
    heading: "Por que a página e a API têm endereços diferentes?",
    concept: "O navegador identifica uma origem pela combinação de protocolo, nome do servidor e porta. A página em localhost na porta 8081 e a API em 127.0.0.1 na porta 8080 têm origens diferentes, mesmo que estejam na mesma máquina.",
    application: "CORS é o mecanismo pelo qual o navegador confere a permissão para compartilhar uma resposta com outra origem. Antes de um POST com corpo JSON, o navegador pode perguntar com OPTIONS se aquele método e aqueles cabeçalhos são permitidos. Essa consulta é o preflight.",
    hint: "Mantenha a API na porta 8080. Altere somente a origem declarada depois de Origin no comando de terminal e compare o status e os cabeçalhos das duas respostas.",
    examples: {
      "rn-cors": [
        "@Configuration identifica a classe de configuração. WebMvcConfigurer permite complementar o comportamento do Spring para HTTP. addMapping limita esta regra ao caminho das sessões e seus subcaminhos.",
        "allowedOrigins indica a origem da página. allowedMethods lista as operações e allowedHeaders aceita os cabeçalhos usados pelo aplicativo. Essas permissões não verificam quem é o usuário.",
      ],
      "rn-options": [
        "O parâmetro -i inclui os cabeçalhos na saída. -X OPTIONS escolhe a consulta de permissão. Cada -H acrescenta uma informação sobre o pedido que o navegador planeja fazer.",
        "Origin identifica a página e os dois cabeçalhos seguintes anunciam POST e content-type. Confira se a resposta autoriza a origem. curl permite inspecionar a resposta sem impor a política do navegador.",
      ],
    },
  },
  "java-rn-post": {
    heading: "Como os minutos atravessam a rede",
    concept: "Ao tocar em Salvar, a tela entrega um número à função salvar. O cliente converte o objeto em texto JSON. A API transforma o texto em Entrada, valida o valor, grava a sessão e devolve outro JSON. O cliente converte esse texto em dados para a tela.",
    application: "Uma Promise representa um resultado que pode chegar depois ou falhar. async cria uma função que devolve uma Promise. await pausa aquela função até a operação terminar. O restante da interface pode continuar respondendo durante a espera.",
    hint: "No simulador, escolha uma criação válida. Anote as chaves do JSON de ida e as do JSON de volta. Em seguida envie um valor inválido e observe o status antes de procurar a sessão criada.",
    examples: {
      "rn-client": [
        "O tipo Sessao descreve id e minutos como números. O que chega pela rede começa como unknown, um valor cujo formato ainda precisa ser verificado. ehSessao confere cada campo durante a execução.",
        "enviar usa fetch para fazer o pedido. O operador ... copia as opções e signal permite interromper a espera após oito segundos. finally cancela o temporizador tanto no sucesso quanto na falha.",
        "Um status 400 ainda é uma resposta HTTP. Como ok é falso, throw leva o erro ao chamador antes da conversão do corpo. Com sucesso, json lê o corpo e produz um valor JavaScript.",
        "salvar transforma os minutos em JSON e valida uma sessão na volta. listar faz GET e confere se há um vetor em que todos os itens passam por ehSessao. Assim a tela recebe o formato combinado.",
      ],
    },
  },
  "java-rn-lista": {
    heading: "Como manter a lista e o total em acordo",
    concept: "Depois de salvar uma atividade, a lista local pode continuar mostrando o estado anterior do banco. Buscar a lista novamente permite comparar os registros confirmados. Uma edição feita em outro programa só aparece aqui quando a tela fizer outra leitura.",
    application: "Um valor derivado pode ser calculado a partir do estado existente. reduce visita os elementos de um vetor e transporta um acumulador entre as visitas. Começando com zero, somar os minutos de 10 e 5 produz primeiro 10 e depois 15. Com uma lista vazia o resultado continua zero.",
    hint: "Procure a FlatList no retorno de App. Logo antes dela, crie um Text que calcule a soma a partir de itens. Para cada item, devolva a soma anterior mais item.minutos.",
    examples: {
      "rn-app": [
        "Os estados guardam texto digitado, sessões, indicador de espera e aviso. executar verifica se já existe trabalho em curso e se os dados para salvar são válidos. Depois sinaliza ocupação.",
        "Em salvar, a aplicação aguarda a confirmação antes de limpar o campo. gravou passa a true. Tanto essa ação quanto atualizar chamam listar e entregam os registros a setItens.",
        "Se a gravação funcionou e a consulta falhou, catch usa gravou para avisar o que ocorreu. O finally libera os controles. Atualizar permite repetir apenas a leitura.",
        "FlatList recebe os registros e cria uma linha por sessão. A chave baseada no id permite reconhecer o mesmo registro mesmo depois de mudar a ordem ou a duração.",
      ],
    },
  },
  "java-rn-diagnostico": {
    heading: "Localizar uma falha pela última etapa que funcionou",
    concept: "Se o programa sequer recebeu um status, confira o endereço, a porta e a conexão. Se recebeu 400, o servidor conseguiu responder e rejeitou a entrada. Se recebeu 404, verifique o caminho e a existência do registro. Uma resposta 204 confirma sucesso sem corpo.",
    application: "Um pedido para apagar uma sessão pode terminar em 204. Nesse caso o cliente deve tratar o status antes de tentar converter a resposta em JSON. Um corpo vazio não contém sequer as chaves de um objeto vazio.",
    hint: "Desenhe a sequência enviar, validar, gravar, responder e receber. Marque o ponto em que o servidor já conhece o identificador e aquele em que o aplicativo passa a conhecê-lo.",
    examples: {
      "rn-failures": [
        "O primeiro curl usa -d para enviar um POST com minutos iguais a zero. O cabeçalho informa JSON. O endereço existe, mas a validação deve produzir 400.",
        "A segunda chamada pede por GET uma rota que não existe e recebe 404. A última acessa a lista correta. Um 200 ali confirma que o serviço está respondendo. Compare o conteúdo com o estado anterior ao POST rejeitado.",
      ],
    },
  },
  "java-desafio-backend": {
    heading: "Planeje o ciclo completo de uma sessão",
    concept: "CRUD reúne criar, consultar, alterar e excluir. A sessão nasce com um POST. O servidor gera o id e o cliente usa esse mesmo id para consultar, editar e remover. O teste precisa usar o identificador realmente devolvido, pois outras sessões podem ter sido criadas antes.",
    application: "Separe três responsabilidades. O controlador conhece HTTP. O serviço coordena as regras e a transação. O repositório conversa com o banco. Uma rejeição precisa manter o registro anterior. Para demonstrar isso, compare o GET de antes da edição inválida com o GET de depois.",
    hint: "Use o teste ciclo como roteiro. Antes do PUT válido, faça uma tentativa com zero e confira o mesmo id por GET. Só depois continue com a edição válida e a remoção. O teste de leitura precisa conferir também os minutos.",
    exercise: [
      "Amplie o teste ciclo para provar que uma edição com zero preserva os 30 minutos originais. Verifique depois que o PUT válido ainda altera a sessão para 45 e que a exclusão remove o registro.",
      "Após criar a sessão, duplique o bloco de PUT e, na primeira cópia, envie zero e exija status().isBadRequest() sem verificar o campo minutos nessa resposta. Repita o GET do mesmo id e exija 200 com 30. Mantenha o PUT de 45, o DELETE com 204 e o GET final com 404. Execute mvn test e confira que o ciclo e o teste de entradas inválidas passam.",
    ],
    examples: {
      "java-diario-pom-final": [
        "O projeto Maven herda as configurações do Spring Boot. java.version escolhe 21. As dependências web e validation permitem atender pedidos e validar Entrada. Data JPA liga o repositório à persistência.",
        "H2 fornece o banco durante a execução. O starter de testes fornece JUnit e MockMvc no escopo de teste. O plugin prepara o pacote que inclui a aplicação e suas dependências.",
      ],
      "java-diario-main-final": [
        "O pacote br.estudo.diario é a raiz em que o Spring procura os controladores, serviços e repositórios. Coloque as outras classes nesse pacote ou abaixo dele.",
        "Quando o Java chama main, run inicia o contexto e lê a configuração do projeto. Se uma rota não aparecer, confira primeiro o pacote da classe e o mapeamento do controlador.",
      ],
      "diario-properties": [
        "server.address restringe o serviço à máquina local. server.port define a porta. O caminho do H2 começa em ./dados e depende da pasta em que o servidor foi iniciado. Em arquivo, os dados sobrevivem à reinicialização.",
        "ddl-auto=update deixa o Hibernate ajustar o esquema no exercício. open-in-view=false encerra o acesso à persistência fora da operação de serviço. show-sql mostra os comandos executados.",
        "A última opção impede que uma duração como 2.5 seja silenciosamente convertida em 2 ao ler um inteiro. O teste de entradas inválidas verifica esse contrato.",
      ],
      "diario-ApiTest.java": [
        "A configuração do teste troca o arquivo por um H2 em memória. @Transactional desfaz os efeitos de cada teste ao final. MockMvc simula os pedidos e ObjectMapper lê a resposta da criação.",
        "O teste ciclo cria 30 minutos, extrai o id do JSON e monta a rota. Confere o GET, altera para 45 e verifica se a lista também contém o novo valor.",
        "Depois do DELETE, o teste exige 204 e corpo vazio. O GET seguinte exige 404 com indicação de erro. O outro teste envia zero, excesso, fração e null e verifica que nada entrou na lista.",
      ],
      "diario-Sessao.java": [
        "@Entity liga a classe à tabela. @Id marca a chave e @GeneratedValue delega a criação do identificador. O campo minutos não pode ficar nulo no banco.",
        "O construtor de uso normal chama alterar. Assim a criação e a edição usam a mesma regra de 1 a 999. A verificação vem antes da atribuição para preservar o valor anterior se houver erro.",
        "saida cria um objeto com os dados que o cliente precisa. O construtor protegido sem argumentos atende à criação de instâncias pelo provedor JPA.",
      ],
      "diario-Sessoes.java": [
        "Ao estender JpaRepository com Sessao e Long, a interface informa o tipo salvo e o tipo da chave. O Spring Data fornece a implementação de operações como save, findById e delete.",
        "findAllByOrderByIdAsc pede todos os registros em ordem crescente de id. A lista fica previsível para a tela e para os testes.",
      ],
      "diario-Diario.java": [
        "O serviço recebe Sessoes no construtor. buscar usa findById. Se o Optional estiver vazio, orElseThrow cria a exceção Ausente, tratada na camada HTTP.",
        "O padrão de leitura vem da anotação na classe. Os métodos que escrevem usam sua própria transação. Na criação, o repositório guarda a nova entidade. Na edição, a entidade carregada é modificada e o JPA acompanha a mudança até a confirmação.",
        "A listagem converte entidades em Saida. Na remoção a busca prévia distingue um registro existente de um id ausente. Uma exceção durante a transação impede a confirmação de uma alteração inválida.",
      ],
      "diario-SessoesController.java": [
        "Entrada exige um Integer presente dentro da faixa e Saida contém também o id. @RequestBody recebe JSON. @Valid verifica as restrições antes de entregar o dado ao serviço.",
        "O POST cria e informa a localização do registro na resposta 201. O GET da coleção lista. O GET com id lê um item e @PathVariable extrai esse número do caminho.",
        "O PUT entrega ao serviço o identificador e os dados de substituição. O DELETE remove e devolve 204. O cliente deve encerrar o tratamento desse sucesso sem tentar ler JSON.",
      ],
      "diario-Erros.java": [
        "O conselho global reúne erros dos controladores. Quando buscar lança Ausente, o primeiro método escolhe 404. O mapa com chave erro vira um pequeno objeto JSON.",
        "O segundo método agrupa falhas de validação, valores ilegais e corpo ilegível em 400. O aplicativo pode mostrar a mensagem de erro sem conhecer a exceção Java que a originou.",
      ],
      "diario-AcessoLocal.java": [
        "A regra aplica-se às rotas de sessões. A origem permitida corresponde ao Expo Web em localhost na porta 8081. Um nome de máquina diferente também muda a origem.",
        "A lista de métodos inclui leitura, criação, edição e exclusão. Os cabeçalhos autorizados permitem combinar o tipo do corpo e o tipo de resposta desejado. Essa configuração é para o navegador local.",
      ],
      "diario-curl": [
        "A variável api guarda o endereço base. -i mostra o status e os cabeçalhos. O primeiro pedido envia 30 e recebe 201. Antes de continuar, preencha id com o número que veio na resposta.",
        "O GET desse id mostra 30, o PUT troca para 45 e a consulta à coleção deve incluir a mudança. Reinicie o servidor na mesma pasta antes da exclusão e confirme a persistência.",
        "DELETE deve retornar 204. A busca pelo mesmo id passa a devolver 404. O POST com zero é um teste independente da validação e precisa terminar com 400.",
      ],
    },
  },
};

export function addJavaGuide(lesson: Lesson) {
  const guide = guides[lesson.id];
  if (!guide) throw new Error('Guia ausente em ' + lesson.id);
  lesson.deepDiveSections.unshift({
    heading: guide.heading, content: guide.concept, keyTakeaways: [guide.application],
  });
  for (const example of lesson.codeExamples) {
    example.explanationSteps = guide.examples[example.id];
  }
  if (guide.exercise) {
    const [prompt, solution] = guide.exercise;
    lesson.practice = { prompt, solution };
  }
  if (lesson.practice) lesson.practice.hint = guide.hint;
}
