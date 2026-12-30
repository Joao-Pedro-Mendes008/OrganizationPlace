import { attachLineGuide } from './javaLineGuides.ts';
import { extraExperiment } from './javaExperiments.ts';
import { addReading } from "./javaReference.ts";
import type { Lesson } from '../../types/domain.ts';
import { javaIntroductions } from './javaIntroductions.ts';

interface Guide {
  heading: string;
  concept: string;
  application: string;
  hint: string;
  exercise?: [string, string];
  tools: Lesson['deepDiveSections'][number];
  examples: Record<string, { steps: string[]; usage: string }>;
}

// Stable IDs keep the walkthrough attached to its code when a lesson is reordered.
const guides: Record<string, Guide> = {
  'java-ler-chamadas': {
    heading: 'Leia o ponto da esquerda para a direita',
    concept: 'Para ler etiqueta.length(), pergunte a quem se aplica a operação, de qual informação ela precisa e o que ela produz. Aqui a própria etiqueta contém o texto necessário. O método não recebe argumentos e devolve um int. É por isso que podemos guardar o resultado na variável tamanho.',
    application: 'Em uma inscrição, limpe espaços acidentais antes de medir um nome. Em uma senha, preserve exatamente o que foi digitado, inclusive espaços.',
    hint: 'Conte separadamente os espaços das pontas, os espaços entre palavras e as letras. Risque só os espaços das pontas na segunda contagem.',
    tools: {
      heading: "Quando o ponto chama uma operação",
      content: "Em String etiqueta = curso.strip(), o tipo à esquerda informa que esperamos texto. À direita, Java consulta os métodos disponíveis no tipo de curso. Em Math.max(3, 5), o nome antes do ponto é o da classe. max é estático, recebe dois números e aqui devolve o inteiro 5. Já strip precisa de uma String específica sobre a qual trabalhar.",
      keyTakeaways: ["Ao ler a documentação, procure os parâmetros entre parênteses e o tipo de retorno antes do nome. Em int length(), os parênteses vazios indicam que nenhum argumento é necessário e int permite usar a resposta em uma conta."],
    },
    examples: {
      'java-ler-chamadas-main': {
        steps: [
          'O primeiro par de aspas contém dois espaços, quatro letras e mais dois espaços. curso guarda esse texto. A chamada strip entrega a versão sem os espaços externos para etiqueta.',
          'O ponto em etiqueta.length() escolhe a operação que mede o texto limpo. O int recebido é 4. A primeira impressão ainda consulta o original, com tamanho 8. As outras duas mostram Java e 4.',
        ],
        usage: "Para validar se um campo foi preenchido, prefira nome.isBlank(), que devolve true para texto vazio ou composto apenas por espaços em branco. Para exibir o nome sem as bordas use strip. length mede unidades UTF-16, então um emoji pode ocupar mais de uma posição.",
      },
      'java-ler-chamadas-extra': {
        steps: [
          'A pergunta começa no primeiro caractere. O espaço inicial do rótulo não coincide com J. startsWith devolve um boolean e a primeira impressão mostra false.',
          'Na segunda chamada, strip devolve Java Web. Esse retorno vira o receptor de startsWith, que agora encontra o prefixo e devolve true.',
        ],
        usage: "Em uma lista de produtos, codigo.startsWith(\"BR-\") testa o começo. Use codigo.equals(\"BR-10\") para procurar um código inteiro. O valor BR-100 passaria no teste de prefixo e falharia no de igualdade.",
      },
    },
  },
  'java-criar-metodos': {
    heading: 'Defina a regra antes de escrever a declaração',
    concept: 'Uma meta de 60 com 25 minutos estudados deixa 35. Uma meta já superada deixa zero. Temos duas entradas inteiras e uma resposta inteira. Essa escolha orienta a declaração static int faltam(int meta, int feitos). O nome do método resume a pergunta.',
    application: 'Considere também a igualdade. Se meta e feitos valem 60, a diferença já é zero e o mesmo cálculo funciona.',
    hint: 'Coloque a meta no primeiro argumento e o tempo realizado no segundo. Mostre cada retorno com println em uma linha própria.',
    tools: {
      heading: "Escolha entre devolver e mostrar",
      content: "Java verifica se uma chamada fornece os argumentos na quantidade e nos tipos declarados. Cada parâmetro tem seu próprio tipo. O valor de return precisa ser compatível com o tipo declarado antes do nome. Quando há um resultado obrigatório, todo caminho que termina normalmente deve devolvê-lo.",
      keyTakeaways: ["Para usar os minutos restantes em um gráfico, um aviso e um teste, devolva um int. Deixe a impressão em um método separado. Assim a mesma conta serve ao terminal e a uma tela de celular."],
    },
    examples: {
      'java-criar-metodos-main': {
        steps: [
          'Ao entrar em faltam(60, 25), meta vale 60 e feitos vale 25. A diferença 35 não é negativa. O último return entrega 35 e a atribuição o guarda em hoje.',
          'Na chamada seguinte o método começa com novos valores. A diferença é -10, então o primeiro return devolve 0. A execução volta a println sem passar pelo último return.',
        ],
        usage: "Uma meta pode ser calculada com Math.max(0, meta - feitos). Essa operação da biblioteca padrão compara dois números e devolve o maior. O if explícito ajuda quando também precisamos tratar o caso de meta superada de outra maneira.",
      },
      'java-criar-metodos-extra': {
        steps: [
          'O primeiro argumento é uma String e o segundo é um int. Na primeira chamada pessoa recebe Ana e minutos recebe 25. O sinal + junta o texto e o número para exibição.',
          'Ao chegar à chave final, avisar termina. main continua na segunda chamada, agora com Bia e 40. A saída tem duas linhas por causa dos dois println executados.',
        ],
        usage: "Em uma rotina de emissão de avisos, void comunica que o efeito é escrever. Se a tela precisar escolher onde exibir a frase, mude o tipo para String e use return com a frase. A tela decide como apresentá-la.",
      },
    },
  },
  'java-bibliotecas': {
    heading: 'Descubra se o projeto precisa de outra ferramenta',
    concept: 'Para contar visitas em uma lista que já está na memória, procure primeiro uma operação da biblioteca padrão. Para receber visitas pela rede, surgem outras responsabilidades, como escutar em uma porta, interpretar o pedido e montar a resposta. Um framework web coordena esse trabalho e oferece pontos para incluir a sua regra.',
    application: 'No editor, consulte o import para localizar o pacote. java.util vem com o JDK. org.springframework identifica código do Spring que precisa estar no projeto. Na próxima aula, Maven fará essa preparação.',
    hint: 'No segundo arquivo use um bloco entre chaves depois da seta para colocar o if. A contagem deve ficar depois da chamada forEach para acontecer uma vez só.',
    tools: {
      heading: "Como investigar uma chamada desconhecida",
      content: "Primeiro identifique quem declara a operação. Em Collections.frequency(lista, valor), o nome da classe indica uma chamada estática. Em lista.forEach(acao), o ponto seleciona uma operação da própria coleção. Consulte o tipo do parâmetro para descobrir se precisa entregar um valor ou uma função.",
      keyTakeaways: ["Uma biblioteca de JSON como Jackson oferece operações para transformar textos em objetos. O Spring MVC pode chamar essa biblioteca ao processar uma requisição. O Maven baixa os arquivos do projeto. São três responsabilidades diferentes em uma mesma aplicação."],
    },
    examples: {
      'java-bibliotecas-main': {
        steps: [
          'Os imports permitem chamar List e Collections pelos nomes curtos. List.of mantém os dois acessos a Java e um a SQL.',
          'frequency recebe primeiro a coleção, depois o item procurado. Devolve o inteiro 2. O método não imprime nada sozinho, portanto main passa o retorno para println.',
        ],
        usage: "Use frequency para uma única pergunta sobre uma lista, como quantas vezes Ana esteve presente. Para responder sobre todos os alunos, conte uma vez em um mapa em vez de repetir a varredura por nome.",
      },
      'java-bibliotecas-extra': {
        steps: [
          'A forma java.util.List.of inclui o pacote na própria expressão. var recebe o tipo deduzido da lista de textos.',
          'O método forEach chama a ação três vezes. O parâmetro nome recebe Java, depois SQL e por fim JDBC. Como println já escreve o texto, a ação não precisa retornar um valor.',
        ],
        usage: "forEach recebe um Consumer, uma ação que usa um elemento e não retorna resultado. Use-o para imprimir ou registrar cada item. Para produzir uma lista de nomes formatados, use map seguido de toList em um stream.",
      },
    },
  },
  'java-rn-typescript': {
    heading: 'O mesmo registro em duas linguagens',
    concept: 'No servidor, um record Java pode representar o resultado de uma consulta. A tela recebe dados por meio de JSON. Mesmo que o formato dos campos coincida, o navegador não recebe a classe Java. Ele lê os dados e trabalha com objetos JavaScript.',
    application: 'Compare saida.minutos() em um record Java com item.minutos no objeto da tela. A primeira expressão chama um método de leitura. A segunda acessa a propriedade diretamente.',
    hint: 'Cada objeto da lista precisa dos dois campos. Na função da seta, comece com um texto como "#" e use + para unir o número e a duração.',
    tools: {
      heading: "O que muda ao sair do Java?",
      content: "Java e JavaScript são linguagens distintas. Aqui o código da tela é TypeScript, que será convertido para JavaScript. Uma função livre pode ser declarada com function, sem estar dentro de uma classe. O tipo do retorno vem depois da lista de parâmetros. console.log mostra valores no ambiente de execução.",
      keyTakeaways: ["Ao ler um exemplo com um objeto fixo, é possível verificar a forma dos dados durante o desenvolvimento. Para um resultado recebido da rede, confira os campos antes de confiar no valor. Um servidor pode devolver uma mensagem de erro em vez da sessão esperada."],
    },
    examples: {
      'rn-ts-objeto': {
        steps: [
          'type nomeia a estrutura. A linha const aula cria a ficha. A função legenda espera uma Sessao e declara depois do parêntese que devolve uma string.',
          'Na chamada, item indica a ficha de id 7. A função lê 25, junta a unidade e devolve o texto. console.log escreve esse retorno na área de saída.',
        ],
        usage: "Use uma função como legenda para formatar o mesmo valor em vários lugares. O tipo string informa que a resposta é texto. Se mais tarde você quiser somar as durações, use os campos numéricos originais e só formate ao exibir.",
      },
      'rn-ts-array': {
        steps: [
          'Os colchetes da declaração indicam uma lista de sessões. Depois do sinal de igualdade, os colchetes contêm dois objetos reais separados por vírgula.',
          'map visita cada item e cria dois textos. join intercala o separador somente entre eles. Os minutos da lista original continuam numéricos.',
        ],
        usage: "Use map quando espera uma saída para cada entrada. join recebe um separador e devolve uma única string. Em um relatório vazio ele devolve texto vazio. Verifique itens.length se quiser mostrar uma orientação quando ainda não há registros.",
      },
    },
  },
  "java-primeiro-programa": {
    heading: "Como dar uma instrução ao computador",
    concept: "Imagine um painel de recepção que deve mostrar uma saudação. O programa é a sequência de instruções que produz esse painel. Você escreve o código-fonte em um editor de texto simples. O terminal é a janela em que digita comandos para trabalhar com arquivos. O JDK é o conjunto de ferramentas que permite transformar o texto em um programa e executá-lo.",
    application: "Abra o terminal na pasta de Main.java. O comando dir no Windows ou ls no macOS e Linux deve mostrar esse nome exato. Se aparecer Main.java.txt, corrija a extensão. PATH é a lista de pastas em que o sistema procura comandos como java.",
    hint: "No primeiro exemplo, localize a linha que escreve a saudação. Duplique essa linha antes da chave que fecha main e mude apenas o texto entre aspas. Salve e compile novamente depois de cada edição.",
    tools: {
      heading: "Como reconhecer um comando e uma instrução",
      content: "No terminal, mkdir curso cria uma pasta e cd curso entra nela. No editor, class dá nome à classe e as chaves delimitam seu conteúdo. Um par de parênteses após um nome indica aqui uma declaração ou uma chamada de método. Na declaração escrevemos os tipos aceitos. Na chamada fornecemos os dados, como \"Olá\". Uma linha iniciada por // é um comentário para o leitor.",
      keyTakeaways: ["Durante o estudo, java Main.java permite experimentar uma mudança em um arquivo. Use javac Main.java e depois java Main para separar os erros de compilação das falhas que só aparecem na execução."],
    },
    examples: {
      "java-primeiro-programa-main": {
        steps: [
          "Main é o nome da classe, o bloco que agrupa o código. public permite acesso de fora. O Java diferencia maiúsculas de minúsculas, por isso Main.java e main.java podem identificar arquivos diferentes.",
          "O método main é a primeira rotina chamada. static permite chamá-la pela classe. void diz que ela termina sem devolver um valor. String[] args é a lista de textos recebidos no terminal. Sem argumentos, ela começa vazia. throws Exception permite que uma falha saia do método.",
          "Em System.out.println, System é uma classe do Java, out é a saída padrão e println é a ação de escrever e mudar de linha. Os pontos ligam esses nomes. Os parênteses contêm o texto, as aspas delimitam o texto e o ponto e vírgula encerra a instrução.",
          "Ao executar javac Main.java, procure Main.class na pasta. Ele contém instruções chamadas bytecode. Com java Main, a máquina virtual lê esse arquivo e escreve Olá, Java! sem aspas.",
        ],
        usage: "System.out é a saída padrão que o Java disponibiliza por meio de um objeto PrintStream. Use println para conferir cada registro de uma importação em uma linha. A chamada devolve void, então não há resultado para guardar com =.",
      },
      "java-primeiro-programa-extra": {
        steps: [
          "print escreve Curso e o espaço depois dos dois-pontos. O cursor continua na mesma linha, logo após o espaço.",
          "println escreve Java a partir dali e avança para a linha seguinte. O último println põe Aula 1 na segunda linha. Troque o primeiro print por println e conte três linhas.",
        ],
        usage: "Em um recibo simples, use print para escrever o rótulo \"Total \" e println para completar a linha com o preço. Um println sem argumentos apenas avança uma linha. Isso ajuda a separar dois recibos.",
      },
    },
  },
  "java-variaveis": {
    heading: "Por que a média pode perder uma parte?",
    concept: "Um aluno fez sete pontos em dois dias. Para dividir os pontos igualmente precisamos representar meio ponto. int guarda números inteiros e double representa números com parte fracionária, às vezes com aproximação. O tipo dos valores usados na divisão determina como a conta é feita antes de guardar o resultado.",
    application: "Com 9 pontos em 4 dias, a divisão inteira dá 2, o resto é 1 e a média com fração é 2.25. O resto conta unidades que sobraram. A parte .25 representa uma dessas unidades dividida pelos quatro dias.",
    hint: "No primeiro programa, altere os valores nas declarações. Execute uma vez com (double) antes de pontos e outra sem ele. Anote o resultado da divisão antes de olhar para a variável media.",
    tools: {
      heading: "Como reconhecer o tipo de uma conta",
      content: "Em int pontos = 7, int define os valores permitidos, pontos identifica a variável e = guarda o valor à direita. A escrita de um número diretamente no programa é um literal. Java usa ponto decimal, como 7.0. Os símbolos / e % são operadores da linguagem e não exigem importar uma biblioteca.",
      keyTakeaways: ["Para informar quantos grupos completos de quatro pessoas cabem em uma turma de dez, use 10 / 4. Para saber quantas ficam de fora, use 10 % 4. Para uma média que admite frações, use 10.0 / 4."],
    },
    examples: {
      "java-variaveis-main": {
        steps: [
          "pontos recebe 7 e dias recebe 2. final impede atribuir outro valor a dias durante essa execução. Você ainda pode editar o arquivo e executar de novo.",
          "O cast (conversão explícita) transforma 7 em 7.0 antes da divisão. Assim 7.0 / 2 vale 3.5. Em (double) (7 / 2) a divisão já teria descartado a fração, dando 3.0.",
          "O operador % calcula o resto inteiro. Duas vezes 3 consomem 6 pontos e sobra 1. A presença de \" resto \" faz o sinal + unir os valores em uma frase.",
        ],
        usage: "Ao calcular a média de avaliações, converta um operando antes da divisão. Confira também se dias é maior que zero. Sem dias registrados, mostre uma mensagem em vez de apresentar uma média sem sentido.",
      },
      "java-variaveis-extra": {
        steps: [
          "A loja cobra 1000 centavos em três parcelas. A divisão inteira reserva 333 para cada uma e deixa 1 centavo fora.",
          "A última recebe a base mais o resto, chegando a 334. As aspas com espaço separam os valores na impressão. Confira a cobrança somando 333 + 333 + 334.",
        ],
        usage: "Ao parcelar 10,01 reais, guarde 1001 centavos em um int e confira que as parcelas 333, 333 e 335 preservam o total. Colocar a sobra na última é uma regra escolhida pela loja. Outra loja pode distribuir um centavo por vez.",
      },
    },
  },
  "java-entrada": {
    heading: "Do teclado à decisão",
    concept: "Uma ficha de inscrição chega como texto. Mesmo que o usuário veja 18, o programa recebe os caracteres 1 e 8. Primeiro reconheça o formato permitido. Só então transforme o texto em número para comparar com o limite da inscrição.",
    application: "O símbolo ! inverte uma condição. Em if, else if e else apenas o primeiro caminho aplicável roda. Para \"x\", a primeira pergunta é se o formato está errado. Para \"16\", a pergunta seguinte é se a idade é insuficiente.",
    hint: "Substitua o texto dentro de new Scanner a cada teste. Para ter três respostas, use um ramo para formato inválido, outro para menores de idade e um último para inscrição.",
    tools: {
      heading: "Quando ler, limpar e converter",
      content: "Scanner pertence a java.util. new Scanner(\"18\") prepara uma leitura repetível de texto fixo. Com new Scanner(System.in), nextLine() aguarda uma linha digitada e a devolve como String. Integer.parseInt é estático e recebe texto com um inteiro válido. Antes de converter, matches pode testar o formato e devolver true ou false.",
      keyTakeaways: ["Em um cadastro, converter idade permite comparar com 18. Em um código postal, conserve o texto para manter zeros à esquerda. A expressão regular da aula só aceita um ou dois dígitos e precisa de ajuste se a matrícula aceitar pessoas com 100 anos ou mais."],
    },
    examples: {
      "java-entrada-main": {
        steps: [
          "new Scanner cria um leitor. Aqui ele lê o texto fornecido no programa, o que permite repetir o mesmo teste sem digitar. nextLine lê a linha e strip remove os espaços das pontas.",
          "matches exige que a linha inteira siga o padrão. [0-9] aceita um dígito e {1,2} exige uma ou duas ocorrências. Com abc a primeira condição falha e && dispensa a segunda.",
          "Integer.parseInt converte \"18\" em 18. O operador >= inclui o próprio limite. Com 18 a inscrição é aceita. Com 17 o programa segue para else.",
        ],
        usage: "Para testar interativamente, troque o argumento do construtor por System.in, execute e pressione Enter após digitar a idade. Se o leitor puder receber o fim de um arquivo, consulte hasNextLine() antes de nextLine() para saber se ainda existe uma linha.",
      },
      "java-entrada-extra": {
        steps: [
          "var pede ao compilador que descubra o tipo do leitor a partir de new. O nome java.util.Scanner mostra também o pacote em que a classe está organizada.",
          "strip deixa SIM. equalsIgnoreCase compara o conteúdo ignorando diferenças de maiúsculas. O primeiro ramo escreve Confirmado e os demais são pulados. Com \"talvez\", os dois testes falham e sobra a orientação final.",
        ],
        usage: "Use equalsIgnoreCase em confirmações para que SIM e Sim tenham o mesmo efeito. Para senhas, maiúsculas e espaços podem fazer parte do valor. A comparação também não elimina acentos, portanto nao e não continuam diferentes.",
      },
    },
  },
  "java-lacos": {
    heading: "Como percorrer uma semana sem perder dias",
    concept: "Um vetor é uma sequência de posições numeradas a partir de zero. Em três dias de estudo, as posições são 0, 1 e 2. O tamanho é 3. Um acumulador guarda a resposta parcial enquanto o laço repete o trabalho para cada posição.",
    application: "Um int[][] guarda vetores de inteiros. Imagine duas linhas, uma com 10 e 20 e outra com 5. O laço externo escolhe a linha. O interno visita cada valor dela. Se o total começa antes dos dois laços, termina em 35 mesmo com linhas de tamanhos diferentes.",
    hint: "Use o primeiro exemplo. Troque o vetor por duas semanas e o for por dois laços com dois-pontos. Deixe o total fora deles e mantenha o switch depois de percorrer as duas linhas.",
    tools: {
      heading: "Como escolher o tipo de repetição",
      content: "Em for (int i = 0; i < dias.length; i++), os dois pontos e vírgulas separam preparação, condição e avanço. dias[i] lê uma posição. length é um campo do vetor. Já em uma String, length() é um método. Em for (int dia : dias), leia os dois-pontos como “para cada dia em dias”.",
      keyTakeaways: ["Use o índice para apontar o dia com erro. Use o percurso por valores quando importa só somar minutos. Se ainda não sabe quantas entradas chegarão, um while pode repetir enquanto o leitor indicar que há outra linha."],
    },
    examples: {
      "java-lacos-main": {
        steps: [
          "int[] indica vários inteiros. O for começa com i igual a 0, testa i < minutos.length antes de cada volta e usa i++ para avançar uma posição depois da soma.",
          "total += minutos[i] soma o valor atual ao que já havia. O total passa por 15, 15 e 45. O dia com zero também ocupa uma posição.",
          "switch escolhe um texto pelo valor de total. A seta entrega o resultado do caso. case 0 entrega Pausa e default cobre os outros valores. Com um vetor vazio o corpo do laço não roda.",
        ],
        usage: "Em um resumo de horas, switch produz um rótulo para cada valor conhecido e default atende o restante. Para três faixas de duração, como abaixo de 15, até 60 e acima de 60, comparações em if e else if deixam os limites explícitos.",
      },
      "java-lacos-extra": {
        steps: [
          "Em for (int minutos : dias), minutos recebe um valor do vetor por vez, na ordem. atual mede a sequência em andamento e maior guarda o recorde.",
          "Os valores de atual são 1, 2, 0, 1, 2, 3 e 0. Cada zero encerra a sequência atual. Como maior só muda quando o recorde é superado, o último zero preserva o resultado 3.",
        ],
        usage: "Ao contar dias de estudo consecutivos, guarde o recorde separado da série atual. Experimente dois dias sem estudo no fim. A sequência atual vira zero, mas a melhor série continua disponível para o relatório.",
      },
    },
  },
  "java-metodos": {
    heading: "O que entra e o que volta de um método",
    concept: "Um método reúne instruções sob um nome. O parâmetro é o nome usado dentro da rotina. O argumento é o valor enviado na chamada. Em uma função que dobra 4, o parâmetro n recebe 4 e return entrega 8 ao ponto que fez a chamada.",
    application: "Duas rotinas podem ter o mesmo nome se os parâmetros forem diferentes. Isso se chama sobrecarga. Um vetor guarda seus elementos em um objeto. A variável que aponta para ele contém uma referência, como o endereço de uma ficha. Java copia o valor do argumento, inclusive quando esse valor é uma referência.",
    hint: "No primeiro exemplo, compare editar o elemento de uma ficha compartilhada com trocar apenas o endereço que a rotina recebeu. Escreva o valor de notas[0] depois da primeira chamada, antes de calcular o dobro.",
    tools: {
      heading: "Como o compilador distingue chamadas",
      content: "A assinatura de uma operação inclui o nome e os tipos dos parâmetros na ordem declarada. somar(int) e somar(int[]) são operações diferentes. Os nomes locais dos parâmetros podem mudar sem afetar quem faz a chamada. Mudar só o retorno não cria outra sobrecarga.",
      keyTakeaways: ["Uma loja pode oferecer calcular(int quantidade) e calcular(int quantidade, int desconto). Quando duas operações fazem coisas diferentes, nomes diferentes como dobrar e incrementarPrimeiro facilitam a leitura."],
    },
    examples: {
      "java-metodos-main": {
        steps: [
          "notas guarda a referência para um vetor com 5. somar(notas) recebe um vetor, então o compilador escolhe a versão void. dados e notas dão acesso ao mesmo elemento.",
          "dados[0]++ altera o elemento de 5 para 6. Já dados = new int[]{9} faria a variável local apontar para outro vetor, deixando o original intacto.",
          "somar(notas[0]) recebe o inteiro 6. A versão int retorna 6 + 6 sem alterar o vetor. A barra está entre aspas, por isso o resultado é o texto 12 / 6.",
        ],
        usage: "Antes de alterar dados[0], avalie se há elementos com dados.length > 0. Um vetor vazio não possui posição zero. Em um relatório que precisa preservar as notas originais, calcule sobre um valor local ou sobre uma cópia.",
      },
      "java-metodos-extra": {
        steps: [
          "aceita devolve um boolean, que só pode ser true ou false. As duas comparações ligadas por && precisam ser verdadeiras.",
          "O laço testa os dois limites e seus vizinhos de fora. Zero falha no limite inferior, 1 e 999 passam e 1000 ultrapassa o superior. Assim se testa se as pontas fazem parte da faixa.",
        ],
        usage: "Uma função que devolve boolean funciona como pergunta em if (aceita(valor)). Use a mesma função na importação de um arquivo e na digitação manual para que as duas entradas sigam limites idênticos.",
      },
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
    tools: {
      heading: "Como consultar a API de números decimais",
      content: "BigDecimal e RoundingMode ficam em java.math. O construtor recebe aqui uma String. Os métodos multiply e subtract recebem outro BigDecimal e devolvem um novo valor. setScale recebe a quantidade de casas e a regra de arredondamento. Objects.requireNonNull, de java.util, devolve a referência válida ou interrompe a chamada se ela for nula.",
      keyTakeaways: ["Escolha centavos inteiros para somar preços já fixados em centavos. Use BigDecimal quando houver taxas e cálculos intermediários com mais casas. Se o contrato manda arredondar por item, arredondar somente o total pode alterar a cobrança."],
    },
    examples: {
      "java-basics-money-code": {
        steps: [
          "package organiza a classe e import permite escrever nomes curtos. O método static pode ser chamado como InvoiceCalculator.calculateFinalTotal. Ele recebe o subtotal e o plano e devolve outro BigDecimal.",
          "requireNonNull interrompe a chamada se não houver subtotal. compareTo devolve um número negativo quando o subtotal é menor que zero. throw encerra o cálculo com uma indicação de erro.",
          "A expressão com ? e : escolhe texto vazio quando o plano é null. Nos demais casos toUpperCase normaliza o nome. Para \"pro\", o switch encontra PRO e escolhe 0.08. Um plano desconhecido recebe taxa zero.",
          "Com 80.00, multiply calcula 6.4000 e subtract produz 73.6000. setScale(2, HALF_EVEN) retorna 73.60. Em um empate exato, a última casa mantida fica par. O método devolve esse valor ao chamador, sem imprimir.",
        ],
        usage: "Para organizar preços, compareTo informa um valor negativo, zero ou um valor positivo. Assim 2.0 e 2.00 são numericamente iguais. equals leva em conta também a escala. Ao normalizar planos definidos pelo sistema, Locale.ROOT evita que o idioma do computador mude a conversão para maiúsculas.",
      },
    },
  },
  "java-classes": {
    heading: "Como manter o saldo correto",
    concept: "Uma classe descreve quais dados e operações uma conta possui. Cada conta criada é uma instância. O saldo atual é o estado dela. Encapsular é restringir a alteração desse estado a operações que conferem as regras, como recusar um débito maior que o disponível.",
    application: "Se b recebe a, os dois nomes passam a indicar a mesma conta. Um novo comando new Conta cria outra conta. Para contar instâncias, conte quantas vezes o construtor foi executado.",
    hint: "Comece com new Conta(3). Faça cada tentativa em uma instrução separada. Imprima o retorno e o saldo após cada uma para distinguir recusa de pagamento aprovado.",
    tools: {
      heading: "Construtor, campo e método de consulta",
      content: "Em Conta conta = new Conta(10), o primeiro Conta é o tipo da variável. new pede uma instância e Conta(10) seleciona o construtor por seus argumentos. Um construtor não declara tipo de retorno. private restringe o acesso ao campo. this identifica a instância que recebeu a operação.",
      keyTakeaways: ["Ao modelar estoque, deixe a quantidade protegida e ofereça retirar(unidades) e quantidade(). Uma chamada pode rejeitar uma saída maior que o saldo. Uma atribuição pública ao campo permitiria ignorar essa regra."],
    },
    examples: {
      "java-classes-main": {
        steps: [
          "O construtor Conta tem o nome da classe. Ele rejeita um valor inicial negativo. Em this.saldo = saldo, o lado esquerdo é o campo do objeto e o direito é o valor recebido.",
          "O operador || significa ou. Basta valor ser zero, negativo ou maior que o saldo para return false sair antes da subtração. Um valor aceito reduz o saldo e retorna true.",
          "A conta começa em 10. A primeira chamada debita 7 e deixa 3. A segunda pede 4, falha e mantém o saldo. A impressão combina false com 3.",
        ],
        usage: "Para uma recusa normal, como saldo insuficiente, o chamador pode testar o boolean de debitar e orientar o usuário. Um saldo inicial negativo viola a própria criação da conta, por isso o construtor lança IllegalArgumentException.",
      },
      "java-classes-extra": {
        steps: [
          "Cada new Diario cria um campo total próprio, inicialmente zero. registrar soma minutos somente quando estão entre 1 e 999.",
          "As chamadas de ana alteram a mesma instância, primeiro para 15 e depois para 35. A chamada de bia altera a outra para 10. total() permite consultar cada valor sem atribuir diretamente ao campo.",
        ],
        usage: "Se o total fosse static, seria compartilhado pela classe. Mantenha o campo por instância quando cada aluno deve ter seu próprio histórico. Use uma variável local quando o número só precisa existir durante uma chamada.",
      },
    },
  },
  "java-polimorfismo": {
    heading: "Como trocar uma regra de preço",
    concept: "Uma interface declara operações que um objeto deve oferecer. Uma implementação fornece as instruções dessas operações. Um pedido pode pedir o preço a qualquer objeto que cumpra o contrato Tarifa. Esse uso de uma mesma chamada com comportamentos diferentes é polimorfismo.",
    application: "implements assume o contrato. extends herda comportamento de uma classe. Uma classe abstract serve como base e não pode ser criada diretamente com new. @Override pede ao compilador que confira se a nova versão realmente substitui um método herdado.",
    hint: "Use NORMAL antes de criar outra tarifa. Para oferecer gratuidade, copie a estrutura de Bolsa, faça calcular devolver zero e passe uma instância dessa classe ao construtor de Pedido.",
    tools: {
      heading: "Como ler uma implementação de interface",
      content: "Em interface Tarifa, a operação calcular declara o que deve existir. Uma classe concreta que implementa o contrato oferece o corpo do método. Uma implementação pública precisa continuar pública. @Override ajuda o compilador a detectar que você escreveu um nome ou um tipo incorreto.",
      keyTakeaways: ["Uma única condição é suficiente para uma promoção curta. Quando o sistema ganha muitas regras de cobrança com testes próprios, passe ao pedido uma implementação de Tarifa para cada regra. A escolha fica separada do cálculo."],
    },
    examples: {
      "java-polimorfismo-main": {
        steps: [
          "enum Plano limita as escolhas a NORMAL e BOLSA. A expressão condição ? a : b escolhe a quando o teste é verdadeiro. Aqui ela cria uma Bolsa.",
          "Pedido guarda a tarifa recebida. total pede calcular(80). O tipo Tarifa garante que o método existe e o objeto Bolsa determina qual implementação será usada.",
          "super.calcular(80) executa o cálculo de Base e devolve 80. A divisão por 2 deixa 40. Normal apenas herda o cálculo integral.",
        ],
        usage: "No caixa, um Plano é uma opção entre valores conhecidos. O enum evita digitar nomes de plano como texto solto. super.calcular permite reaproveitar a etapa da classe base quando uma modalidade precisa aplicar um ajuste adicional.",
      },
      "java-polimorfismo-extra": {
        steps: [
          "Curto e Relogio cumprem o contrato Formato. O vetor pode reunir os dois porque ambos oferecem exibir.",
          "Na primeira volta saem 95 min. Na segunda, 95 / 60 conta uma hora inteira e 95 % 60 deixa 35 minutos. A mesma chamada apresenta duas representações do mesmo tempo.",
        ],
        usage: "Para enviar o mesmo relatório por mensagem curta e por e-mail, mantenha minutos como int e escolha Formato na hora da exibição. Cada implementação devolve uma String. A regra que acumulou os minutos não precisa conhecer as unidades da tela.",
      },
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
    tools: {
      heading: "Como ler tipos de resposta",
      content: "O contrato PaymentResult limita os tipos de resultado aceitos. Em record Declined(String reasonCode), o Java cria a operação reasonCode() que devolve uma String. Uma declaração de record também fornece uma forma de criar o valor com new. No construtor compacto, os parâmetros recebem os nomes dos componentes.",
      keyTakeaways: ["Use enum quando basta representar um estado como ABERTO ou FECHADO. Prefira resultados específicos quando cada caso precisa de campos diferentes, como o código da transação aprovada e o motivo de uma recusa."],
    },
    examples: {
      "java-records-sealed-code": {
        steps: [
          "PaymentResult é o contrato. permits lista os três resultados permitidos. Cada record declara os dados entre parênteses e implements PaymentResult permite que todos sejam enviados ao mesmo método.",
          "Em Approved, o construtor compacto verifica o identificador antes de guardar os componentes. isBlank detecta inclusive um texto feito só de espaços. Um identificador inválido interrompe a criação.",
          "No switch, case Approved a verifica o tipo e dá o nome a ao objeto. a.transactionId() lê seu identificador. Uma aprovação com código T7 produz PAID:T7. Uma recusa lê reasonCode e uma revisão lê auditQueueId.",
        ],
        usage: "Em um painel de pagamentos, um switch por tipo permite pedir transactionId() só no ramo Approved. Para experimentar uma recusa, dentro do mesmo projeto passe new PaymentResult.Declined(\"SALDO\") a PaymentResult.toHttpSummary. O retorno será REJECTED:SALDO.",
      },
    },
  },
  "java-colecoes": {
    heading: "Uma lista de presença com três perguntas",
    concept: "Uma escola quer saber quem já veio, quem chegou primeiro e quantas visitas cada aluno fez. Um conjunto guarda elementos distintos. Uma fila guarda a ordem de atendimento. Um mapa associa uma chave a um valor, como um nome a uma contagem.",
    application: "Em Map<Aluno, Integer>, os sinais de menor e maior delimitam os tipos aceitos. O record Aluno compara o nome por conteúdo. Dois objetos com nome Ana são iguais para este cadastro. Em um sistema com homônimos use um identificador único.",
    hint: "O programa já remove a primeira pessoa. Depois da impressão use removeFirst mais uma vez e consulte size. A remoção da fila não apaga o histórico do mapa.",
    tools: {
      heading: "Como escolher uma coleção em java.util",
      content: "List.of preserva ordem e repetição e produz uma lista que não aceita alterações. HashSet.add devolve se o valor entrou pela primeira vez. ArrayDeque.addLast acrescenta ao fim e removeFirst retira do começo. HashMap associa cada chave a um valor. new HashMap<>() permite inferir os tipos quando a declaração à esquerda os informa.",
      keyTakeaways: ["Uma fila de atendimento precisa de ordem. Uma lista de códigos já lidos precisa evitar duplicatas. Um contador por pessoa precisa de uma chave e um número. Use uma coleção por responsabilidade quando a mesma entrada participa das três perguntas."],
    },
    examples: {
      "java-colecoes-main": {
        steps: [
          "vistos.add devolve true quando o aluno é novo. Assim entram Ana e Bia em fila.addLast. A terceira visita é de outra instância com o mesmo nome Ana e não entra de novo.",
          "getOrDefault procura o número anterior ou usa zero. put grava o valor mais um. O mapa passa por Ana 1, Bia 1 e Ana 2.",
          "removeFirst retira Ana do início. primeiro.nome() lê o nome e visitas.get(primeiro) busca as duas visitas. Bia continua esperando.",
        ],
        usage: "Para chamar o próximo cliente, removeFirst serve quando já se sabe que a fila contém alguém. pollFirst devolve null se ela estiver vazia. No mapa, getOrDefault fornece zero para a primeira visita e put registra o novo valor.",
      },
      "java-colecoes-extra": {
        steps: [
          "7L é um inteiro do tipo long usado como identificador. put registra 30 minutos. putIfAbsent só preenche a posição se ela estiver sem valor.",
          "Como já existe 30, a tentativa com 45 retorna o anterior e mantém o mapa. containsKey(8L) pergunta por outro identificador e retorna false.",
        ],
        usage: "Para cadastrar uma preferência inicial sem apagar a escolha anterior, use putIfAbsent. Ele devolve o valor que já estava associado ou null se não havia valor. Em mapas que aceitam null, containsKey diferencia chave ausente de chave presente com valor nulo.",
      },
    },
  },
  "java-erros": {
    heading: "Separar uma entrada ilegível de uma regra violada",
    concept: "Um arquivo de duração pode conter \"x\", \"-2\" e \"5\". O primeiro texto não representa um inteiro. O segundo representa um inteiro permitido pelo Java, mas proibido pelo diário. O terceiro serve para a soma. Cada caso pede uma resposta diferente.",
    application: "Uma exceção interrompe o caminho normal de execução. try delimita a tentativa e catch recebe um tipo específico de falha. Quando o bloco está dentro do laço, uma falha tratada permite passar ao próximo item.",
    hint: "Inclua \"-2\" na sequência do primeiro programa. Dentro de try, separe a conversão da soma. Use if para aprovar o sinal do número e deixe o catch cuidar apenas do formato.",
    tools: {
      heading: "Quando capturar uma falha",
      content: "Integer.parseInt pertence à biblioteca padrão e pode lançar NumberFormatException. Um catch com esse tipo captura a falha de conversão. throw cria o desvio naquele ponto do programa. throws na declaração informa que uma falha pode sair do método. Uma exceção traz tipo, mensagem e a sequência de chamadas até a falha.",
      keyTakeaways: ["Se uma linha de uma lista de presenças estiver ruim, pode ser seguro registrar o erro e seguir adiante. Se duas gravações formam uma única transferência, trate a operação inteira como uma unidade para evitar um resultado parcial."],
    },
    examples: {
      "java-erros-main": {
        steps: [
          "O laço lê textos, mesmo quando contêm números. Na primeira passagem parseInt devolve 3 e a soma passa a 3.",
          "Com x, parseInt lança NumberFormatException antes da atribuição. catch escreve inválido com um espaço. A próxima volta soma 4 e println completa a linha com 7.",
        ],
        usage: "O texto \"-2\" é um inteiro válido para parseInt. Use uma condição depois da conversão para rejeitar minutos negativos. O mesmo catch trata números inteiros grandes demais para caber em int, mesmo que só haja dígitos.",
      },
      "java-erros-extra": {
        steps: [
          "O índice i permite identificar a posição que deu problema. O texto abc está no índice 1. A expressão (i + 1) mostra a linha 2 para quem conta a partir de 1.",
          "O laço mantém os 15 minutos já lidos e soma os 20 seguintes. A saída informa a linha inválida antes do total de 35.",
        ],
        usage: "Em uma importação, avise em qual linha o usuário deve corrigir a planilha. A contagem i + 1 pressupõe que a primeira linha já contém dados. Se o cabeçalho foi removido antes, some mais uma linha ao número exibido.",
      },
    },
  },
  "java-generics": {
    heading: "Ler e gravar valores de tipos diferentes",
    concept: "Integer representa inteiros como objetos e Double representa valores com fração. Ambos são tipos de Number. Uma lista de Integer só aceita inteiros desse tipo. Uma lista de Number pode receber os dois. O compilador verifica o contrato para evitar uma leitura incompatível mais tarde.",
    application: "T representa um tipo escolhido para uma chamada. O curinga ? representa um tipo específico que o método desconhece. Em ? extends Number, é seguro ler como Number. Em ? super Integer, é seguro inserir um Integer porque a lista aceita esse tipo ou um tipo mais geral.",
    hint: "Acrescente destino.add(2.5) após copiar e observe a lista. Experimente a cópia inversa em uma linha separada e remova essa linha depois de observar o erro de compilação.",
    tools: {
      heading: "Quando generalizar um método",
      content: "Em static <T> T primeiro(...), o primeiro T entre sinais declara o nome de tipo e o segundo informa o retorno. Em Optional<T>, o retorno é uma embalagem que pode ou não conter um T. O compilador escolhe o tipo usando os argumentos da chamada. Em List<?> existe um tipo de elemento, mas o método não sabe qual é.",
      keyTakeaways: ["Para uma função de soma que só recebe inteiros, List<Integer> pode bastar. Para copiar notas inteiras e decimais para um relatório que aceita Number, indique de onde se lê e onde se escreve com os limites extends e super."],
    },
    examples: {
      "java-generics-main": {
        steps: [
          "A declaração antes de void exige que T seja Number ou um subtipo. A origem fornece valores compatíveis com T. O destino pode recebê-los. O for lê um n por vez e add o coloca no final.",
          "Na chamada, List.of cria uma lista de inteiros 2 e 3. ArrayList permite acréscimos. O destino aceita Number, logo pode receber esses inteiros. O sentido inverso seria arriscado se houvesse um Double.",
        ],
        usage: "List.of funciona como origem para copiar. No destino precisamos de add, então use uma lista modificável como ArrayList. Uma lista fixa pode ter o tipo correto e mesmo assim rejeitar add na execução.",
      },
      "java-generics-extra": {
        steps: [
          "primeiro usa o mesmo T na lista e no resultado. Optional indica um valor que pode faltar. Uma lista vazia retorna empty antes de tentar get(0).",
          "Com nomes, o primeiro item é Ana. Para a lista de inteiros vazia, orElse fornece 0. O tipo explícito em List.<Integer>of() informa ao compilador o tipo mesmo sem elementos.",
        ],
        usage: "Optional.ofNullable transforma null em vazio. orElse recebe um valor de reserva já calculado. Use orElseGet se o valor só deve ser produzido quando faltar o resultado, por exemplo ao consultar um segundo catálogo.",
      },
    },
  },
  "java-lambdas": {
    heading: "Transformar, escolher e encerrar uma busca",
    concept: "Uma lambda descreve uma operação curta. Em s -> s.length() >= 4, s é o texto recebido e a expressão após a seta produz verdadeiro ou falso. Predicate é o contrato para esse teste. Uma referência como String::strip equivale aqui a s -> s.strip().",
    application: "Um stream descreve uma sequência de operações. map transforma cada valor e filter conserva os que passam no teste. Uma operação terminal como findFirst ou sum solicita os resultados. Para fazer outra pergunta sobre a lista, crie um novo stream.",
    hint: "Aplique o limite de quatro caracteres depois de strip. Para contar todas as letras, recomece na lista original e use mapToInt com String::length sem o filtro de tamanho.",
    tools: {
      heading: "Como ler uma sequência de transformações",
      content: "Em s -> !s.isBlank(), a seta separa a entrada do teste. Um Predicate<String> recebe um texto e devolve boolean. String::strip referencia uma operação sem chamá-la naquele ponto. stream() cria o percurso, map converte, filter seleciona e uma operação terminal consome os elementos necessários.",
      keyTakeaways: ["Ao procurar o primeiro nome válido, use findFirst para poder parar cedo. Ao calcular o total do mês, sum precisa visitar todos os valores aceitos. Para acompanhar o índice e interromper por várias condições, um for pode ser mais simples."],
    },
    examples: {
      "java-lambdas-main": {
        steps: [
          "O primeiro texto vira uma cadeia vazia após strip. O sinal ! inverte isBlank e o filtro descarta o texto vazio. A segunda entrada vira Ana e passa.",
          "findFirst pode parar ali sem processar Bia. orElseGet chama a função sem parâmetros () -> \"Visitante\" somente quando nenhum nome foi encontrado.",
        ],
        usage: "Se a lista vier vazia, orElseGet executa o fornecedor de reserva. Os parênteses vazios em () -> \"Visitante\" indicam que essa função não recebe argumento. Para uma constante simples, orElse(\"Visitante\") também serve.",
      },
      "java-lambdas-extra": {
        steps: [
          "A versão com for soma 15 e 30. Os valores 0 e 1000 estão fora do intervalo permitido. A outra versão repete a regra com filter.",
          "mapToInt extrai o valor inteiro de cada Integer e sum produz 45. O operador != verifica se as contas divergiram. Se divergirem, AssertionError interrompe o programa antes de imprimir um total incorreto.",
        ],
        usage: "mapToInt recebe uma função que extrai um int de cada item e cria um fluxo de inteiros. Integer::intValue faz essa extração. A soma de um fluxo vazio é zero. No diário isso permite mostrar zero minutos em uma semana sem sessões.",
      },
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
    tools: {
      heading: "Como escolher o resultado de collect",
      content: "java.util.stream.Collectors fornece receitas para reunir elementos. groupingBy escolhe em qual grupo o registro entra e summingInt define o cálculo por grupo. O método collect aplica a receita e devolve o mapa. Map.of() sem argumentos cria um mapa vazio que recusa alterações.",
      keyTakeaways: ["Um relatório de pontos por curso requer um mapa. Se o pedido for somente o total geral, mapToInt seguido de sum evita criar grupos. Para conferir presença repetidamente, prepare um conjunto com os identificadores."],
    },
    examples: {
      "java-streams-map-code": {
        steps: [
          "ActivityLog guarda trackId e expEarned. A função recebe uma lista desses registros e devolve um mapa de textos para totais inteiros. Uma lista ausente ou vazia produz Map.of(), um mapa vazio.",
          "O filtro exige uma chave presente e pontos positivos. collect reúne os eventos aprovados. groupingBy escolhe trackId como chave e summingInt decide como combinar os pontos de cada grupo.",
          "Com Java 10, SQL 5 e Java 20, a terceira linha volta ao grupo Java. O resultado contém Java com 30 e SQL com 5, embora só existam duas chaves para três eventos.",
        ],
        usage: "A referência ActivityLog::expEarned equivale aqui a log -> log.expEarned(). Se o painel precisar contar atividades em vez de somar pontos, use Collectors.counting() no segundo argumento de groupingBy e receba Map<String, Long>.",
      },
    },
  },
  "java-algoritmos": {
    heading: "Procurar em um catálogo ordenado",
    concept: "Ao procurar um livro em uma estante em ordem alfabética, olhar um título do meio permite abandonar um lado inteiro. Em uma busca recursiva, o método chama a si mesmo passando limites mais próximos. O caso base é a condição que encerra essas chamadas.",
    application: "Em 2, 5, 7 e 9, o valor 6 entraria no índice 2. Arrays.binarySearch codifica uma ausência como menos o índice de inserção menos um. Aqui devolveria -3. Assim até uma inserção na posição zero resulta em número negativo.",
    hint: "Substitua só o alvo do primeiro programa. Imprima também Arrays.binarySearch(notas, 8) após a ordenação. Compare o significado dos sinais antes dos valores exatos.",
    tools: {
      heading: "Ordenar uma vez ou buscar diretamente?",
      content: "Arrays.sort organiza o próprio vetor e retorna void. Arrays.binarySearch exige ordem compatível e devolve um índice ou um número negativo que informa a ausência. Para objetos, Comparator é a regra que decide qual dos dois valores vem antes. A comparação devolve um inteiro negativo, zero ou positivo.",
      keyTakeaways: ["Se a pessoa vai consultar uma lista curta uma única vez, percorra diretamente. Para muitas buscas em um catálogo já ordenado, dividir o intervalo pela metade evita repetir toda a leitura. Depois de inserir dados fora de ordem, restaure a ordenação antes de buscar."],
    },
    examples: {
      "java-algoritmos-main": {
        steps: [
          "Arrays.sort muda a ordem do próprio vetor para 2, 5, 7 e 9. Os limites inclusivos começam em 0 e 3. A divisão inteira dá o índice central 1, onde está 5.",
          "Como 7 é maior, a nova chamada fica entre 2 e 3. O índice central agora é 2 e contém 7. Cada return repassa o índice encontrado até println.",
          "Se inicio ultrapassar fim, não sobrou posição para verificar. Retornar -1 encerra a recursão antes de acessar o vetor.",
        ],
        usage: "O cálculo inicio + (fim - inicio) / 2 evita somar dois índices grandes diretamente. Ao buscar produtos repetidos, a busca pode encontrar qualquer posição correspondente. Para obter o primeiro, continue procurando à esquerda após o acerto.",
      },
      "java-algoritmos-extra": {
        steps: [
          "O record Nota associa uma pessoa à pontuação. A cópia em ArrayList pode ser reordenada. comparingInt usa os pontos como critério e reversed coloca os maiores primeiro.",
          "thenComparing usa o nome apenas para desempatar. Ana e Bia têm 9 e aparecem nessa ordem alfabética. Ivo, com 7, aparece depois.",
        ],
        usage: "Em um placar, use comparingInt para extrair a pontuação, reversed para inverter o critério e thenComparing para desempatar. Se inverter só depois do desempate, a ordem dos nomes empatados também muda.",
      },
    },
  },
  "java-datas": {
    heading: "Um instante, dois calendários",
    concept: "Uma aula transmitida ao vivo começa no mesmo instante para duas cidades, mas os relógios podem marcar horas ou até dias diferentes. UTC é a referência mundial de horários. O Z no fim de uma data indica essa referência. Um fuso determina como mostrar esse instante em um lugar.",
    application: "LocalDate registra apenas uma data, como um aniversário. LocalDateTime combina data e horário sem indicar fuso. Instant marca um ponto na linha do tempo e Duration mede o intervalo entre pontos.",
    hint: "Troque o argumento de ofMinutes. Primeiro some em UTC, depois aplique o fuso. Acrescente uma impressão de Duration.between(inicio, fim).toMinutes() para conferir o intervalo.",
    tools: {
      heading: "Como escolher um tipo de data",
      content: "java.time separa data civil, instante e intervalo. Instant.parse recebe texto em um formato de instante. Duration.ofMinutes recebe um número de minutos e devolve uma duração. plus devolve um novo valor. atZone liga o instante a uma região e format recebe uma regra de apresentação.",
      keyTakeaways: ["Um aniversário precisa de LocalDate. Um evento compartilhado entre países precisa de um instante e do fuso usado na exibição. Para saber quanto tempo realmente passou entre dois eventos de rede, calcule Duration.between com dois instantes."],
    },
    examples: {
      "java-datas-main": {
        steps: [
          "Instant.parse lê 1º de fevereiro às 01h30 UTC. plus cria outro instante 40 minutos adiante, às 02h10 UTC, mantendo o início original.",
          "Em São Paulo naquela data, subtraem-se três horas. O relógio volta ao dia anterior, às 23h10. dd indica dia, MM mês, HH hora de 0 a 23 e mm minutos.",
        ],
        usage: "Use ZoneId.of com um identificador de região para respeitar as regras históricas do local. Um deslocamento fixo pode errar em datas com horário de verão. Formate perto da tela para não perder o instante original.",
      },
      "java-datas-extra": {
        steps: [
          "Entre 23h50 e meia-noite passam 10 minutos. Até 00h15 passam outros 15. As duas datas permitem a between calcular os 25 minutos mesmo atravessando o mês.",
          "plus soma o intervalo ao início. equals compara esse novo valor com o fim. O resultado true confirma a conta no calendário local.",
        ],
        usage: "Duration.between recebe início e fim nessa ordem. toMinutes devolve minutos inteiros e descarta a fração. Em uma cobrança por segundo, consulte os segundos antes de arredondar. Um intervalo negativo é motivo para conferir a ordem dos argumentos.",
      },
    },
  },
  "java-arquivos": {
    heading: "Ler um arquivo sem deixar recursos abertos",
    concept: "Um arquivo guarda dados após o programa terminar. Path descreve onde ele fica. Files reúne operações como ler e escrever. Uma leitura pode manter um recurso do sistema aberto enquanto ainda há linhas a consumir.",
    application: "Com try seguido de parênteses, o Java fecha o recurso registrado ao sair do bloco, inclusive quando há erro. finally executa uma ação de limpeza ao sair da tentativa. Fechar a leitura e apagar um arquivo temporário são operações distintas.",
    hint: "Troque os textos de teste por \" 20 \", \"1000\" e \"15\". Antes de converter, remova espaços com strip e aceite só de um a três dígitos. Confira se o total fica em 35.",
    tools: {
      heading: "Qual operação de arquivo escolher?",
      content: "Em java.nio.file, Path identifica o caminho e Files oferece operações estáticas. readAllLines entrega uma lista pronta para percorrer várias vezes. lines entrega uma sequência sob demanda que deve ser fechada. write recebe o destino e os textos. APPEND indica que o conteúdo existente deve ser preservado.",
      keyTakeaways: ["Para ler três preferências de configuração use readAllLines. Para somar um histórico grande linha por linha sem guardar tudo, use lines dentro do try com recursos. A leitura ou a escrita pode falhar se a pasta estiver inacessível."],
    },
    examples: {
      "java-arquivos-main": {
        steps: [
          "createTempFile reserva um caminho temporário. write grava três linhas, incluindo uma vazia. lines abre uma sequência lida sob demanda.",
          "O filtro mantém 20 e 15. mapToInt usa parseInt em cada texto. sum percorre a sequência e resulta em 35.",
          "O try interno fecha a leitura. O finally externo apaga o arquivo de teste. Se a conversão falhar, esses dois cuidados ainda se aplicam.",
        ],
        usage: "Ao processar um envio temporário, deleteIfExists remove o arquivo se ele ainda existir e devolve se conseguiu removê-lo ou se já faltava. O programa ainda pode receber uma IOException se o sistema recusar a remoção.",
      },
      "java-arquivos-extra": {
        steps: [
          "A primeira escrita cria o conteúdo Java,30. Na segunda, APPEND coloca SQL,15 no fim. Sem essa opção, a escrita padrão substituiria o conteúdo anterior.",
          "readAllLines lê todas as linhas em uma lista. Os colchetes impressos representam a lista e não fazem parte do arquivo. Use essa leitura quando o conteúdo couber na memória.",
        ],
        usage: "Para manter um histórico em disco, escolha um caminho permanente com Path.of(\"historico.txt\") e preserve o arquivo depois da execução. Use CREATE junto com APPEND se ele puder ainda não existir. O finally que apaga o arquivo é específico do teste temporário.",
      },
    },
  },
  "java-projeto-cli": {
    heading: "De uma ficha de estudo ao relatório",
    concept: "No terminal, cada argumento separado por espaço representa uma ficha. Dentro dela a vírgula separa curso e duração. Uma ficha como Java,20 é válida. Java, não informa a duração. O nome pode se repetir porque uma pessoa pode fazer várias sessões do mesmo curso.",
    application: "Um relatório separa a validação da soma. TreeMap mantém as chaves ordenadas. merge insere a primeira duração ou combina a nova com a anterior. values fornece os totais sem os nomes. mapToLong extrai números que sum consegue adicionar.",
    hint: "Rode primeiro o comando da atividade com quatro argumentos. Depois crie sessoes.txt com uma ficha por linha na mesma pasta do programa. Compare as saídas das duas fontes antes de mudar a regra de cálculo.",
    tools: {
      heading: "Como combinar leitura, validação e resumo",
      content: "String.split recebe uma expressão que separa os campos. O segundo argumento negativo preserva campos vazios no fim. isEmpty pergunta se o comprimento é zero. isBlank também detecta espaços. Long.parseLong converte o texto para um inteiro de 64 bits. TreeMap.merge recebe a chave, o novo valor e a operação de combinação.",
      keyTakeaways: ["Essa separação por vírgula serve ao formato simples do diário. Em um arquivo CSV de uma planilha, nomes entre aspas podem conter vírgulas e quebras de linha. Nesse caso use uma biblioteca própria para CSV, como Apache Commons CSV, configurada para o formato de origem."],
    },
    examples: {
      "java-projeto-cli-main": {
        steps: [
          "Quando args está vazio, o programa usa quatro fichas de demonstração. split com -1 preserva até um último campo vazio. strip limpa as pontas de cada campo.",
          "O padrão exige um primeiro dígito de 1 a 9 e até dois seguintes. ler devolve Optional.empty para uma ficha inválida. continue passa à próxima depois de contar o erro.",
          "Depois do teste de presença, orElseThrow obtém a sessão. Long::sum une os 20 e 10 minutos de Java. SQL mantém 5 e a ficha erro foi rejeitada. TreeMap imprime Java antes de SQL.",
        ],
        usage: "Quando o curso aparece pela primeira vez, merge grava a duração fornecida. Depois chama Long::sum com o total existente e a nova duração. Como as fichas são opcionais, consulte isEmpty antes de orElseThrow para que uma linha ruim não pare o lote.",
      },
      "java-projeto-cli-extra": {
        steps: [
          "entrySet entrega pares de curso e minutos. Embora SQL tenha sido inserido primeiro, a ordem das chaves coloca Java antes.",
          "Para Java, 60 menos 35 deixa 25. Para SQL, 60 menos 75 daria -15. Math.max escolhe o maior entre isso e zero, então ninguém fica devendo minutos negativos.",
        ],
        usage: "Em um resumo semanal, entrySet expõe chave e valor juntos. getKey lê o nome e getValue lê o total. Math.max recebe aqui dois long porque 0L e 60L são literais desse tipo. O relatório continua correto mesmo quando a meta foi ultrapassada.",
      },
    },
  },
  "java-pacotes": {
    heading: "Onde o Java procura uma classe?",
    concept: "O pacote é parte do nome da classe. Em curso.Main, curso é o pacote e Main é a classe. O classpath é a lista de locais em que o Java começa a procurar as classes. Se a raiz for out, ele procura curso/Main.class dentro dela.",
    application: "JAR é um arquivo que reúne classes e outros recursos. O manifesto é um documento interno que pode informar qual classe iniciar. Um módulo organiza pacotes e explicita quais outros módulos precisa acessar.",
    hint: "Use o primeiro código em src/curso/Main.java com package curso; como primeira linha. A partir da pasta que contém src, rode javac -d out src/curso/Main.java. Só depois empacote a pasta compilada.",
    tools: {
      heading: "Como distinguir nomes, pastas e dependências",
      content: "package declara o nome do espaço que reúne classes. import permite escrever o nome curto de um tipo de outro pacote. O compilador usa -d para indicar o diretório de saída. O comando java usa -cp para localizar a raiz das classes. O ponto separa partes do nome Java e a barra separa pastas.",
      keyTakeaways: ["Ao organizar um projeto, mantenha br.estudo.diario em br/estudo/diario. Um erro de classe não encontrada pode significar que você apontou para a pasta interna em vez da raiz. Confira onde o compilador gravou o arquivo antes de mudar os imports."],
    },
    examples: {
      "java-pacotes-main": {
        steps: [
          "String.class representa a descrição do tipo String. getModule consulta o módulo ao qual esse tipo pertence. getName lê o nome desse módulo.",
          "A saída java.base identifica o módulo fundamental do JDK. Mudar o pacote de Main não move String para outro módulo.",
        ],
        usage: "A expressão String.class fornece o objeto que descreve o tipo. getModule devolve o módulo ao qual ele pertence. Em manutenção, essa consulta ajuda a descobrir qual módulo declarar em requires. Um módulo sem nome pode devolver null em getName.",
      },
      "java-pacotes-extra": {
        steps: [
          "O nome curto Date aparece em dois pacotes. Escrever java.util.Date e java.sql.Date identifica sem ambiguidade qual tipo está sendo consultado.",
          "getName na classe mostra seu nome completo. Chamado no módulo de java.sql.Date, getName retorna java.sql. A classe e o módulo são entidades diferentes.",
        ],
        usage: "Quando duas classes têm o nome Date, importe a mais usada e escreva o nome completo da outra. Use getName na classe durante o diagnóstico para confirmar qual pacote foi resolvido. Para modelar datas novas, veja também LocalDate.",
      },
    },
  },
  "java-testes": {
    heading: "Como provar que uma regra funciona no limite",
    concept: "Considere a meta de estudar pelo menos 30 minutos. Anote as entradas 29, 30 e 31 e, antes de rodar, marque o que espera de cada uma. Uma asserção compara essa expectativa com o resultado do programa. Um teste automatizado refaz a comparação sempre que o código muda.",
    application: "JUnit é a biblioteca que localiza métodos marcados com @Test. assertTrue exige verdadeiro e assertFalse exige falso. Maven organiza as etapas de compilação e teste. Se montar a pasta manualmente, use o pom.xml e a classe inicial abaixo, instale Maven 3.9 e use mvn no lugar de ./mvnw.",
    hint: "Copie o método static boolean atingida para dentro da classe Meta. Mantenha o teste de 30 e adicione a verificação para 29 no mesmo método limite. Force a regra a devolver true para observar a falha antes de corrigi-la.",
    tools: {
      heading: "Como distinguir um teste simples de um teste do projeto",
      content: "No JDK, throw new AssertionError interrompe o programa quando uma expectativa falha. No JUnit Jupiter, @Test marca o método para execução pela ferramenta de testes. Assertions.assertEquals(esperado, obtido) compara dois valores. assertTrue e assertFalse conferem condições. Maven executa os testes do projeto na fase test.",
      keyTakeaways: ["Para testar uma função que calcula uma meta, chame a função diretamente. Para verificar se o servidor entende JSON e salva os dados, carregue também os componentes do Spring. Um teste pequeno facilita localizar o erro antes de testar a integração."],
    },
    examples: {
      "java-testes-main": {
        steps: [
          "atingida compara o valor com 30. O teste une os sinais de erro com o operador ou. Aceitar 29 é erro. O sinal ! transforma a recusa de 30 ou 31 em outro sinal de erro.",
          "Se qualquer sinal aparecer, throw interrompe a execução com AssertionError. A mensagem de sucesso só aparece depois que as três condições de erro foram descartadas.",
        ],
        usage: "Ao alterar uma regra de desconto a partir de 30 reais, rode os três casos vizinhos. Uma regra escrita com > passa nos exemplos de 29 e 31, mas falha em 30. Esse caso protege contra uma mudança de um único símbolo.",
      },
      "java-testes-extra": {
        steps: [
          "Os vetores entrada e esperado formam pares pelo índice. Na posição 0 estão 0 e false. Na posição 1 estão 1 e true.",
          "Para cada número, o programa compara o resultado com a expectativa daquela posição. Uma diferença interrompe a execução e indica qual valor falhou. As quatro linhas OK confirmam as duas fronteiras.",
        ],
        usage: "Use uma tabela de casos quando todos seguem a mesma comparação. Os vetores precisam ter o mesmo tamanho e ordem. Em JUnit, um teste parametrizado pode receber uma linha de cada vez, evitando que os índices dos dois vetores se desencontrem.",
      },
      "java-diario-pom": {
        steps: [
          "O arquivo XML configura o Maven. Cada elemento entre marcas de abertura e fechamento descreve uma parte do projeto. groupId identifica o grupo, artifactId nomeia o projeto e version identifica a versão.",
          "parent fornece versões compatíveis das bibliotecas. java.version escolhe o Java 21. As dependências web, validation e data-jpa cuidam de HTTP, validação e persistência.",
          "H2 é o banco usado durante a execução. O escopo test reserva bibliotecas para os testes. O plugin do Spring Boot prepara a aplicação executável durante a construção do pacote.",
        ],
        usage: "No pom.xml, uma dependency disponibiliza classes ao código. Um plugin executa tarefas durante a construção. Se o editor não localizar @Test, confira o starter de testes e se o arquivo está em src/test/java. Uma dependência de escopo test não atende o código de produção.",
      },
      "java-diario-main": {
        steps: [
          "A primeira linha situa a classe em br.estudo.diario. Os imports trazem o iniciador e a anotação. @SpringBootApplication indica a configuração inicial e a busca de componentes nesse pacote e abaixo dele.",
          "O Java chama main. SpringApplication.run recebe a classe de configuração e os argumentos. Com o suporte web instalado, o Spring inicia o servidor. As rotas só surgem quando os controladores forem adicionados.",
        ],
        usage: "Use SpringApplication.run para iniciar uma aplicação gerenciada pelo Spring Boot. O primeiro argumento identifica a configuração e args encaminha argumentos da linha de comando. O método devolve o contexto que reúne os objetos gerenciados. Um teste de uma conta aritmética dispensa iniciar esse contexto.",
      },
    },
  },
  "java-http": {
    heading: "O que viaja em uma requisição HTTP?",
    concept: "Ao carregar o diário, o aplicativo é o cliente e o programa que responde é o servidor. O endereço informa a máquina, a porta identifica o serviço e o caminho /sessoes seleciona o recurso. O verbo GET pede uma leitura e POST envia uma solicitação de criação neste diário.",
    application: "Cabeçalhos descrevem a mensagem. Accept informa qual formato o cliente gostaria de receber. Content-Type declara o formato do corpo enviado. JSON representa dados com chaves e valores. A resposta traz um código de estado, como 200 para leitura bem-sucedida, 201 para criação e 400 para entrada inválida.",
    hint: "No primeiro código, mantenha o endereço e o prazo. Substitua a escolha do verbo por um POST com o corpo do segundo exemplo. Compare o texto impresso com o conteúdo da requisição construída.",
    tools: {
      heading: "O que pertence ao cliente HTTP do JDK",
      content: "java.net.URI representa um endereço. java.net.http.HttpRequest descreve um pedido. O builder é um objeto de preparação cujos métodos devolvem o próprio construtor de pedido para continuar a sequência. build entrega a descrição final. HttpClient é o componente responsável por transmiti-la.",
      keyTakeaways: ["Ao testar o formato de um pedido, inspecione método, caminho e cabeçalhos localmente. Com a API em execução, HttpClient.newHttpClient().send(req, HttpResponse.BodyHandlers.ofString()) envia e espera a resposta. Com import java.net.http.* e throws Exception em main, guarde o retorno em var resposta e leia resposta.statusCode() e resposta.body()."],
    },
    examples: {
      "java-http-main": {
        steps: [
          "URI.create interpreta o endereço. newBuilder inicia uma configuração passo a passo. timeout define o prazo da requisição e header pede uma resposta JSON.",
          "GET escolhe a operação e build termina a construção. method e getPath consultam o próprio pedido. O programa imprime GET /sessoes sem precisar de servidor ativo, pois não chamou send.",
        ],
        usage: "Na tela de histórico, GET pede uma leitura. Duration.ofSeconds(3) define a espera máxima configurada para o pedido. Se o servidor demorar demais, trate a falha de tempo separadamente de um status 404, que indica que houve resposta.",
      },
      "java-http-extra": {
        steps: [
          "As barras antes das aspas permitem escrever aspas dentro da string Java. O texto que será enviado contém a chave minutos e o número 30.",
          "BodyPublishers.ofString fornece o texto ao POST. Content-Type informa que é JSON. As três impressões mostram o verbo e caminho, o cabeçalho e o corpo. Uma resposta 201 só poderia vir do servidor após um envio real.",
        ],
        usage: "Ao salvar dados, BodyPublishers.ofString fornece o corpo textual. headers().firstValue devolve Optional porque um cabeçalho pode faltar. Se o cabeçalho for opcional, escolha uma alternativa com orElse. orElseThrow sinaliza uma quebra de expectativa.",
      },
    },
  },
  "java-jdbc": {
    heading: "Como ler uma tabela e confirmar uma gravação",
    concept: "Em uma tabela, cada linha representa um registro e cada coluna um campo. SQL é a linguagem usada para pedir operações ao banco. JDBC é a API Java para enviar esses pedidos e ler os resultados. Os dois primeiros exemplos simulam linhas em memória. O último usa um banco H2 pelo Maven da aula de testes.",
    application: "Um cursor indica a posição atual da leitura. Ele começa antes da primeira linha. Uma transação reúne operações que devem ser confirmadas juntas com commit ou desfeitas com rollback. O modo automático confirma cada instrução ao terminar.",
    hint: "Use BancoTest no projeto Maven. Observe o teste passar com commit. Substitua apenas esse commit por rollback, rode o teste e leia o valor obtido antes de ajustar a expectativa para zero.",
    tools: {
      heading: "Quando usar JDBC e onde entra o H2",
      content: "JDBC é o conjunto de interfaces do Java para acessar bancos relacionais. DriverManager.getConnection recebe a URL do banco e entrega uma Connection. Quem entende o endereço jdbc:h2 é o driver H2 incluído pelo Maven. CREATE TABLE cria a estrutura, INSERT adiciona uma linha e SELECT consulta linhas ou cálculos.",
      keyTakeaways: ["Escolha um conjunto em memória para aprender a mover o cursor. Use um banco de teste quando precisar verificar SQL, restrições e transações. Para uma consulta com dados do usuário, prepare o comando com marcadores e passe os dados pelos métodos set, mantendo texto SQL e valores separados."],
    },
    examples: {
      "java-jdbc-main": {
        steps: [
          "Os metadados descrevem a tabela simulada. Ela terá uma coluna inteira chamada minutos. As colunas JDBC começam em 1. O CachedRowSet permite experimentar sem conectar um servidor.",
          "moveToInsertRow prepara uma nova linha. updateInt coloca 25 na primeira coluna e insertRow confirma a inclusão nesse conjunto. moveToCurrentRow sai do modo de inserção.",
          "beforeFirst reposiciona a leitura. next avança e retorna true para a linha disponível. getInt lê 25. O segundo next devolve false e encerra o laço.",
        ],
        usage: "RowSetProvider.newFactory cria uma fábrica de conjuntos de linhas. createCachedRowSet prepara o conjunto sem conexão ativa. setColumnCount informa quantas colunas existem. setColumnName e setColumnType definem como serão lidas. Use essa montagem, por exemplo, para testar um relatório sem abrir o banco.",
      },
      "java-jdbc-extra": {
        steps: [
          "updateNull registra que o valor é desconhecido. Depois de next, getInt retorna zero para um NULL porque o int de Java não representa ausência.",
          "wasNull consulta a última leitura. O resultado true permite mostrar Sem registro. Se trocar updateNull por updateInt(1, 0), a leitura numérica ainda dá zero, mas wasNull passa a false.",
        ],
        usage: "Para um relatório em que zero significa presença sem duração e NULL significa duração desconhecida, faça a verificação wasNull logo após getInt. A próxima leitura muda o campo ao qual wasNull se refere. updateNull recebe o índice da coluna que ficará sem valor.",
      },
      "java-jdbc-h2": {
        steps: [
          "DriverManager abre o banco em memória. CREATE TABLE prepara uma coluna inteira obrigatória. Só depois o programa desliga a confirmação automática.",
          "O ponto de interrogação reserva o lugar do dado no INSERT. setInt preenche o primeiro parâmetro com 25. executeUpdate executa a escrita. commit confirma e o catch desfaz se houver uma falha SQL.",
          "SELECT COUNT(*) produz uma linha com a quantidade de registros, inclusive quando a quantidade é zero. next entra nessa linha e assertEquals compara a primeira coluna com o valor previsto.",
        ],
        usage: "Use executeQuery quando espera linhas e executeUpdate quando quer a contagem de registros afetados. Em INSERT INTO aula VALUES (?), setInt(1, 25) associa o primeiro marcador ao inteiro 25. Use setAutoCommit(false) quando várias alterações precisarem ter um único resultado final.",
      },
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
    tools: {
      heading: "Como reconhecer o código chamado pelo Spring MVC",
      content: "O sinal @ introduz uma anotação. Ela acrescenta informação a uma declaração. Spring MVC lê @RestController, combina @RequestMapping e @GetMapping e decide qual método executar. CourseCatalogService e CourseResponse são tipos definidos pela aplicação. ResponseEntity vem do Spring e reúne status, cabeçalhos e corpo.",
      keyTakeaways: ["Se a tela espera o mesmo status em todo sucesso, um método pode devolver diretamente os dados. Use ResponseEntity quando o retorno depende do resultado, como entregar 200 para um curso disponível e 404 quando o curso não foi encontrado."],
    },
    examples: {
      "spring-constructor-di-code": {
        steps: [
          "@RestController indica que o valor retornado será escrito na resposta. @RequestMapping define o começo do endereço. O construtor recebe o serviço e o guarda no campo final para uso nas requisições.",
          "@GetMapping acrescenta o trecho variável da rota. @PathVariable associa o texto java ao parâmetro slug. O controlador pede ao serviço uma busca pelo nome recebido.",
          "Se o Optional contiver o curso, map aplica ResponseEntity.ok e gera status 200 com os dados. Se estiver vazio, orElseGet cria uma resposta 404 sem corpo. O aplicativo pode então mostrar Curso não encontrado.",
        ],
        usage: "A busca devolve Optional<CourseResponse>. ResponseEntity::ok é uma referência a uma operação estática que aceita o curso. notFound() prepara o status e build() finaliza a resposta vazia. Esse uso de build monta a resposta de saída do servidor. Na aula anterior, HttpRequest.build montava o pedido de entrada.",
      },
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
    tools: {
      heading: "Como ler o nome de uma consulta",
      content: "Spring Data JPA oferece JpaRepository<Entidade, TipoDaChave>. A implementação é criada pelo framework quando a aplicação inicia. Use um método herdado, como findById, para uma consulta por chave. @Query aceita uma consulta declarada por você. @Param associa o argumento Java ao nome escrito depois dos dois-pontos em JPQL.",
      keyTakeaways: ["Quando só precisa de título, progresso e data, projete esses dados em um objeto de leitura. Quando a tarefa é editar uma matrícula e salvar a mudança dentro da transação, carregue a entidade correspondente. O cartão do painel não acompanha alterações no banco."],
    },
    examples: {
      "spring-jpa-join-fetch": {
        steps: [
          "JpaRepository indica o tipo da entidade e o tipo Long da chave. @Query fornece a consulta. As três aspas delimitam uma string de várias linhas em Java.",
          "FROM dá à matrícula o apelido e. JOIN segue e.track e chama a trilha de t. WHERE exige que o dono da matrícula coincida com o valor vinculado por @Param.",
          "SELECT new chama o construtor de TrackProgressView com os cinco campos indicados, na ordem. DESC coloca as atualizações recentes primeiro. O método retorna uma lista de cartões, que pode estar vazia.",
        ],
        usage: "A consulta usa os nomes dos atributos Java do modelo. O construtor indicado após SELECT new precisa aceitar os tipos e a ordem dos cinco campos escolhidos. Se a tela começar a mostrar outra coluna, atualize a consulta e o construtor juntos e teste um dono sem matrículas, que deve receber uma lista vazia.",
      },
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
    tools: {
      heading: "Como separar validação, tratamento e apresentação",
      content: "Jakarta Validation declara as restrições nos campos. Spring MVC ativa a verificação com @Valid e encaminha a falha ao método correspondente de @ExceptionHandler. ProblemDetail.forStatusAndDetail recebe um status e um texto. setTitle define o título. setProperty acrescenta informação que a tela pode usar.",
      keyTakeaways: ["Ao rejeitar um cadastro com três erros, entregar todos os campos permite corrigir o formulário de uma vez. Um corpo que nem sequer pode ser lido como JSON falha antes da validação dos campos e precisa de um tratamento próprio."],
    },
    examples: {
      "spring-problem-detail-code": {
        steps: [
          "@RestControllerAdvice permite compartilhar o tratamento entre controladores. @ExceptionHandler escolhe este método quando a validação do argumento gera MethodArgumentNotValidException.",
          "forStatusAndDetail cria um problema com status 400 e uma descrição geral. getFieldErrors recupera a lista de falhas e stream inicia o processamento.",
          "toMap usa o nome do campo como chave. A expressão condicional usa a mensagem disponível ou o texto inválido. Se a chave se repetir, a função de combinação mantém a primeira mensagem.",
          "setProperty inclui o mapa em fields. O Spring converte o objeto em uma resposta que o aplicativo pode ler para posicionar avisos junto aos campos.",
        ],
        usage: "getBindingResult reúne o resultado da ligação entre os dados e o objeto. getFieldErrors lista os problemas de cada campo. Collectors.toMap recebe funções para obter chave e valor e uma terceira para resolver chaves repetidas. Se a tela precisar de todos os avisos de nome, agrupe por campo em listas em vez de guardar só o primeiro.",
      },
    },
  },
  "java-reflexao": {
    heading: "Como uma ferramenta encontra uma rota",
    concept: "Uma anotação é uma informação anexada a uma parte do código. Pense na etiqueta /sessoes sobre o método listar. A etiqueta sozinha não executa o método. Um programa precisa procurar essa marca e decidir como usá-la.",
    application: "Reflexão permite examinar os tipos e métodos durante a execução. Target limita onde colocar a marca. Retention controla até quando ela fica disponível. CLASS mantém a informação no arquivo compilado e RUNTIME também a expõe à reflexão durante a execução.",
    hint: "Altere somente RetentionPolicy.RUNTIME e mantenha o método anotado. Se não houver saída, observe a condição do if e pergunte qual valor getAnnotation devolveu.",
    tools: {
      heading: "Como distinguir declarar uma anotação de usá-la",
      content: "@interface declara um novo tipo de anotação. @Rota marca um elemento com esse tipo. As anotações @Target e @Retention vêm de java.lang.annotation. Main.class representa a descrição da classe e getDeclaredMethods devolve um vetor de métodos declarados nela. getAnnotation recebe o tipo procurado.",
      keyTakeaways: ["Use reflexão em uma ferramenta que precisa descobrir métodos sem conhecer todos os nomes antecipadamente. Se o seu programa já conhece o método listar e deseja apenas executá-lo, uma chamada direta é mais simples e verificada durante a compilação."],
    },
    examples: {
      "java-reflexao-main": {
        steps: [
          "@interface declara a marca Rota. O elemento value guarda uma string. @Target permite aplicar a marca a um método e @Retention define a visibilidade durante a execução.",
          "@Rota(\"/sessoes\") marca listar. getDeclaredMethods percorre os métodos declarados em Main, inclusive o próprio main. Para o que não tem a marca, getAnnotation retorna null.",
          "A verificação evita consultar um valor ausente. Só a marca de listar produz a linha /sessoes. O programa inspeciona a declaração sem precisar chamar listar.",
        ],
        usage: "Para montar um inventário de rotas, leia o valor da anotação somente depois de conferir se existe. getDeclaredMethods inclui métodos não públicos da classe e não garante a ordem de apresentação. Ordene por nome se o relatório precisar ser estável.",
      },
      "java-reflexao-extra": {
        steps: [
          "O record Saida declara id do tipo long e minutos do tipo int. getRecordComponents entrega os componentes na ordem em que foram escritos.",
          "getName lê o nome de cada componente. getType consulta seu tipo e getSimpleName dá o nome curto. A saída descreve a estrutura sem criar uma sessão.",
        ],
        usage: "Um gerador de cabeçalho de planilha pode consultar getRecordComponents para obter os campos na ordem declarada. getType retorna um objeto Class e getSimpleName extrai o nome curto do tipo. Verifique antes se o tipo é record, pois em outros tipos o resultado da consulta pode ser null.",
      },
    },
  },
  "java-concorrencia": {
    heading: "Por que dois incrementos podem virar um só?",
    concept: "Imagine dois atendentes lendo um contador com valor 5. Cada um calcula 6 e grava 6. Duas ações aconteceram, mas só uma ficou registrada. Essa dependência da ordem das operações é uma condição de corrida.",
    application: "Uma thread é um caminho de execução. Uma operação atômica se comporta como uma etapa indivisível para os outros participantes. join espera a thread terminar e permite observar o resultado. Esperar no fim não corrige uma atualização que já se perdeu.",
    hint: "Crie c com o mesmo trabalho de a e b. Inicie as três antes de chamar join em cada uma. Compare com a versão em que todas alteram o mesmo elemento de um vetor.",
    tools: {
      heading: "Como iniciar trabalho e observar o resultado",
      content: "Thread e Runnable pertencem a java.lang. Runnable descreve uma ação sem retorno. start solicita uma execução independente. Chamar run diretamente executaria no caminho atual. join espera o término e pode ser interrompido. AtomicInteger pertence a java.util.concurrent.atomic e oferece atualizações indivisíveis para um inteiro.",
      keyTakeaways: ["Um total de visualizações pode usar um contador atômico. Para alterar o saldo e o histórico da mesma conta como uma unidade, proteger só o contador deixa uma parte da regra exposta. Coordene a operação inteira, por exemplo com uma transação do banco."],
    },
    examples: {
      "java-concorrencia-main": {
        steps: [
          "AtomicInteger inicia em zero. Runnable guarda uma tarefa sem resultado de retorno. Cada execução do for faz mil incrementos com incrementAndGet, que lê e atualiza de modo atômico.",
          "start inicia duas execuções da tarefa sobre o mesmo contador. Os dois join fazem main esperar. get lê 2000 ao final, qualquer que tenha sido a ordem dos incrementos.",
        ],
        usage: "incrementAndGet devolve o número depois de incrementá-lo. getAndIncrement devolve o valor anterior e depois o incrementa. Se a primeira senha de uma fila deve ser 1 e o contador começa em 0, escolha o primeiro.",
      },
      "java-concorrencia-extra": {
        steps: [
          "O vetor tem duas posições. Uma thread virtual escreve 20 na posição 0. A outra escreve 15 na posição 1. As escritas têm destinos separados.",
          "Após os dois join, Arrays.toString mostra os valores na ordem dos índices, independentemente de qual trabalho terminou primeiro. A soma feita pela thread principal dá 35.",
        ],
        usage: "Use startVirtualThread para tarefas que passam tempo esperando operações de entrada e saída. As atribuições rápidas do exemplo deixam a ordem de leitura visível. Para somar apenas dois números, a conta direta evita o custo de criar tarefas.",
      },
    },
  },
  "java-executores": {
    heading: "Distribuir trabalho sem sobrecarregar o banco",
    concept: "Um executor recebe tarefas e organiza sua execução. Callable representa uma tarefa que pode devolver um resultado. submit entrega um Future, um objeto pelo qual consultamos o resultado mais tarde. get espera a conclusão ou informa uma falha.",
    application: "Um semáforo limita quantas tarefas entram ao mesmo tempo em um trecho. Com duas permissões e três tarefas, no máximo duas podem ocupar a região protegida. O número de vagas altera a concorrência possível, enquanto a quantidade de trabalho permanece a mesma.",
    hint: "Troque somente o número de vagas e execute. Depois provoque a exceção no corpo do try. Para observar a causa, envolva a linha dos get com try e use catch (ExecutionException e) { System.out.println(e.getCause()); }.",
    tools: {
      heading: "Como escolher entre espera e composição",
      content: "Em java.util.concurrent, Callable<Integer> descreve uma tarefa que entrega um Integer e pode falhar. submit devolve Future<Integer>. get entrega o resultado ou relata a falha. CompletableFuture permite descrever a próxima operação com thenCombine sem que a thread atual tenha de esperar entre os dois envios.",
      keyTakeaways: ["Para procurar saldo e risco independentes, dispare ambos antes de pedir os resultados. Se a segunda consulta depende do identificador da primeira, passe o resultado adiante em sequência. Um semáforo deve ser compartilhado por todos os pedidos que disputam o mesmo recurso."],
    },
    examples: {
      "java-executores-main": {
        steps: [
          "acquire espera uma vaga e a ocupa. No try a consulta simulada devolve 10. O bloco finally libera a vaga mesmo se o trabalho terminar com exceção.",
          "O executor cria uma thread virtual por tarefa. Três submit usam a mesma regra. Cada get fornece 10 e a impressão resulta em 30. Ao sair do try o executor é fechado.",
        ],
        usage: "Semaphore.acquire espera permissão e release a devolve. Coloque o try depois da aquisição bem-sucedida para evitar devolver uma permissão que não chegou a obter. Com um serviço que recusa filas longas, considere tryAcquire com prazo e trate o caso de retorno false.",
      },
      "java-executores-extra": {
        steps: [
          "supplyAsync agenda o cálculo dos minutos de Java e SQL no executor informado. Cada chamada entrega uma promessa de resultado, aqui um CompletableFuture.",
          "thenCombine espera os dois valores e aplica Integer::sum a 30 e 15. get espera por até dois segundos pela soma. Se ela estiver disponível, imprime 45. O limite de espera não cancela automaticamente os trabalhos.",
        ],
        usage: "supplyAsync recebe uma função sem argumentos e aqui também um executor. thenCombine recebe o outro futuro e a função de dois argumentos. Para um painel com prazo curto use get com tempo e unidade, tratando o esgotamento do prazo e a falha da operação separadamente.",
      },
    },
  },
  "java-jvm": {
    heading: "Quando um objeto pode sair da memória?",
    concept: "Um cache guarda dados para reutilizar depois. Se um programa retiver toda imagem que já abriu, pode ficar sem espaço. O coletor de lixo, ou GC, pode recuperar a memória de um objeto quando já não existe caminho a partir das referências vivas até ele.",
    application: "Heap é a área usada para objetos. A opção -Xmx limita essa área. O processo precisa ainda de espaço para a própria máquina virtual, métodos em execução e outras estruturas. Um byte contém oito bits e um MiB corresponde a 1024 vezes 1024 bytes.",
    hint: "Conte quantas vezes new byte é executado e multiplique pelo comprimento de cada vetor. Na segunda versão desenhe duas setas apontando para o mesmo vetor antes do primeiro clear.",
    tools: {
      heading: "Como separar memória, referências e diagnóstico",
      content: "new byte[n] reserva um vetor de n bytes inicializados em zero. ArrayList<byte[]> reúne referências para esses vetores. size() conta os itens e clear() remove os itens da lista. A JVM pode manter a capacidade da lista para reutilização. Xmx é uma opção do programa java, não uma instrução a ser escrita dentro do arquivo.",
      keyTakeaways: ["Se uma importação ocupa cada vez mais memória, verifique primeiro se o programa guarda lotes antigos em alguma coleção. Para investigar em execução, o Java Flight Recorder do JDK registra eventos de uso de memória e coleta de lixo que podem ser examinados no JDK Mission Control."],
    },
    examples: {
      "java-jvm-main": {
        steps: [
          "ArrayList<byte[]> guarda referências para vetores de bytes. O laço passa por i de 0 a 15. Cada volta adiciona outro vetor com 65536 bytes de conteúdo.",
          "size conta entradas, portanto a primeira saída é 16. clear remove as referências da lista. O segundo size retorna zero, mesmo que o coletor ainda não tenha recuperado o espaço.",
        ],
        usage: "Para limitar um cache de imagens, acompanhe o tamanho de cada imagem além da quantidade de itens. Dez miniaturas e dez fotos grandes dão o mesmo size(). A estimativa do conteúdo em bytes ajuda a escolher um limite.",
      },
      "java-jvm-extra": {
        steps: [
          "Um vetor de 1024 bytes entra em cache. O construtor de copia cria outra lista com a mesma referência para o vetor. É uma cópia superficial.",
          "Depois de cache.clear(), a primeira lista está vazia. copia.get(0) ainda alcança o vetor e length continua 1024. O segundo clear esvazia também a cópia.",
        ],
        usage: "O construtor new ArrayList<>(cache) cria outra lista, mas compartilha as referências contidas nela. Uma alteração no byte de uma imagem ficaria visível nas duas. Se uma edição precisar ser independente, copie também o vetor com clone().",
      },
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
    tools: {
      heading: "Quais componentes participam da autenticação?",
      content: "A API Servlet entrega pedido e resposta ao filtro. Spring fornece OncePerRequestFilter, que chama doFilterInternal. Spring Security oferece o contexto de autenticação e os tipos de permissão. JwtService e o repositório de contas são componentes do projeto. Cabe ao serviço validar a credencial antes de expor seus dados.",
      keyTakeaways: ["Quando a mesma verificação vale para várias rotas, concentre a leitura da credencial em um filtro e configure as permissões por operação. Mantenha a verificação de propriedade na consulta de dados. Ser um usuário autorizado não permite consultar qualquer diário."],
    },
    examples: {
      "spring-jwt-filter-code": {
        steps: [
          "O filtro lê Authorization antes do controlador. Bearer e um espaço ocupam sete caracteres. substring(7) remove o prefixo. O serviço parseToken deve conferir assinatura e validade antes de confiar nos campos.",
          "findById consulta a conta. A versão no token precisa coincidir com a atual. Aumentar a versão da conta invalida credenciais anteriores mesmo antes da data de expiração.",
          "O filtro escolhe ROLE_USER para full e um papel restrito para os demais escopos aceitos pelo serviço. SecurityContextHolder registra essa identidade para a requisição. Rotas privadas precisam exigir o papel correto.",
          "Se a leitura lançar JwtException, o contexto é limpo. chain.doFilter continua pelos demais filtros. A decisão de permitir a rota ainda cabe às regras de autorização.",
        ],
        usage: "getHeader pode retornar null. startsWith verifica o prefixo, substring(7) seleciona o trecho depois dele e trim remove espaços das extremidades. Esses métodos apenas extraem texto. A validade depende do serviço de verificação. setAuthentication registra o resultado para os passos seguintes e doFilter entrega o pedido ao próximo componente.",
      },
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
    tools: {
      heading: "Como combinar duas operações sob prazo",
      content: "CompletableFuture.supplyAsync inicia uma tarefa por meio de um executor. A expressão () -> consulta(id) é uma função sem parâmetros que usa o id disponível no método externo. orTimeout faz o futuro falhar se continuar incompleto ao fim do intervalo. thenCombine aplica uma função aos dois resultados de sucesso.",
      keyTakeaways: ["Para montar um extrato que exige saldo e risco atualizados, falhe explicitamente se faltar um dado. Para um painel em que o risco é opcional, a regra de produto pode permitir exibir “indisponível”. Usar zero como substituto esconderia a diferença entre ausência e risco medido."],
    },
    examples: {
      "java-virtual-threads-code": {
        steps: [
          "O serviço mantém um executor e recebe userId a cada chamada. Cada supplyAsync agenda uma função que captura esse identificador. Os métodos no fim do arquivo representam fontes externas sem acessar uma rede real.",
          "orTimeout limita a conclusão normal de cada futuro a 1500 milissegundos. thenCombine usa bal e risk apenas quando as duas operações têm sucesso. Para o usuário A7, o retrato guarda A7, 14250.75 e 12.",
          "get limita a espera pela composição a dois segundos. Uma falha individual pode encerrar a espera antes disso. Em serviços reais configure também prazos na rede e limite chamadas concorrentes. close encerra o executor no fim da vida do serviço.",
        ],
        usage: "O tipo FinancialSnapshot é um record do projeto. O executor pertence ao serviço. AutoCloseable permite liberar o executor com close quando o serviço terminar. Para um servidor que atende muitos pedidos, defina também limites nas conexões externas e encerre a execução real quando o cliente de rede permitir.",
      },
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
    tools: {
      heading: "Como ler a receita de uma imagem",
      content: "Docker interpreta o Dockerfile de cima para baixo. FROM escolhe a base, WORKDIR define a pasta e COPY coloca arquivos nela. RUN executa uma etapa durante a construção. ENV define variáveis disponíveis na imagem. ENTRYPOINT indica o comando executado ao iniciar o contêiner. O arquivo usa o wrapper mvnw do Maven.",
      keyTakeaways: ["Para conferir uma alteração em uma regra Java, rode os testes diretamente com Maven. Construa a imagem quando precisar validar o empacotamento ou reproduzir as restrições do servidor. Se só existe pom.xml e falta mvnw, obtenha o wrapper do projeto antes de usar esse Dockerfile."],
    },
    examples: {
      "java-render-dockerfile-code": {
        steps: [
          "FROM escolhe uma imagem inicial. AS builder nomeia a etapa de construção. WORKDIR escolhe o diretório. COPY leva arquivos do projeto a ele. chmod permite executar o wrapper e dependency:go-offline antecipa dependências.",
          "clean package monta o JAR. A opção -DskipTests pressupõe testes já executados. O segundo FROM começa uma nova imagem. COPY --from=builder traz apenas o arquivo gerado. USER seleciona a conta sem privilégios administrativos.",
          "JAVA_TOOL_OPTIONS entrega parâmetros à JVM. SerialGC usa uma thread de coleta. TieredStopAtLevel=1 limita as otimizações do compilador. Xss controla a pilha e MaxMetaspaceSize limita metadados. ENTRYPOINT executa o arquivo com java -jar.",
        ],
        usage: "Na pasta com Dockerfile e o wrapper, com Docker instalado, execute docker build -t diario-local . para criar a imagem. O ponto indica a pasta de origem. Use docker run --rm --memory=512m diario-local para observar o início sob o limite. O comando não publica uma porta nem preserva um banco em arquivo após a remoção.",
      },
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
    tools: {
      heading: "Como localizar a responsabilidade de cada anotação",
      content: "As anotações de jakarta.validation conferem os valores. As de jakarta.persistence descrevem como guardar a entidade. As de org.springframework.web ligam métodos e rotas. Spring Data JPA cria o repositório. JUnit executa o teste e MockMvc permite chamar o controlador sem abrir uma conexão real.",
      keyTakeaways: ["Para descobrir por que um pedido não foi salvo, comece pelo status. Um 400 pode ocorrer antes de criar ser chamado. Se houve 201, pesquise o id retornado e compare a resposta com a linha armazenada. Isso separa validação, escrita e leitura."],
    },
    examples: {
      "java-diario-test": {
        steps: [
          "@SpringBootTest inicia o contexto da aplicação. @AutoConfigureMockMvc prepara o cliente de teste e @Autowired o entrega ao campo mvc. @Transactional permite desfazer as gravações ao final do teste.",
          "perform simula o primeiro POST. contentType informa JSON e content fornece o texto enviado. andExpect exige 201 e verifica se id é numérico. O segundo POST envia zero e deve receber 400.",
          "O GET final deve retornar 200, uma lista de tamanho 1 e o valor 30 no primeiro registro. Essas três verificações detectam uma gravação indevida mesmo que o servidor tenha respondido com erro.",
        ],
        usage: "O import static permite escrever post e status sem repetir o nome da classe. perform recebe uma descrição de requisição e devolve um objeto para encadear andExpect. Em um teste de criação, verifique o valor salvo além do status para detectar respostas que prometem uma gravação inexistente.",
      },
      "java-diario-api": {
        steps: [
          "Entrada aceita de 1 a 999. Saida inclui também o id. A entidade Sessao representa a linha armazenada. @GeneratedValue pede a geração da chave. O construtor sem argumentos permite ao provedor JPA reconstruir objetos.",
          "Sessoes declara o acesso ao banco. O serviço recebe esse repositório no construtor. criar converte minutos em entidade, salva e produz a resposta. listar busca em ordem crescente e transforma cada entidade com Sessao::saida.",
          "O controlador liga /sessoes aos métodos de criação e leitura. @RequestBody lê o corpo e @Valid ativa a validação. Um pedido válido chega ao serviço. Com zero, o Spring rejeita a entrada antes da gravação.",
        ],
        usage: "O método save devolve a entidade salva, que pode conter o id gerado. Use esse retorno para produzir Saida. findAllByOrderByIdAsc é interpretado pelo Spring Data. A referência Sessao::saida converte cada linha e toList reúne as respostas. Para uma base grande, devolva uma página por vez.",
      },
    },
  },
  "java-ws-servidor": {
    heading: "Qual programa fala primeiro?",
    concept: "Para ver um aviso imediatamente, abra dois terminais na mesma pasta. O primeiro mantém o servidor ativo, à espera de conexões. O segundo inicia o cliente. A porta 8097 identifica o servidor no computador e /diario identifica o canal dentro desse servidor.",
    application: "O prefixo ws indica uma conexão WebSocket. A negociação inicial cria o canal. Depois dela, uma mensagem pode partir de qualquer lado. Neste exercício o servidor só responde quando recebe um texto, o que permite prever a ordem dos acontecimentos.",
    hint: "Procure a criação de TextMessage dentro de handleTextMessage. Mantenha o espaço após o novo prefixo. Salve, reinicie o servidor e só então execute o cliente com a frase entre aspas.",
    tools: {
      heading: "Quais classes pertencem a cada lado?",
      content: "No servidor, o Spring registra um TextWebSocketHandler na rota. Quando chega texto, o framework chama handleTextMessage com a sessão e a mensagem. No cliente, java.net.http já oferece HttpClient e WebSocket.Listener. O JDK chama onText no ouvinte que foi registrado ao abrir o canal.",
      keyTakeaways: ["Use HTTP para consultar o boletim ao abrir a tela. Um canal persistente é útil se o professor puder divulgar uma alteração enquanto a tela estiver aberta e o aplicativo precisar recebê-la logo. O servidor de eco ensina o caminho de volta a uma sessão específica."],
    },
    examples: {
      "java-ws-servidor-0": {
        steps: [
          "O parent organiza as versões do Spring Boot. O nome do projeto é tempo-real e a configuração de compilação pede Java 21. O starter de WebSocket inclui as classes do canal e o servidor web.",
          "O plugin do Maven oferece spring-boot:run. validate verifica a estrutura do projeto. BUILD SUCCESS nessa etapa indica que a validação terminou, mas ainda falta iniciar o programa.",
        ],
        usage: "O starter de WebSocket fornece as classes do lado Spring. Abra um projeto separado quando quiser experimentar o protocolo sem mexer no diário. O programa Cliente.java usa a biblioteca do JDK e pode ser executado na raiz, fora da pasta de código do servidor.",
      },
      "java-ws-servidor-1": {
        steps: [
          "SpringApplication.run inicia a aplicação. @EnableWebSocket ativa o suporte ao protocolo. A interface WebSocketConfigurer permite indicar qual objeto cuida de qual caminho.",
          "addHandler associa /diario a uma implementação de TextWebSocketHandler criada ali mesmo. handleTextMessage é chamado a cada mensagem de texto. O parâmetro sessao aponta para a conexão do remetente.",
          "getPayload fornece oi. O servidor une o prefixo Eco ao texto e cria outra mensagem. sendMessage a devolve pela sessão. Pronto em /diario aparece no servidor e Eco oi aparece no cliente.",
        ],
        usage: "O Spring chama registerWebSocketHandlers durante a configuração. addHandler recebe um objeto e um caminho. new TextWebSocketHandler() seguido de chaves cria uma implementação local que substitui um método. Para uma regra maior, mova essa implementação para uma classe com nome próprio.",
      },
      "java-ws-servidor-2": {
        steps: [
          "main cria um ouvinte e pede uma conexão no endereço do servidor. buildAsync inicia a abertura e join espera que termine. O for lê os argumentos fornecidos depois de Cliente.java.",
          "sendText envia oi. Quando o eco chega, onText junta as partes e coloca a mensagem pronta em respostas. poll retira esse texto para impressão. O limite de cinco segundos evita esperar para sempre pela resposta.",
          "sendClose com código 1000 solicita encerramento normal. Em caso de erro, abort interrompe o canal e throw repassa a falha a quem chamou.",
        ],
        usage: "newHttpClient cria o cliente de rede. newWebSocketBuilder permite preparar a conexão e buildAsync recebe o endereço e o ouvinte. O join desse futuro espera a abertura. Se o caminho estiver errado, a abertura pode falhar antes que o primeiro envio ocorra.",
      },
    },
  },
  "java-ws-cliente": {
    heading: "Distinguir envio, entrega e processamento",
    concept: "O cliente envia uma frase. Concluir a escrita no canal diz que o envio terminou do lado do cliente. Para saber o que o servidor entendeu, é preciso receber e interpretar outra mensagem. Por isso o programa tem um caminho para enviar e outro para ouvir.",
    application: "StringBuilder é um acumulador de texto que permite acrescentar trechos sem reconstruir manualmente toda a frase. Uma BlockingQueue guarda as respostas completas até o programa principal conseguir lê-las.",
    hint: "No exemplo Partes.java faça uma tabela com três colunas, trecho recebido, conteúdo acumulado e fim. Marque em quais linhas acontece println. Compare a tabela com e sem a limpeza do acumulador.",
    tools: {
      heading: "O que o ouvinte recebe em cada chamada?",
      content: "Em onText(WebSocket canal, CharSequence parte, boolean fim), canal permite solicitar mais eventos, parte fornece caracteres e fim indica se o texto está completo. CompletionStage representa a conclusão do tratamento. O tipo <?> indica que o valor dessa conclusão não é importante aqui. A API permite retornar null quando o trabalho desse trecho já terminou.",
      keyTakeaways: ["Um aviso curto pode chegar inteiro. Uma descrição extensa pode chegar repartida. Trate ambos pelo mesmo caminho e estabeleça um limite de tamanho para o texto acumulado. Em uma aplicação de tela, mantenha a espera bloqueante fora da thread da interface."],
    },
    examples: {
      "java-ws-cliente-0": {
        steps: [
          "Cliente implementa Listener para receber eventos. A fila e o acumulador são campos da mesma instância ouvinte. onText é chamado pelo cliente HTTP quando há dados, enquanto main pode estar aguardando em poll.",
          "append acrescenta a parte recebida. Quando fim é verdadeiro, toString cria a mensagem completa para a fila e setLength(0) prepara a próxima. request(1) solicita outra entrega. O retorno null indica que o trecho já foi processado.",
          "Na execução com 25 e 40, o primeiro poll retira Eco 25. Só depois o laço envia 40. Os dois envios usam o mesmo canal. Uma fila vazia após o prazo leva a TimeoutException.",
        ],
        usage: "A implementação padrão de onOpen solicita a primeira entrega. request(1) autoriza mais uma chamada de recepção. poll(5, TimeUnit.SECONDS) retira uma mensagem completa da fila ou retorna null no prazo. Evite confundir autorização para receber mais dados com confirmação de processamento pelo servidor.",
      },
      "java-ws-cliente-1": {
        steps: [
          "Os dois vetores se correspondem pelo índice. No índice zero, Eco com um espaço fica guardado porque fim vale false.",
          "No índice um, 25 completa a frase. println imprime Eco 25 e o acumulador é limpo. No último índice, Eco 40 já chega completo e forma outra linha.",
        ],
        usage: "Em um teste sem rede, use append para simular a chegada de cada fragmento. toString captura o texto atual como String e setLength(0) limpa o acumulador. Adicione um caso de três pedaços para conferir que somente o trecho final gera impressão.",
      },
    },
  },
  "java-ws-confiabilidade": {
    heading: "O que um aviso de sucesso garante?",
    concept: "Uma mensagem de resposta pode confirmar apenas a leitura, a validação ou a gravação definitiva. Combine previamente qual dessas etapas o servidor confirma. Neste programa OK quer dizer que o texto representa minutos dentro da faixa.",
    application: "Uma queda pode ocorrer antes do envio ou depois de o servidor ter efetuado uma gravação. No segundo caso repetir uma criação às cegas pode duplicar o registro. Um identificador de operação estável permite ao servidor reconhecer tentativas repetidas.",
    hint: "Preserve o teste de formato do servidor. Acrescente a nova comparação numérica entre parseInt e o envio de OK. Use return para encerrar apenas o tratamento daquela mensagem quando o valor passar do limite.",
    tools: {
      heading: "Quando responder, encerrar ou tentar novamente?",
      content: "getPayload extrai texto da mensagem do Spring. matches compara a entrada inteira com o padrão. sendMessage escreve pela sessão e return encerra a execução daquele método. No cliente do JDK, sendClose pede o encerramento negociado e abort interrompe o canal imediatamente.",
      keyTakeaways: ["Um valor fora da faixa pode ser corrigido pela pessoa na mesma conversa. Se a rede cair, abra outra conexão com tentativas espaçadas. Uma recusa de acesso exige resolver a permissão antes de reconectar. Não repita automaticamente uma gravação sem saber como o servidor reconhece duplicatas."],
    },
    examples: {
      "java-ws-confiabilidade-0": {
        steps: [
          "A rota permanece /diario. O primeiro teste inverte matches com !. Para 0 ou abc o servidor envia ERRO minutos e return impede a conversão. A conexão continua ativa.",
          "Com 25, o teste permite prosseguir. parseInt transforma o texto em inteiro e o servidor escreve OK 25. Não há chamada a repositório, portanto nenhuma sessão foi gravada.",
        ],
        usage: "No manipulador do servidor, faça a validação antes de Integer.parseInt. O padrão limita a três dígitos e exclui zero no início. Se a regra passar a permitir 1000, atualize também o limite de tamanho e teste 999, 1000 e 1001.",
      },
      "java-ws-confiabilidade-1": {
        steps: [
          "Cada argumento vira uma mensagem. A fila recebe OK 25, ERRO minutos e OK 40 em sequência porque o laço aguarda cada resposta antes de enviar a próxima.",
          "O cliente imprime ERRO minutos como texto normal. O catch trata falhas da execução, como falta de resposta. Isso explica por que ainda há uma terceira saída após o valor recusado.",
        ],
        usage: "sendText aceita o texto e um indicador do último fragmento enviado. O futuro retornado sinaliza o envio. A resposta OK é outra mensagem. Para múltiplos pedidos ao mesmo tempo, inclua um identificador em cada solicitação e devolva esse identificador na resposta.",
      },
      "java-ws-confiabilidade-2": {
        steps: [
          "A contagem das tentativas começa em zero. Deslocar o número binário 1 para a esquerda por zero, uma, duas e três posições produz 1, 2, 4 e 8.",
          "Math.min escolhe o menor entre o valor calculado e 4. Por isso a última linha repete 4. O exemplo só calcula intervalos, sem pausar a execução ou chamar o servidor.",
        ],
        usage: "Em 1 << tentativa, << desloca os bits do inteiro para a esquerda. Para as quatro tentativas usadas aqui, é uma forma de dobrar o atraso sucessivamente. Math.min limita o resultado. Use também um máximo de tentativas para não insistir indefinidamente.",
      },
    },
  },
  "java-rn-tela": {
    heading: "Como uma função vira uma tela",
    concept: "React Native usa componentes, peças que descrevem partes visíveis da interface. Em um arquivo .tsx, TypeScript permite indicar os tipos dos dados e a sintaxe JSX permite escrever a estrutura da tela dentro de uma função. Expo prepara o ambiente para executar essa interface.",
    application: "Assim como um método Java pode devolver um objeto, a função App devolve uma árvore de componentes. View agrupa elementos e Text mostra texto. Dentro de Text, letras aparecem literalmente e chaves pedem que uma expressão seja calculada.",
    hint: "Edite App.tsx na pasta do aplicativo. Insira o terceiro Text dentro da mesma View e coloque a soma entre chaves. Salve o arquivo e confira a tela aberta pelo Expo.",
    tools: {
      heading: "Como distinguir React, React Native e Expo",
      content: "React oferece o modelo de componentes e estado. React Native oferece componentes como View e Text. No navegador, React Native Web traduz esses elementos para a página. Expo reúne ferramentas de criação e execução. No arquivo .tsx, um componente começa com letra maiúscula e recebe propriedades escritas na abertura do elemento.",
      keyTakeaways: ["Para organizar um título e uma descrição, agrupe dois Text em uma View. Para um campo editável, escolha TextInput. Se a tela tiver muitas linhas de histórico, use FlatList para renderizar os itens conforme aparecem."],
    },
    examples: {
      "rn-setup": {
        steps: [
          "npx executa uma ferramenta de projeto. create-expo-app cria a pasta diario-mobile com um modelo TypeScript vazio. cd entra nessa pasta para os próximos comandos.",
          "expo install escolhe bibliotecas compatíveis com a versão do Expo para a execução no navegador. expo start inicia o ambiente web na porta 8081. Mantenha o terminal aberto enquanto edita.",
        ],
        usage: "No diretório de um projeto já criado, inicie com npx expo start. Use create-expo-app somente ao criar o projeto. expo install escolhe versões adequadas ao ambiente, o que ajuda a manter compatíveis os pacotes do navegador.",
      },
      "rn-inicio": {
        steps: [
          "Os imports trazem React e os componentes. export default indica a função principal do arquivo. const minutos fixa o número 30 durante essa execução da função.",
          "return descreve uma View com duas linhas de texto. padding afasta o conteúdo das bordas. As chaves em {minutos} leem a variável e produzem 30 minutos. Sem chaves apareceria a palavra minutos.",
        ],
        usage: "Em style={{ padding: 40 }}, as chaves externas abrem uma expressão JavaScript no JSX. As internas criam o objeto de estilo. Para reaproveitar o mesmo espaçamento em várias telas, declare const margem = { padding: 40 } e use style={margem}.",
      },
    },
  },
  "java-rn-estado": {
    heading: "Por que o aplicativo precisa guardar o que foi digitado?",
    concept: "A tela muda quando o usuário digita. Estado é o dado que o componente conserva entre essas atualizações. useState fornece o valor atual e uma função para pedir uma nova renderização, que é a próxima construção da tela com os dados atualizados.",
    application: "O teclado numérico facilita a digitação, mas o campo ainda recebe texto. Uma expressão regular testa o formato. trim remove espaços apenas das extremidades. Number converte o texto já validado para um número que a API espera receber.",
    hint: "Experimente \" 30 \" e \"3 0\". Mantenha o texto original no campo. Valide e converta uma segunda variável com o texto limpo. A primeira entrada deve passar e a segunda deve falhar.",
    tools: {
      heading: "Como uma digitação chama uma função?",
      content: "useState vem do React. A escrita [texto, setTexto] dá nomes aos dois elementos retornados. TextInput vem do React Native. A propriedade value recebe o texto visível e onChangeText recebe a função a chamar a cada edição. Em onPress={() => setTexto('')}, a seta adia a limpeza até o toque.",
      keyTakeaways: ["Guarde em estado o que a pessoa digitou. Calcule valido a partir desse estado na renderização. Se guardar também um boolean separado para a validade, duas fontes podem divergir quando um botão limpar o campo."],
    },
    examples: {
      "rn-form": {
        steps: [
          "useState começa com texto vazio. value mostra esse estado. A cada alteração, onChangeText chama setTexto com o conteúdo atual e a tela é calculada de novo.",
          "Os marcadores ^ e $ delimitam todo o texto. O primeiro dígito deve ir de 1 a 9 e pode ser seguido por até dois dígitos. Isso aceita 30 e rejeita 0, 030 e 1000.",
          "Se valido for verdadeiro, Number obtém o número e JSON.stringify mostra o objeto como texto JSON. O outro ramo exibe a orientação. O botão Limpar pede a volta ao estado vazio. Ainda não houve envio.",
        ],
        usage: "O método test de uma expressão regular JavaScript devolve um boolean. JSON.stringify recebe um objeto e devolve texto pronto para mostrar ou transmitir. Confira a entrada antes de chamar Number, pois em JavaScript Number(\"\") resulta em zero e pode esconder um campo ausente.",
      },
    },
  },
  "java-rn-rede": {
    heading: "Por que a página e a API têm endereços diferentes?",
    concept: "O navegador identifica uma origem pela combinação de protocolo, nome do servidor e porta. A página em localhost na porta 8081 e a API em 127.0.0.1 na porta 8080 têm origens diferentes, mesmo que estejam na mesma máquina.",
    application: "CORS é o mecanismo pelo qual o navegador confere a permissão para compartilhar uma resposta com outra origem. Antes de um POST com corpo JSON, o navegador pode perguntar com OPTIONS se aquele método e aqueles cabeçalhos são permitidos. Essa consulta é o preflight.",
    hint: "Mantenha a API na porta 8080. Altere somente a origem declarada depois de Origin no comando de terminal e compare o status e os cabeçalhos das duas respostas.",
    tools: {
      heading: "Como o navegador confere a origem?",
      content: "No Spring MVC, @Configuration registra uma configuração. WebMvcConfigurer é a interface que oferece o ponto de extensão addCorsMappings. O parâmetro CorsRegistry recebe as regras. Na outra ponta, o navegador inclui o cabeçalho Origin e lê os cabeçalhos de permissão enviados pelo serviço.",
      keyTakeaways: ["Se o aplicativo Expo Web chama uma API em outra porta, revise essa configuração. Um cliente Java ou aplicativo nativo não aplica a política de mesma origem do navegador. Em todos os casos o servidor deve conferir a identidade e o acesso ao dado."],
    },
    examples: {
      "rn-cors": {
        steps: [
          "@Configuration identifica a classe de configuração. WebMvcConfigurer permite complementar o comportamento do Spring para HTTP. addMapping limita esta regra ao caminho das sessões e seus subcaminhos.",
          "allowedOrigins indica a origem da página. allowedMethods lista as operações e allowedHeaders aceita os cabeçalhos usados pelo aplicativo. Essas permissões não verificam quem é o usuário.",
        ],
        usage: "Use addMapping para limitar o conjunto de rotas. O padrão /sessoes/** alcança também as operações com id. allowedOrigins identifica a página permitida. allowedMethods e allowedHeaders restringem o que a página pode pedir. Atualize a origem se a porta real do Expo mudar.",
      },
      "rn-options": {
        steps: [
          "O parâmetro -i inclui os cabeçalhos na saída. -X OPTIONS escolhe a consulta de permissão. Cada -H acrescenta uma informação sobre o pedido que o navegador planeja fazer.",
          "Origin identifica a página e os dois cabeçalhos seguintes anunciam POST e content-type. Confira se a resposta autoriza a origem. curl permite inspecionar a resposta sem impor a política do navegador.",
        ],
        usage: "curl é um programa de terminal independente do Spring. Simule o OPTIONS para inspecionar o que o servidor permite sem criar uma sessão. Um POST bem-sucedido no terminal confirma a rota, mas ainda pode faltar a autorização para o navegador ler a resposta.",
      },
    },
  },
  "java-rn-post": {
    heading: "Como os minutos atravessam a rede",
    concept: "Ao tocar em Salvar, a tela entrega um número à função salvar. O cliente converte o objeto em texto JSON. A API transforma o texto em Entrada, valida o valor, grava a sessão e devolve outro JSON. O cliente converte esse texto em dados para a tela.",
    application: "Uma Promise representa um resultado que pode chegar depois ou falhar. async cria uma função que devolve uma Promise. await pausa aquela função até a operação terminar. O restante da interface pode continuar respondendo durante a espera.",
    hint: "No simulador, escolha uma criação válida. Anote as chaves do JSON de ida e as do JSON de volta. Em seguida envie um valor inválido e observe o status antes de procurar a sessão criada.",
    tools: {
      heading: "Quando usar fetch, await e json?",
      content: "fetch é a função de rede disponível no ambiente da tela. A API da aplicação fica em outro arquivo, api.ts. export permite que a tela importe salvar e listar. RequestInit descreve as opções do pedido. Promise<unknown> avisa que o valor futuro precisa ser examinado. await aguarda aquele resultado dentro da função assíncrona.",
      keyTakeaways: ["Para gravar dados, JSON.stringify transforma o objeto local em texto. Para ler a resposta, resposta.json() faz a conversão no sentido inverso. Antes de chamar essa função, confira o status e se o contrato da rota prevê um corpo."],
    },
    examples: {
      "rn-client": {
        steps: [
          "O tipo Sessao descreve id e minutos como números. O que chega pela rede começa como unknown, um valor cujo formato ainda precisa ser verificado. ehSessao confere cada campo durante a execução.",
          "enviar usa fetch para fazer o pedido. O operador ... copia as opções e signal permite interromper a espera após oito segundos. finally cancela o temporizador tanto no sucesso quanto na falha.",
          "Um status 400 ainda é uma resposta HTTP. Como ok é falso, throw leva o erro ao chamador antes da conversão do corpo. Com sucesso, json lê o corpo e produz um valor JavaScript.",
          "salvar transforma os minutos em JSON e valida uma sessão na volta. listar faz GET e confere se há um vetor em que todos os itens passam por ehSessao. Assim a tela recebe o formato combinado.",
        ],
        usage: "AbortController fornece o sinal de cancelamento. setTimeout agenda abort e clearTimeout remove o agendamento. O teste typeof distingue tipos no código em execução. A função ehSessao informa ao TypeScript quando os campos foram conferidos. Array.isArray e every aplicam essa verificação a uma lista. Para um DELETE com 204, trate o sucesso sem tentar converter o corpo.",
      },
    },
  },
  "java-rn-lista": {
    heading: "Como manter a lista e o total em acordo",
    concept: "Depois de salvar uma atividade, a lista local pode continuar mostrando o estado anterior do banco. Buscar a lista novamente permite comparar os registros confirmados. Uma edição feita em outro programa só aparece aqui quando a tela fizer outra leitura.",
    application: "Um valor derivado pode ser calculado a partir do estado existente. reduce visita os elementos de um vetor e transporta um acumulador entre as visitas. Começando com zero, somar os minutos de 10 e 5 produz primeiro 10 e depois 15. Com uma lista vazia o resultado continua zero.",
    hint: "Procure a FlatList no retorno de App. Logo antes dela, crie um Text que calcule a soma a partir de itens. Para cada item, devolva a soma anterior mais item.minutos.",
    tools: {
      heading: "Como passar dados para a lista e ações para os botões",
      content: "FlatList, Button e TextInput vêm do React Native. data recebe a coleção. renderItem recebe uma função que descreve uma linha. Em ({ item }) => ..., as chaves extraem a propriedade item do argumento. keyExtractor precisa devolver uma chave estável em texto. String(item.id) faz essa conversão.",
      keyTakeaways: ["Se uma edição muda os minutos, mantenha o mesmo id para a linha. Usar a posição na lista como chave pode ligar um componente ao registro errado após uma exclusão. Para mostrar o total, derive a soma da coleção exibida em vez de criar um segundo histórico."],
    },
    examples: {
      "rn-app": {
        steps: [
          "Os estados guardam texto digitado, sessões, indicador de espera e aviso. executar verifica se já existe trabalho em curso e se os dados para salvar são válidos. Depois sinaliza ocupação.",
          "Em salvar, a aplicação aguarda a confirmação antes de limpar o campo. gravou passa a true. Tanto essa ação quanto atualizar chamam listar e entregam os registros a setItens.",
          "Se a gravação funcionou e a consulta falhou, catch usa gravou para avisar o que ocorreu. O finally libera os controles. Atualizar permite repetir apenas a leitura.",
          "FlatList recebe os registros e cria uma linha por sessão. A chave baseada no id permite reconhecer o mesmo registro mesmo depois de mudar a ordem ou a duração.",
        ],
        usage: "O tipo 'salvar' ou 'listar' restringe as ações no desenvolvimento. A seta passada a onPress chama executar com a ação certa apenas quando há toque. Use a propriedade disabled para impedir um novo toque durante a espera e finally para liberar a interface mesmo em caso de falha.",
      },
    },
  },
  "java-rn-diagnostico": {
    heading: "Localizar uma falha pela última etapa que funcionou",
    concept: "Se o programa sequer recebeu um status, confira o endereço, a porta e a conexão. Se recebeu 400, o servidor conseguiu responder e rejeitou a entrada. Se recebeu 404, verifique o caminho e a existência do registro. Uma resposta 204 confirma sucesso sem corpo.",
    application: "Um pedido para apagar uma sessão pode terminar em 204. Nesse caso o cliente deve tratar o status antes de tentar converter a resposta em JSON. Um corpo vazio não contém sequer as chaves de um objeto vazio.",
    hint: "Desenhe a sequência enviar, validar, gravar, responder e receber. Marque o ponto em que o servidor já conhece o identificador e aquele em que o aplicativo passa a conhecê-lo.",
    tools: {
      heading: "Como descobrir qual ferramenta usar em uma falha?",
      content: "curl -i imprime os cabeçalhos e o corpo que o servidor enviou. A aba Rede do navegador permite comparar o mesmo caminho, método e status com os do aplicativo. No cliente, resposta.ok cobre os status de 200 a 299. O método json() só deve ser chamado se o corpo recebido contiver JSON.",
      keyTakeaways: ["Se o terminal responde e a tela falha, confira a origem, o corpo e a conversão dos dados. Se ambos falharem antes do status, verifique se o servidor foi iniciado na porta correta. Se ambos receberem 400, compare os campos com a regra de entrada."],
    },
    examples: {
      "rn-failures": {
        steps: [
          "O primeiro curl usa -d para enviar um POST com minutos iguais a zero. O cabeçalho informa JSON. O endereço existe, mas a validação deve produzir 400.",
          "A segunda chamada pede por GET uma rota que não existe e recebe 404. A última acessa a lista correta. Um 200 ali confirma que o serviço está respondendo. Compare o conteúdo com o estado anterior ao POST rejeitado.",
        ],
        usage: "Para testar exclusão com curl, use uma sessão descartável criada por você no ambiente local. Envie DELETE com -X e o id real, confira 204 com corpo vazio e faça um GET do mesmo id para confirmar 404. Evite repetir POST quando ainda não sabe se uma tentativa anterior foi gravada.",
      },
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
    tools: {
      heading: "Como escolher a camada ao desenvolver uma funcionalidade?",
      content: "Uma mudança na rota começa no controlador do Spring MVC. Uma regra que deve valer tanto na criação quanto na edição pertence ao serviço ou à entidade. A seleção de registros fica no repositório do Spring Data. A configuração do banco é lida pelo Spring Boot. Escreva um teste JUnit que atravesse as partes afetadas antes de editar o código.",
      keyTakeaways: ["Imagine que o novo limite seja 180 minutos. Primeiro teste 180 e 181 em POST e PUT. Atualize o limite da entrada e a proteção da entidade, depois o aviso no celular. A validação da tela melhora a experiência, mas o servidor precisa continuar protegendo o dado quando receber um pedido pelo terminal."],
    },
    examples: {
      "java-diario-pom-final": {
        steps: [
          "O projeto Maven herda as configurações do Spring Boot. java.version escolhe 21. As dependências web e validation permitem atender pedidos e validar Entrada. Data JPA liga o repositório à persistência.",
          "H2 fornece o banco durante a execução. O starter de testes fornece JUnit e MockMvc no escopo de teste. O plugin prepara o pacote que inclui a aplicação e suas dependências.",
        ],
        usage: "Use o pom.xml para declarar o que o projeto precisa para compilar, executar e testar. mvn test roda as verificações e mvn package também monta o pacote. Se a versão do Java estiver divergente, compare mvn -v com java -version antes de alterar as dependências.",
      },
      "java-diario-main-final": {
        steps: [
          "O pacote br.estudo.diario é a raiz em que o Spring procura os controladores, serviços e repositórios. Coloque as outras classes nesse pacote ou abaixo dele.",
          "Quando o Java chama main, run inicia o contexto e lê a configuração do projeto. Se uma rota não aparecer, confira primeiro o pacote da classe e o mapeamento do controlador.",
        ],
        usage: "Um projeto precisa de um ponto de entrada que inicialize o contexto. O Spring Boot descobre componentes pelo pacote da classe principal. Mover o controlador para fora dessa árvore pode resultar em 404 mesmo quando o método compila.",
      },
      "diario-properties": {
        steps: [
          "server.address restringe o serviço à máquina local. server.port define a porta. O caminho do H2 começa em ./dados e depende da pasta em que o servidor foi iniciado. Em arquivo, os dados sobrevivem à reinicialização.",
          "ddl-auto=update deixa o Hibernate ajustar o esquema no exercício. open-in-view=false encerra o acesso à persistência fora da operação de serviço. show-sql mostra os comandos executados.",
          "A última opção impede que uma duração como 2.5 seja silenciosamente convertida em 2 ao ler um inteiro. O teste de entradas inválidas verifica esse contrato.",
        ],
        usage: "Em application.properties cada linha liga uma chave a um valor de configuração. Use jdbc:h2:file para conferir persistência entre execuções locais e um endereço em memória para isolar os testes. Em implantação real, planeje migrações de esquema e proteção do armazenamento.",
      },
      "diario-ApiTest.java": {
        steps: [
          "A configuração do teste troca o arquivo por um H2 em memória. @Transactional desfaz os efeitos de cada teste ao final. MockMvc simula os pedidos e ObjectMapper lê a resposta da criação.",
          "O teste ciclo cria 30 minutos, extrai o id do JSON e monta a rota. Confere o GET, altera para 45 e verifica se a lista também contém o novo valor.",
          "Depois do DELETE, o teste exige 204 e corpo vazio. O GET seguinte exige 404 com indicação de erro. O outro teste envia zero, excesso, fração e null e verifica que nada entrou na lista.",
        ],
        usage: "andReturn encerra a cadeia de verificações e getResponse entrega a resposta simulada. getContentAsString lê o texto. O ObjectMapper do Jackson usa readTree para criar uma árvore JSON. get(\"id\").asLong() obtém a chave que os próximos pedidos precisam reutilizar.",
      },
      "diario-Sessao.java": {
        steps: [
          "@Entity liga a classe à tabela. @Id marca a chave e @GeneratedValue delega a criação do identificador. O campo minutos não pode ficar nulo no banco.",
          "O construtor de uso normal chama alterar. Assim a criação e a edição usam a mesma regra de 1 a 999. A verificação vem antes da atribuição para preservar o valor anterior se houver erro.",
          "saida cria um objeto com os dados que o cliente precisa. O construtor protegido sem argumentos atende à criação de instâncias pelo provedor JPA.",
        ],
        usage: "@Column(nullable = false) expressa uma restrição da coluna. A regra de faixa em alterar protege também chamadas feitas por código Java, sem passar pelo controlador. Mantenha essa regra em um lugar comum aos dois caminhos de escrita.",
      },
      "diario-Sessoes.java": {
        steps: [
          "Ao estender JpaRepository com Sessao e Long, a interface informa o tipo salvo e o tipo da chave. O Spring Data fornece a implementação de operações como save, findById e delete.",
          "findAllByOrderByIdAsc pede todos os registros em ordem crescente de id. A lista fica previsível para a tela e para os testes.",
        ],
        usage: "Estenda JpaRepository quando as operações básicas já atendem ao cadastro. Para restringir a consulta por usuário, inclua o critério de dono no modelo e na busca antes de oferecer um diário compartilhado. Ordenar por id sozinho não separa usuários.",
      },
      "diario-Diario.java": {
        steps: [
          "O serviço recebe Sessoes no construtor. buscar usa findById. Se o Optional estiver vazio, orElseThrow cria a exceção Ausente, tratada na camada HTTP.",
          "O padrão de leitura vem da anotação na classe. Os métodos que escrevem usam sua própria transação. Na criação, o repositório guarda a nova entidade. Na edição, a entidade carregada é modificada e o JPA acompanha a mudança até a confirmação.",
          "A listagem converte entidades em Saida. Na remoção a busca prévia distingue um registro existente de um id ausente. Uma exceção durante a transação impede a confirmação de uma alteração inválida.",
        ],
        usage: "findById devolve Optional e orElseThrow(Ausente::new) só cria a exceção se o dado faltar. Ao editar uma entidade carregada na transação, o JPA identifica a alteração na confirmação. Ao excluir, delete recebe a entidade encontrada. Uma leitura pode usar a transação configurada como readOnly.",
      },
      "diario-SessoesController.java": {
        steps: [
          "Entrada exige um Integer presente dentro da faixa e Saida contém também o id. @RequestBody recebe JSON. @Valid verifica as restrições antes de entregar o dado ao serviço.",
          "O POST cria e informa a localização do registro na resposta 201. O GET da coleção lista. O GET com id lê um item e @PathVariable extrai esse número do caminho.",
          "O PUT entrega ao serviço o identificador e os dados de substituição. O DELETE remove e devolve 204. O cliente deve encerrar o tratamento desse sucesso sem tentar ler JSON.",
        ],
        usage: "Em POST, URI.create monta o caminho do item que acabou de nascer. ResponseEntity.created prepara 201 com o cabeçalho Location e body acrescenta os dados. Use @PathVariable para identificar o registro e @RequestBody para os valores enviados. DELETE termina sem representação de retorno.",
      },
      "diario-Erros.java": {
        steps: [
          "O conselho global reúne erros dos controladores. Quando buscar lança Ausente, o primeiro método escolhe 404. O mapa com chave erro vira um pequeno objeto JSON.",
          "O segundo método agrupa falhas de validação, valores ilegais e corpo ilegível em 400. O aplicativo pode mostrar a mensagem de erro sem conhecer a exceção Java que a originou.",
        ],
        usage: "@ExceptionHandler pode receber um conjunto de classes de exceção entre chaves. Agrupe casos somente quando o cliente puder tratá-los do mesmo modo. Map.of cria a resposta de erro com uma chave conhecida e @ResponseStatus define o status correspondente.",
      },
      "diario-AcessoLocal.java": {
        steps: [
          "A regra aplica-se às rotas de sessões. A origem permitida corresponde ao Expo Web em localhost na porta 8081. Um nome de máquina diferente também muda a origem.",
          "A lista de métodos inclui leitura, criação, edição e exclusão. Os cabeçalhos autorizados permitem combinar o tipo do corpo e o tipo de resposta desejado. Essa configuração é para o navegador local.",
        ],
        usage: "Use esta configuração na aplicação que atende a página do Expo. Uma falha de acesso entre origens pede inspeção dos cabeçalhos da resposta. Alterar a entidade ou liberar todas as rotas do servidor não corrige uma origem cadastrada incorretamente.",
      },
      "diario-curl": {
        steps: [
          "A variável api guarda o endereço base. -i mostra o status e os cabeçalhos. O primeiro pedido envia 30 e recebe 201. Antes de continuar, preencha id com o número que veio na resposta.",
          "O GET desse id mostra 30, o PUT troca para 45 e a consulta à coleção deve incluir a mudança. Reinicie o servidor na mesma pasta antes da exclusão e confirme a persistência.",
          "DELETE deve retornar 204. A busca pelo mesmo id passa a devolver 404. O POST com zero é um teste independente da validação e precisa terminar com 400.",
        ],
        usage: "No Bash, api=... guarda o endereço e \"$api/$id\" expande as duas variáveis. Use a sequência para verificar a aplicação em execução após uma mudança de configuração. O MockMvc ajuda a repetir a regra a cada alteração no código, mas não testa se aquela porta está acessível.",
      },
    },
  },
};

export function addJavaGuide(lesson: Lesson) {
  lesson.introduction = javaIntroductions[lesson.id];
  if (!lesson.introduction) throw new Error('Introdução ausente em ' + lesson.id);
  const guide = guides[lesson.id];
  if (!guide) throw new Error('Guia ausente em ' + lesson.id);
  lesson.deepDiveSections.unshift({
    heading: guide.heading, content: guide.concept, keyTakeaways: [guide.application],
  }, guide.tools);
  addReading(lesson);
  for (const example of lesson.codeExamples) {
    const detail = guide.examples[example.id];
    example.explanationSteps = detail.steps;
    example.usage = detail.usage;
  }
  const experiment = extraExperiment(lesson.id);
  if (experiment) lesson.codeExamples.push(experiment);
  lesson.codeExamples.forEach(attachLineGuide);
  if (guide.exercise) {
    const [prompt, solution] = guide.exercise;
    lesson.practice = { prompt, solution };
  }
  if (lesson.practice) lesson.practice.hint = guide.hint;
}
