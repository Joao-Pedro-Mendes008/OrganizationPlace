import { extraJavaExample } from './javaExamples.ts';
import { jdbcExample, mavenSetup } from './javaProject.ts';
import type { CodeExample, Lesson } from '../../types/domain.ts';
import type { LessonPrimer } from '../primers.ts';

type Answer = [text: string, explanation: string];
interface Lab {
  slug: string;
  title: string;
  goal: string;
  analogy: string;
  terms: [string, string][];
  focus: string;
  theory: string;
  trace: string;
  mistake: string;
  body: string;
  extraExamples?: CodeExample[];
  members?: string;
  imports?: string;
  output: string;
  exercise: string;
  solution: string;
  api: string;
  question: string;
  context: string;
  answers: [Answer, Answer, Answer];
  correct: 'a' | 'b' | 'c';
  minutes?: number;
}

const indent = (code: string, spaces: number) =>
  code.split('\n').map(line => line ? ' '.repeat(spaces) + line : '').join('\n');

export const javaPrimers: Record<string, LessonPrimer> = {};

function lab(level: 1 | 2 | 3, data: Lab): Lesson {
  const id = 'java-' + data.slug;
  javaPrimers[id] = {
    analogy: data.analogy,
    glossary: data.terms.map(([term, meaning]) => ({ term, meaning })),
    commonMistake: data.mistake,
  };
  const code = [
    data.imports,
    'public class Main {',
    data.members && indent(data.members, 4),
    '    public static void main(String[] args) throws Exception {',
    indent(data.body, 8),
    '    }',
    '}',
  ].filter(Boolean).join('\n');

  return {
    id, trackId: 'java-backend', moduleId: 'java-mod-' + level,
    order: 0, // A sequência final inclui também os estudos de caso.
    title: data.title,
    category: level === 1 ? 'Fundamentos' : level === 2 ? 'Implementação & Frameworks' : 'Segurança & Produção',
    estimatedMinutes: data.minutes ?? 15 + level * 5,
    expReward: 120,
    summary: data.goal,
    deepDiveSections: [
      { heading: data.focus, content: data.theory, keyTakeaways: [] },
      { heading: 'Acompanhe a execução', content: data.trace, keyTakeaways: [] },
    ],
    codeExamples: [{
      id: id + '-main', title: 'Main.java', language: 'java', code,
      description: 'Salve em Main.java e execute java Main.java no terminal da pasta.',
      expectedOutput: data.output,
    }, ...extraJavaExample(data.slug), ...(data.extraExamples ?? [])],
    practice: { prompt: data.exercise, solution: data.solution },
    proTips: [],
    officialDocs: [{
      title: 'Java 21 • ' + data.api.split('/').at(-1),
      provider: 'Oracle',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/' + data.api + '.html',
    }],
    challenge: {
      id: 'challenge:' + id, prompt: data.question, codeContext: data.context,
      options: data.answers.map(([text, explanation], i) => ({ id: 'abc'[i], text, explanation })),
      correctOptionId: data.correct, expReward: 250,
    },
  };
}

export const firstSteps = [
  lab(1, {
    slug: 'primeiro-programa', title: 'Instale o JDK 21 e execute seu primeiro programa',
    goal: 'Parta de uma pasta vazia e faça o terminal mostrar uma mensagem.',
    analogy: 'Imagine uma receita escrita em português para uma cozinha que só lê símbolos. O compilador traduz a receita em bytecode. A máquina virtual Java (JVM) segue esses símbolos para preparar o prato.',
    terms: [['JDK', 'Kit com compilador e ferramentas de execução.'], ['Bytecode', 'Instruções da máquina virtual Java (JVM).'], ['PATH', 'Lista de pastas onde o terminal procura comandos.']],
    focus: 'O que aparece no terminal',
    theory: 'Ao encontrar System.out.println("Olá, Java!"), a JVM envia o texto para a saída padrão, normalmente o terminal. As aspas delimitam a mensagem e o ponto e vírgula encerra a instrução.',
    trace: 'Por enquanto mantenha throws Exception, que permite propagar falhas. Troque a mensagem e compare a execução direta com a compilação em duas etapas. O que muda se você salvar o arquivo sem compilar de novo?',
    mistake: 'Confira maiúsculas e a extensão. Main.java.txt não é um arquivo fonte Java.',
    body: 'System.out.println("Olá, Java!");', output: 'Olá, Java!',
    exercise: 'Imprima seu nome em outra linha. Remova um ponto e vírgula e leia a primeira mensagem de javac.',
    solution: 'Acrescente System.out.println("Ana"); dentro de main. Se aparecer ; expected, corrija o fim da instrução indicada e recompile.',
    api: 'java.base/java/lang/System', question: 'Qual arquivo o compilador produz aqui?', context: 'javac Main.java',
    answers: [['Main.exe', 'O compilador padrão gera bytecode portátil.'], ['Main.class', 'A JVM carrega essa classe com java Main.'], ['Main.java', 'Esse é o arquivo que você escreveu.']], correct: 'b',
  }),
  lab(1, {
    slug: 'variaveis', title: 'Variáveis, operadores e conversões numéricas',
    goal: 'Calcule uma média e descubra quando a divisão perde a parte decimal.',
    analogy: 'Ao dividir sete maçãs entre duas cestas sem cortar nenhuma, cabem três em cada e sobra uma. Em Java, 7 / 2 dá 3 e 7 % 2 dá a sobra. Se puder cortar a fruta, 7 / 2.0 dá 3.5.',
    terms: [['Literal', 'Valor escrito diretamente no código.'], ['Cast', 'Conversão explícita para outro tipo.'], ['Operador', 'Símbolo que combina ou modifica valores.']],
    focus: 'Tipos primitivos, var e final',
    theory: 'Declare tipo e nome e atribua com =. Leia uma variável local só depois de inicializá-la. byte, short, int e long guardam inteiros de 8, 16, 32 e 64 bits. Use L para literais long. float (sufixo F) e double representam aproximações. boolean aceita true ou false. char guarda uma unidade UTF-16 entre aspas simples. String representa texto entre aspas duplas. final impede reatribuição. var deduz um tipo fixo pelo valor inicial.',
    trace: 'Multiplicação, divisão e resto (%) vêm antes de soma e subtração. 7 / 2 produz 3 e sobra 1. Converter o 7 antes de dividir promove o outro operando a double. O + após um texto concatena. Com parênteses, "soma=" + (2 + 3) gera soma=5.',
    mistake: 'Converter depois da divisão inteira não recupera a fração perdida.',
    body: `int pontos = 7;
final int dias = 2;
double media = (double) pontos / dias;
System.out.println(media + " resto " + pontos % dias);`, output: '3.5 resto 1',
    exercise: 'Troque 7 por 10 e dias por 4. Compare o resultado com e sem o cast.',
    solution: 'Com cast a média é 2.5. Sem ele o inteiro 2 é convertido para 2.0. O resto é 2 em ambos.',
    api: 'java.base/java/lang/Math', question: 'O que a impressão mostra quando a conversão acontece antes da divisão?',
    context: 'int pontos = 9; int dias = 2;\nSystem.out.println((double) pontos / dias + " resto " + pontos % dias);',
    answers: [['4.0 resto 1', 'A parte fracionária só seria perdida se os dois valores ainda fossem inteiros durante a divisão.'], ['4.5 resto 0', 'A conversão vale apenas para a divisão. Na operação de resto os dois valores continuam inteiros.'], ['4.5 resto 1', '9.0 dividido por 2 dá 4.5. Na conta inteira, 2 vezes 4 dá 8 e sobra 1.']], correct: 'c',
  }),
  lab(1, {
    slug: 'ler-chamadas', title: 'Como ler uma chamada de método',
    goal: 'Limpe o nome de um curso e descubra qual informação passa de uma instrução para a outra.',
    analogy: 'Em uma ficha, o nome digitado é o original. Você pode preparar uma etiqueta mais curta sem mudar a ficha.',
    terms: [['Receptor', 'Valor sobre o qual uma operação é executada.'], ['Método', 'Operação com nome que podemos chamar.'], ['Retorno', 'Valor entregue à expressão que fez a chamada.']],
    focus: 'Quando usar parênteses e aspas',
    theory: 'Em curso.strip(), os parênteses vazios fazem parte da chamada. Já curso.startsWith("Ja") recebe um argumento. As aspas delimitam o texto no código e ficam fora do valor recebido.',
    trace: 'Uma chamada pode virar a entrada de outra. Em System.out.println(curso.length()), Java calcula o tamanho antes de imprimi-lo. A anotação informal String.strip() em um manual indica um método de String. Para usá-lo aqui, escreva o nome da variável de texto antes do ponto. String pertence a java.lang, pacote disponível sem import.',
    mistake: 'Executar curso.strip() e depois imprimir curso esperando que ele tenha mudado.',
    body: `String curso = "  Java  ";
String etiqueta = curso.strip();
int tamanho = etiqueta.length();
System.out.println(curso.length());
System.out.println(etiqueta);
System.out.println(tamanho);`,
    output: '8\nJava\n4',
    exercise: 'No primeiro programa, troque o texto por "  Java Web  ". Preveja os dois tamanhos e confira se o espaço interno permanece.',
    solution: 'O original tem 12 posições. strip remove quatro espaços das pontas. A etiqueta Java Web mantém o espaço interno e length devolve 8. Para obter o mesmo tamanho sem a variável intermediária, use curso.strip().length().',
    api: 'java.base/java/lang/String', question: 'O que será impresso se o retorno de strip for descartado?',
    context: 'String nome = " SQL ";\nnome.strip();\nSystem.out.println(nome.length());',
    answers: [['3', 'Esse seria o tamanho do texto devolvido por strip.'], ['5', 'nome ainda contém três letras e dois espaços.'], ['0', 'Descartar um retorno não apaga a variável original.']], correct: 'b',
  }),
  lab(1, {
    slug: 'entrada', title: 'Entrada pelo terminal, String e condições',
    goal: 'Leia uma linha e decida se uma inscrição é válida.',
    analogy: 'No formulário de uma biblioteca, “018” pode ser o número de uma carteirinha ou a idade do leitor. Guarde o código como texto para preservar o zero. Converta a idade para comparar números.',
    terms: [['Scanner', 'Leitor de texto e valores.'], ['Curto-circuito', 'Interrompe a avaliação quando o resultado lógico já está decidido.'], ['Expressão regular', 'Padrão que descreve textos aceitos.']],
    focus: 'Comparações e caminhos do if',
    theory: 'import permite usar o nome curto de uma classe. new cria o leitor. nextLine lê até o fim da linha, strip remove espaços nas pontas e parseInt converte dígitos em int. String é imutável, então guarde o resultado de cada transformação. if executa o bloco quando a condição é verdadeira. else if testa outra hipótese e else cobre o restante. Use == para igualdade numérica, != para diferença e equals para conteúdo de texto.',
    trace: 'A entrada de treino é uma linha com espaços. Para digitar, substitua " 18 " por System.in e pressione Enter após o número. ! nega um teste, && exige ambos e || aceita qualquer um. A expressão regular [0-9]{1,2} aceita um ou dois dígitos. Só convertemos o texto se o formato passar.',
    mistake: 'Evite misturar nextInt e nextLine sem consumir o fim da linha.',
    imports: 'import java.util.Scanner;',
    body: `Scanner leitor = new Scanner(" 18 ");
String linha = leitor.nextLine().strip();
if (linha.matches("[0-9]{1,2}") && Integer.parseInt(linha) >= 18) {
    System.out.println("Inscrito");
} else {
    System.out.println("Verifique a idade");
}`, output: 'Inscrito',
    exercise: 'Teste 17, 18 e abc. Separe formato inválido de idade insuficiente.',
    solution: 'Teste primeiro !linha.matches("[0-9]{1,2}"), depois else if (Integer.parseInt(linha) < 18) e deixe a inscrição para o else.',
    api: 'java.base/java/util/Scanner', question: 'O que ocorre com a entrada abc no exemplo?', context: 'formatoValido && idadeSuficiente',
    answers: [['Mostra Verifique a idade', 'O teste de formato é falso e a conversão é ignorada.'], ['Lança NumberFormatException', 'Só ocorreria se tentássemos converter abc.'], ['Inscreve com idade zero', 'Java não transforma texto inválido em zero.']], correct: 'a',
  }),
  lab(1, {
    slug: 'lacos', title: 'Laços, arrays, matrizes e switch',
    goal: 'Percorra uma semana de estudos sem ultrapassar o limite do vetor.',
    analogy: 'Pense em conferir ingressos de uma fileira numerada de 0 a 9. O laço avança uma poltrona por vez. Chegar ao 10 significa que a fileira acabou, mesmo que haja dez lugares.',
    terms: [['Índice', 'Posição de um elemento.'], ['Acumulador', 'Variável que reúne resultados parciais.'], ['Iteração', 'Uma passagem pelo corpo do laço.']],
    focus: 'Como interromper ou pular uma volta',
    theory: 'Um array tem tamanho fixo. new int[3] começa com três zeros. Em for, inicialize o índice uma vez, teste antes de cada volta e avance com i++. Use while quando o número de voltas depender de uma condição e do ... while quando precisar executar ao menos uma vez. continue pula para a próxima volta e break encerra o laço. Uma matriz int[][] é um array de linhas, possivelmente de tamanhos diferentes.',
    trace: 'total passa por 0, 15, 15 e 45. += soma e guarda. switch escolhe um resultado conforme o valor, e default cobre os casos restantes. Se não precisar do índice, escreva for (int m : minutos) total += m.',
    mistake: 'O último índice válido é length - 1. Usar <= length acessa uma posição inexistente.',
    body: `int[] minutos = {15, 0, 30};
int total = 0;
for (int i = 0; i < minutos.length; i++) {
    total += minutos[i];
}
String resumo = switch (total) {
    case 0 -> "Pausa";
    default -> total + " min";
};
System.out.println(resumo);`, output: '45 min',
    exercise: 'Some duas semanas representadas por {{15, 0, 30}, {20}}.',
    solution: 'Declare int[][] semanas = {{15, 0, 30}, {20}}; e use for (int[] semana : semanas) for (int m : semana) total += m; a partir de zero. Resultado 65.',
    api: 'java.base/java/util/Arrays', question: 'Qual é o resultado para um vetor vazio?', context: 'int[] minutos = {};',
    answers: [['Erro de índice', 'O teste impede o primeiro acesso.'], ['Pausa', 'O total permanece zero.'], ['0 min', 'O case 0 tem prioridade sobre default.']], correct: 'b',
  }),
  lab(1, {
    slug: 'criar-metodos', title: 'Escreva seu primeiro método com parâmetros e retorno',
    goal: 'Extraia o cálculo de minutos restantes para reutilizá-lo no diário e em um aviso de meta.',
    analogy: 'Uma calculadora recebe dois números e entrega um resultado. Você escolhe se escreve o resultado ou usa o número em outra conta.',
    terms: [['Declaração', 'Parte que define o nome, os parâmetros e o corpo da operação.'], ['Chamada', 'Instrução ou expressão que pede a execução da operação.'], ['void', 'Indica que o método termina sem entregar um valor.']],
    focus: 'Onde declarar o método',
    theory: 'Declare o método dentro de Main e fora de main. Use static para chamá-lo sem criar uma instância. Escreva o tipo de retorno antes do nome e separe os parâmetros por vírgulas.',
    trace: 'Leia primeiro main. A execução entra em faltam quando encontra a chamada. A ordem dos argumentos determina quem recebe cada valor. return termina a chamada imediatamente. O fluxo continua onde o método foi chamado e o resultado pode ser guardado com =. Uma variável criada dentro de faltam só pode ser usada no bloco em que foi declarada, após a declaração.',
    mistake: 'Declarar faltam dentro das chaves de main. Os dois métodos devem ficar lado a lado na classe.',
    members: `static int faltam(int meta, int feitos) {
    int diferenca = meta - feitos;
    if (diferenca < 0) return 0;
    return diferenca;
}`,
    body: `int hoje = faltam(60, 25);
System.out.println(hoje);
System.out.println(faltam(60, 70));`,
    output: '35\n0',
    exercise: 'Adicione duas chamadas para uma meta de 90 minutos. Em uma o aluno estudou 90 e na outra estudou 15. Mostre o resultado de cada uma.',
    solution: 'Dentro de main acrescente System.out.println(faltam(90, 90)); e System.out.println(faltam(90, 15));. A primeira imprime 0 e a segunda 75. A mesma declaração atende às duas chamadas.',
    api: 'java.base/java/lang/Math', question: 'Qual valor fica guardado em saldo antes da impressão?', context: 'int saldo = faltam(45, 20);',
    answers: [['25', 'O método devolve a diferença positiva e a atribuição a guarda.'], ['45', '45 entra como meta, o primeiro parâmetro.'], ['Nada', 'A chamada tem retorno int mesmo sem println.']], correct: 'a',
  }),
  lab(1, {
    slug: 'metodos', title: 'Métodos, escopo, sobrecarga e passagem por valor',
    goal: 'Extraia uma regra e diferencie alterar um objeto de reatribuir um parâmetro.',
    analogy: 'Copiar uma chave permite abrir a mesma porta. Trocar sua cópia não altera a chave original.',
    terms: [['Parâmetro', 'Nome local que recebe uma cópia do argumento.'], ['Escopo', 'Região em que um nome está visível.'], ['Argumento', 'Valor fornecido ao chamar o método.']],
    focus: 'Parâmetros que distinguem uma sobrecarga',
    theory: 'Cada chamada tem suas próprias variáveis locais. Na sobrecarga, o compilador escolhe o método pelo nome e pelos tipos dos argumentos. Mudar apenas o retorno não cria outra assinatura.',
    trace: 'Java sempre copia valores. A cópia de uma referência aponta inicialmente para o mesmo array. O primeiro método altera a posição zero. O segundo recebe apenas uma cópia do inteiro, dobra e devolve 12. O elemento continua 6.',
    mistake: 'Atribuir outro array ao parâmetro local não substitui o array de quem chamou.',
    members: `static void somar(int[] dados) {
    dados[0]++;
}
static int somar(int n) {
    return n + n;
}`,
    body: `int[] notas = {5};
somar(notas);
System.out.println(somar(notas[0]) + " / " + notas[0]);`, output: '12 / 6',
    exercise: 'Troque dados[0]++ por dados = new int[]{9}; e preveja as duas saídas.',
    solution: 'A referência local muda, mas notas[0] ainda vale 5. A linha mostra 10 / 5.',
    api: 'java.base/java/lang/Class', question: 'Qual chamada devolve um int?', context: 'int[] dados = {4};',
    answers: [['somar(dados)', 'A versão de array retorna void.'], ['somar()', 'Falta um argumento.'], ['somar(dados[0])', 'O elemento é int e seleciona o método que dobra.']], correct: 'c',
  }),
];

export const objects = [
  lab(1, {
    slug: 'classes', title: 'Classes, construtores e encapsulamento',
    goal: 'Proteja o saldo de uma conta contra débitos inválidos.',
    analogy: 'No caixa eletrônico você pede um saque. A conta confere o saldo e decide se libera o dinheiro. É por isso que o programa oferece debitar(valor) e protege o saldo contra alterações diretas.',
    terms: [['Campo', 'Valor associado a um objeto ou classe.'], ['Invariante', 'Condição que deve permanecer verdadeira.'], ['Instância', 'Objeto criado a partir de uma classe.']],
    focus: 'Quem pode acessar os dados da conta?',
    theory: 'A classe descreve estado e comportamento. new cria uma instância e chama o construtor, que tem o nome da classe e nenhum tipo de retorno. this identifica o objeto atual. private restringe acesso à implementação. Sem modificador, um membro fica acessível no pacote. public abre o acesso aos consumidores da classe. Aqui a classe fica dentro de Main e é static para dispensar uma instância externa.',
    trace: 'O construtor rejeita saldo negativo. debitar testa o valor antes da subtração e devolve se conseguiu. Cada conta tem saldo próprio. O primeiro débito deixa 3 e o segundo não pode consumir 4.',
    mistake: 'Um setter público que aceita qualquer saldo quebra a proteção da regra.',
    members: `static class Conta {
    private int saldo;
    Conta(int saldo) {
        if (saldo < 0) throw new IllegalArgumentException("Saldo inválido");
        this.saldo = saldo;
    }
    boolean debitar(int valor) {
        if (valor <= 0 || valor > saldo) return false;
        saldo -= valor;
        return true;
    }
    int saldo() { return saldo; }
}`,
    body: `Conta conta = new Conta(10);
conta.debitar(7);
System.out.println(conta.debitar(4) + " " + conta.saldo());`, output: 'false 3',
    exercise: 'Teste o limite exato e um débito negativo em uma conta com 3.',
    solution: 'debitar(-1) devolve false e mantém 3. debitar(3) devolve true e deixa zero.',
    api: 'java.base/java/lang/IllegalArgumentException', question: 'Quantas contas existem aqui?', context: 'Conta a = new Conta(3); Conta b = a;',
    answers: [['Uma', 'As duas variáveis compartilham a instância.'], ['Duas', 'A segunda declaração copia a referência.'], ['Nenhuma', 'new executa o construtor.']], correct: 'a',
  }),
  lab(1, {
    slug: 'polimorfismo', title: 'Herança, abstração, composição e polimorfismo',
    goal: 'Troque a forma de calcular uma tarifa sem alterar o pedido.',
    analogy: 'Na catraca, o leitor faz a mesma pergunta a cada cartão. Quanto cobrar? O cartão de estudante aplica meia tarifa e o comum cobra a inteira. Cada implementação responde a calcular(preco) com a sua regra.',
    terms: [['Interface', 'Contrato implementado por diferentes tipos.'], ['Sobrescrita', 'Implementação específica de um método herdado.'], ['Subtipo', 'Tipo que pode ser usado onde se espera o tipo mais geral.']],
    focus: 'Herança e composição',
    theory: 'Uma classe pode estender uma superclasse com extends e implementar várias interfaces com implements. Uma classe abstrata compartilha estado ou comportamento e não pode ser instanciada diretamente. super chama a implementação da base. protected permite acesso no pacote e por subclasses sob regras próprias. Prefira composição quando um objeto usa outro sem ser um subtipo dele.',
    trace: 'Pedido guarda uma Tarifa. A chamada a calcular usa a implementação do objeto concreto em tempo de execução. @Override pede ao compilador que confira a assinatura. enum define um conjunto fixo de constantes e permite escolher a política.',
    mistake: 'Alterar os parâmetros pode criar uma sobrecarga por engano. Mantenha @Override.',
    members: `enum Plano { NORMAL, BOLSA }
interface Tarifa { int calcular(int preco); }
static abstract class Base implements Tarifa {
    public int calcular(int preco) { return preco; }
}
static class Normal extends Base {}
static class Bolsa extends Base {
    @Override public int calcular(int preco) {
        return super.calcular(preco) / 2;
    }
}
static class Pedido {
    private final Tarifa tarifa;
    Pedido(Tarifa tarifa) { this.tarifa = tarifa; }
    int total() { return tarifa.calcular(80); }
}`,
    body: `Plano plano = Plano.BOLSA;
Tarifa regra = plano == Plano.BOLSA ? new Bolsa() : new Normal();
System.out.println(new Pedido(regra).total());`, output: '40',
    exercise: 'O ternário escolhe o primeiro valor se a condição for verdadeira. Troque o plano e depois crie uma tarifa gratuita.',
    solution: 'NORMAL produz 80. Implemente Tarifa em Gratuita com public int calcular(int preco) { return 0; } e passe new Gratuita() ao pedido.',
    api: 'java.base/java/lang/Override', question: 'Qual método roda?', context: 'Tarifa t = new Bolsa(); t.calcular(80);',
    answers: [['A implementação da base apenas', 'Bolsa sobrescreve o método.'], ['Bolsa.calcular', 'O objeto real define o despacho e chama a base com super.'], ['Nenhum', 'O contrato permite a chamada.']], correct: 'b',
  }),
];

export const dataStructures = [
  lab(1, {
    slug: 'colecoes', title: 'List, Set, Map, fila e igualdade de objetos',
    goal: 'Conte matrículas distintas e preserve a ordem de atendimento.',
    analogy: 'Na recepção de um curso, a fila define quem entra primeiro. A lista de presença conta cada pessoa uma vez e uma ficha por nome registra quantas vezes ela voltou. São os papéis de Queue, Set e Map.',
    terms: [['equals', 'Compara igualdade lógica.'], ['hashCode', 'Número usado para localizar candidatos em tabelas de dispersão.'], ['Deque', 'Fila com inserção e remoção nas duas pontas.']],
    focus: 'O custo de inserir e buscar',
    theory: 'ArrayList permite repetição e acesso por índice em tempo constante. Inserir no início desloca elementos. HashSet elimina iguais e HashMap associa chaves a valores, sem garantir ordem. LinkedHashMap preserva a ordem de inserção por padrão. ArrayDeque permite fila com addLast e removeFirst ou pilha com push e pop. List.of cria lista não modificável.',
    trace: 'O record gera equals e hashCode pelos componentes. Duas instâncias com o mesmo nome se equivalem. O conjunto cresce só na primeira ocorrência. A fila recebe Ana e Bia. O mapa conta inclusive repetições.',
    mistake: 'Objetos iguais devem ter o mesmo hashCode. Alterar um campo usado no hash enquanto a chave está no mapa pode impedir sua localização.',
    imports: 'import java.util.*;', members: 'record Aluno(String nome) {}',
    body: `var vistos = new HashSet<Aluno>();
var fila = new ArrayDeque<Aluno>();
var visitas = new HashMap<Aluno, Integer>();
for (String nome : List.of("Ana", "Bia", "Ana")) {
    Aluno a = new Aluno(nome);
    if (vistos.add(a)) fila.addLast(a);
    visitas.put(a, visitas.getOrDefault(a, 0) + 1);
}
Aluno primeiro = fila.removeFirst();
System.out.println(primeiro.nome() + " " + visitas.get(primeiro));`, output: 'Ana 2',
    exercise: 'Retire o segundo aluno e imprima quantas pessoas restaram.',
    solution: 'fila.removeFirst().nome() devolve Bia. fila.size() agora vale 0. Com fila vazia, pollFirst devolve null.',
    api: 'java.base/java/util/Map', question: 'Quantas chaves ficam no mapa?', context: 'Ana, Bia, Ana',
    answers: [['3', 'A última Ana atualiza uma chave existente.'], ['1', 'Bia tem outro nome.'], ['2', 'A igualdade do record agrupa as duas Anas.']], correct: 'c',
  }),
  lab(1, {
    slug: 'erros', title: 'Exceções, validação e depuração',
    goal: 'Diferencie entrada inválida de falha inesperada e encontre a origem do erro.',
    analogy: 'Uma encomenda volta com o motivo da devolução e os carimbos das agências por onde passou. A exceção traz o motivo da falha e a pilha de chamadas mostra por quais métodos ela passou.',
    terms: [['throw', 'Lança uma exceção.'], ['throws', 'Declara falhas que podem sair do método.'], ['Stack trace', 'Sequência de chamadas associada à falha.']],
    focus: 'Exceções verificadas e não verificadas',
    theory: 'Exceções verificadas, como IOException, exigem captura ou declaração. RuntimeException e suas subclasses são não verificadas. try delimita a tentativa, catch trata um tipo compatível e finally executa na saída normal ou excepcional do bloco. Capture onde puder recuperar. Para traduzir uma falha preserve a causa com new IllegalStateException("Falha na leitura", erro).',
    trace: 'parseInt falha com x. O fluxo salta para catch e segue para a próxima volta. Para depurar, coloque um breakpoint na conversão, avance linha a linha e observe texto. Sem catch, leia o tipo da exceção e procure a primeira linha de Main.java na pilha.',
    mistake: 'Capturar Exception e continuar silenciosamente esconde erros de programação.',
    body: `int soma = 0;
for (String texto : new String[]{"3", "x", "4"}) {
    try {
        soma += Integer.parseInt(texto);
    } catch (NumberFormatException erro) {
        System.out.print("inválido ");
    }
}
System.out.println(soma);`, output: 'inválido 7',
    exercise: 'Rejeite números negativos sem confundir o erro de regra com erro de formato.',
    solution: 'Guarde int n = Integer.parseInt(texto); e some apenas se n >= 0. No else, informe que o número é negativo. Teste -2 e x.',
    api: 'java.base/java/lang/Exception', question: 'Qual entrada chega ao catch?', context: 'Integer.parseInt(texto)',
    answers: [['"3.5"', 'O separador decimal não faz parte de um inteiro.'], ['"-2"', 'O sinal é válido.'], ['"0"', 'Zero é representável.']], correct: 'a',
  }),
];

export const functional = [
  lab(2, {
    slug: 'generics', title: 'Generics, limites, curingas e apagamento de tipos',
    goal: 'Copie inteiros para uma lista de números e descubra por que o compilador impede a cópia no sentido inverso.',
    analogy: 'Uma gráfica usa o mesmo modelo de ficha em dois eventos. Em um, o campo de identificação recebe nomes. No outro, números. T é o espaço reservado no modelo. Ao escolher String ou Integer, você define o que cabe ali.',
    terms: [
      ['Parâmetro de tipo', 'A letra T dá nome ao tipo que será definido pelo uso. Assim podemos exigir o mesmo tipo em vários pontos do método.'],
      ['Limite', 'É uma restrição sobre os tipos permitidos. Em <T extends Number>, T precisa ser Number ou um de seus subtipos, como Integer. String fica de fora.'],
      ['Curinga', 'O sinal ? representa um tipo desconhecido. List<?> permite receber tanto uma lista de nomes quanto uma lista de notas, sem presumir que podemos misturá-las.'],
      ['PECS', 'Producer Extends, Consumer Super é uma regra para escolher limites. A origem produz os valores que lemos (extends). O destino consome os que escrevemos (super).'],
      ['Apagamento de tipos', 'Ao compilar, Java substitui parâmetros de tipo pelo seu limite ou por Object se não houver limite explícito. Duas instâncias de ArrayList, uma de nomes e outra de notas, têm a mesma classe em execução.'],
    ],
    focus: 'Por que escrever Integer em vez de int?',
    theory: 'Use <T extends Number> para limitar o tipo escolhido a Number ou a um de seus subtipos. Como os argumentos de tipo precisam ser referências, escreva Integer no lugar de int.',
    trace: 'O compilador aceita Integer como T e Number como destino. No apagamento de tipos, os argumentos genéricos em geral não distinguem instâncias em execução. Por isso teste instanceof List<?> e valide os elementos separadamente.',
    mistake: 'Evite List sem parâmetro de tipo. Ela permite operações sem a verificação esperada.',
    imports: 'import java.util.*;',
    members: `static <T extends Number> void copiar(List<? extends T> origem,
                                       List<? super T> destino) {
    for (T n : origem) destino.add(n);
}`,
    body: `List<Number> destino = new ArrayList<>();
copiar(List.of(2, 3), destino);
System.out.println(destino);`, output: '[2, 3]',
    exercise: 'Adicione 2.5 ao destino e tente inverter a cópia para um ArrayList<Integer>.',
    solution: 'O destino aceita Double. Já copiar(destino, new ArrayList<Integer>()) não compila porque nem todo Number é Integer.',
    api: 'java.base/java/util/Collections', question: 'Qual leitura é garantida?', context: 'List<? extends Number> xs = List.of(1.5);',
    answers: [['Integer n = xs.get(0);', 'O tipo pode ser Double.'], ['Number n = xs.get(0);', 'Todo elemento é compatível com Number.'], ['Double n = xs.get(0);', 'A declaração perdeu a garantia específica.']], correct: 'b',
  }),
  lab(2, {
    slug: 'lambdas', title: 'Lambdas, interfaces funcionais, Streams e Optional',
    goal: 'Encontre o primeiro nome válido e trate a ausência sem acessar null.',
    analogy: 'Uma esteira limpa as frutas e separa as maduras. Se você pediu a primeira madura, a busca termina assim que uma passa no teste. No código, map prepara cada item, filter testa e findFirst encerra a busca.',
    terms: [['Lambda', 'Implementação curta de uma interface com um único método abstrato.'], ['Optional', 'Resultado que pode estar vazio.'], ['Stream', 'Sequência de dados processada em etapas.']],
    focus: 'Quatro formas de usar uma função',
    theory: 'Predicate<T> testa um valor, Function<T,R> transforma, Consumer<T> consome e Supplier<T> produz sem argumento. Uma lambda pode capturar variáveis locais finais ou efetivamente finais. String::strip equivale a s -> s.strip(). Operações intermediárias de Stream são preguiçosas. A terminal inicia o processamento e encerra o uso desse stream.',
    trace: 'map remove espaços. filter descarta o primeiro texto vazio. findFirst para em Ana e devolve Optional<String>. orElseGet chama o fornecedor apenas se faltar valor. Para obter todos, substitua a busca e o fallback por toList(), que produz uma lista não modificável.',
    mistake: 'Evite get() sem verificar presença e não reutilize um Stream consumido.',
    imports: 'import java.util.*;\nimport java.util.function.Predicate;',
    body: `Predicate<String> valido = s -> !s.isBlank();
String nome = List.of(" ", " Ana ", "Bia").stream()
    .map(String::strip)
    .filter(valido)
    .findFirst()
    .orElseGet(() -> "Visitante");
System.out.println(nome);`, output: 'Ana',
    exercise: 'Exija pelo menos quatro caracteres e depois calcule o total de letras dos nomes originais sem espaços.',
    solution: 's -> s.length() >= 4 deixa o resultado vazio e imprime Visitante. Em outro stream use .map(String::strip).mapToInt(String::length).sum() para obter 6.',
    api: 'java.base/java/util/stream/Stream', question: 'Qual operação dispara a leitura?', context: 'stream.map(f).filter(p).findFirst()',
    answers: [['map', 'Só descreve a transformação.'], ['filter', 'Só registra a condição.'], ['findFirst', 'É a operação terminal de curto-circuito.']], correct: 'c',
  }),
];

export const applications = [
  lab(2, {
    slug: 'algoritmos', title: 'Ordenação, busca binária, recursão e custo',
    goal: 'Localize uma nota em dados ordenados e estime quantas comparações serão necessárias.',
    analogy: 'Abra o dicionário no meio e descarte a metade incompatível com a palavra.',
    terms: [['Caso base', 'Condição que encerra a recursão.'], ['Big O', 'Limite assintótico do crescimento do custo.'], ['Comparator', 'Regra que define a ordem entre elementos.']],
    focus: 'O custo da busca binária',
    theory: 'A busca linear visita até n posições. Na busca binária cada chamada reduz o intervalo à metade. Isso exige ordem consistente. Arrays.sort ordena o vetor no lugar. Para objetos, Comparator.comparing(Aluno::nome).thenComparingInt(Aluno::id) define desempate sem subtrair inteiros. Comparable define a ordem natural do tipo.',
    trace: 'Após ordenar obtemos 2, 5, 7 e 9. O meio é 5. Como 7 é maior, o intervalo passa a [2,3]. Agora o meio contém 7. O custo da busca é O(log n) em tempo e na pilha recursiva. Para uma única consulta, ordenar tudo pode custar mais que percorrer o vetor.',
    mistake: 'Inclua o caso de intervalo vazio e exclua o meio já testado para garantir progresso.',
    imports: 'import java.util.Arrays;',
    members: `static int buscar(int[] v, int alvo, int inicio, int fim) {
    if (inicio > fim) return -1;
    int meio = inicio + (fim - inicio) / 2;
    if (v[meio] == alvo) return meio;
    if (v[meio] < alvo) return buscar(v, alvo, meio + 1, fim);
    return buscar(v, alvo, inicio, meio - 1);
}`,
    body: `int[] notas = {9, 2, 7, 5};
Arrays.sort(notas);
System.out.println(buscar(notas, 7, 0, notas.length - 1));`, output: '2',
    exercise: 'Busque 8 e compare com Arrays.binarySearch(notas, 8).',
    solution: 'Nosso método devolve -1. A biblioteca devolve -4, pois codifica o ponto de inserção 3 como -3 - 1. Teste resultado < 0.',
    api: 'java.base/java/util/Arrays', question: 'Quantos candidatos restam no máximo após uma comparação sem acerto?', context: '16 valores ordenados, busca binária',
    answers: [['8', 'Descartamos o meio e um dos lados.'], ['15', 'Isso corresponde a eliminar somente um elemento.'], ['4', 'É preciso dividir de novo para chegar a quatro.']], correct: 'a',
  }),
  lab(2, {
    slug: 'datas', title: 'Datas, fusos, duração e formatação',
    goal: 'Converta um registro UTC em data local de estudo.',
    analogy: 'Um instante é o mesmo evento visto por relógios de cidades diferentes.',
    terms: [['Instant', 'Ponto na linha do tempo.'], ['ZoneId', 'Regras de fuso de uma região.'], ['Duration', 'Intervalo medido em segundos e frações.']],
    focus: 'Datas com e sem fuso horário',
    theory: 'LocalDate representa uma data civil. LocalDateTime acrescenta hora mas não identifica um instante sozinho. ZonedDateTime combina horário e região. Use Period para dias e meses de calendário e Duration para tempo decorrido. Em uma transição de horário de verão, somar um dia local pode diferir de somar 24 horas.',
    trace: 'Z indica UTC. Em São Paulo, nessa data, subtraia três horas. O início cai às 22h30 do dia anterior. plus devolve outro instante. DateTimeFormatter usa MM para mês e mm para minutos.',
    mistake: 'Não agrupe atividades por data UTC quando a sequência diária depende do fuso do aluno.',
    imports: 'import java.time.*;\nimport java.time.format.DateTimeFormatter;',
    body: `Instant inicio = Instant.parse("2025-02-01T01:30:00Z");
Instant fim = inicio.plus(Duration.ofMinutes(40));
var local = fim.atZone(ZoneId.of("America/Sao_Paulo"));
System.out.println(local.format(DateTimeFormatter.ofPattern("dd/MM HH:mm")));`, output: '31/01 23:10',
    exercise: 'Aumente a duração para 90 minutos e calcule a duração entre início e fim.',
    solution: 'A saída muda para 01/02 00:00. Duration.between(inicio, fim).toMinutes() retorna 90.',
    api: 'java.base/java/time/ZonedDateTime', question: 'Qual tipo representa uma data de nascimento sem horário?', context: '1998-06-15',
    answers: [['Instant', 'Exigiria determinar um momento.'], ['LocalDate', 'Conserva ano, mês e dia.'], ['Duration', 'Representa uma quantidade de tempo.']], correct: 'b',
  }),
  lab(2, {
    slug: 'arquivos', title: 'Arquivos, NIO, UTF-8 e fechamento de recursos',
    goal: 'Grave sessões de estudo e processe as linhas sem carregar o arquivo inteiro.',
    analogy: 'Um livro em braile e um impresso podem contar a mesma história. Para ler cada um, é preciso conhecer a escrita usada. A codificação, como UTF-8, diz como interpretar os bytes do arquivo como texto.',
    terms: [['Path', 'Localização no sistema de arquivos.'], ['AutoCloseable', 'Contrato para fechar um recurso automaticamente.'], ['UTF-8', 'Codificação de texto em bytes.']],
    focus: 'Texto, linhas e bytes',
    theory: 'Files opera sobre caminhos. readString é útil para textos pequenos. lines produz um Stream sob demanda. Para dados binários use InputStream e OutputStream. Reader e Writer trabalham com caracteres e precisam de uma codificação na conversão para bytes. Os métodos de texto usados aqui adotam UTF-8.',
    trace: 'createTempFile reserva um arquivo exclusivo. write grava uma linha por elemento. try com recursos fecha o Stream inclusive após falha. O finally externo remove o arquivo depois do fechamento. O filtro descarta linhas vazias antes da conversão.',
    mistake: 'Nunca use um caminho de arquivo importante para experimentar write, que por padrão substitui o conteúdo.',
    imports: 'import java.nio.file.*;\nimport java.util.List;',
    body: `Path arquivo = Files.createTempFile("estudo", ".txt");
try {
    Files.write(arquivo, List.of("20", "", "15"));
    try (var linhas = Files.lines(arquivo)) {
        int total = linhas.filter(s -> !s.isBlank())
            .mapToInt(Integer::parseInt).sum();
        System.out.println(total);
    }
} finally {
    Files.deleteIfExists(arquivo);
}`, output: '35',
    exercise: 'Aceite espaços ao redor de 20 e limite cada sessão a três dígitos.',
    solution: 'Antes de mapToInt use .map(String::strip).filter(s -> s.matches("[0-9]{1,3}")). Em uma importação real, relate as linhas descartadas.',
    api: 'java.base/java/nio/file/Files', question: 'Quando o Stream é fechado se parseInt falhar?', context: 'try (var linhas = Files.lines(arquivo)) { ... }',
    answers: [['Só na coleta de lixo', 'O fechamento é explícito pelo bloco.'], ['Após deleteIfExists', 'O bloco interno termina antes.'], ['Ao sair do try interno', 'A saída excepcional também fecha recursos.']], correct: 'c',
  }),
  lab(2, {
    slug: 'projeto-cli', title: 'Projeto de terminal • diário de estudos',
    goal: 'Combine argumentos, validação, records, coleções e redução em um relatório por disciplina.',
    analogy: 'Cada argumento é uma ficha com disciplina e minutos separados por uma vírgula.',
    terms: [['CLI', 'Programa usado por linha de comando.'], ['Redução', 'Combinação de vários valores em um resultado.'], ['Parsing', 'Conversão de texto em dados estruturados.']],
    focus: 'Quais registros entram no relatório?',
    theory: 'Defina o contrato antes do código. Aceite nome não vazio e minutos entre 1 e 999. Registros inválidos contam como rejeitados. Separe parsing, agregação e apresentação para poder testar cada etapa. Com argumentos vazios, use os dados de demonstração.',
    trace: 'split com limite negativo preserva campos vazios. Optional.empty sinaliza uma linha rejeitada. TreeMap mantém chaves ordenadas. merge insere o primeiro valor ou usa Long::sum para combinar com o anterior. A saída é determinística mesmo se a entrada mudar de ordem.',
    mistake: 'Não conte como concluída uma sessão inválida. Mostre a quantidade de rejeições.',
    imports: 'import java.util.*;',
    members: `record Sessao(String curso, long minutos) {}
static Optional<Sessao> ler(String linha) {
    String[] partes = linha.split(",", -1);
    if (partes.length != 2) return Optional.empty();
    String nome = partes[0].strip();
    String tempo = partes[1].strip();
    if (nome.isEmpty() || !tempo.matches("[1-9][0-9]{0,2}"))
        return Optional.empty();
    return Optional.of(new Sessao(nome, Long.parseLong(tempo)));
}`,
    body: `String[] linhas = args.length == 0
    ? new String[]{"Java,20", "SQL,5", "Java,10", "erro"} : args;
var totais = new TreeMap<String, Long>();
int rejeitadas = 0;
for (String linha : linhas) {
    var sessao = ler(linha);
    if (sessao.isEmpty()) {
        rejeitadas++;
        continue;
    }
    Sessao s = sessao.orElseThrow();
    totais.merge(s.curso(), s.minutos(), Long::sum);
}
System.out.println(totais + " erros=" + rejeitadas);`, output: '{Java=30, SQL=5} erros=1',
    exercise: 'Execute java Main.java SQL,0 Java,25 Java,5 ,10 e acrescente um total geral. Depois leia as fichas de um arquivo UTF-8.',
    solution: 'Espere {Java=30} erros=2. Some totais.values().stream().mapToLong(Long::longValue).sum(). Para um arquivo pequeno use var linhas = java.nio.file.Files.readAllLines(java.nio.file.Path.of("sessoes.txt")); no lugar da declaração original.',
    api: 'java.base/java/util/TreeMap', minutes: 50, question: 'Qual resultado segue o contrato?', context: 'java Main.java SQL,3 SQL, SQL,7',
    answers: [['{SQL=10} erros=1', 'O campo vazio é rejeitado.'], ['{SQL=7} erros=1', 'merge soma ao valor anterior.'], ['{SQL=10} erros=0', 'A linha incompleta deve ser contabilizada.']], correct: 'a',
  }),
];

export const engineering = [
  lab(2, {
    slug: 'pacotes', title: 'Pacotes, classpath, JAR e módulos JPMS',
    goal: 'Organize classes e execute um programa empacotado pelo terminal.',
    analogy: 'O pacote funciona como sobrenome da classe e evita colisões entre nomes iguais.',
    terms: [['Classpath', 'Diretórios e arquivos em que Java procura classes.'], ['JAR', 'Arquivo que agrupa classes e recursos.'], ['JPMS', 'Sistema de módulos da plataforma Java.']],
    focus: 'Como gerar e executar curso.jar',
    theory: 'package curso; deve vir antes dos imports. Em src/curso/Main.java, curso.Main é o nome completo. import encurta a escrita, mas não instala bibliotecas. javac -d out src/curso/Main.java cria a estrutura compilada. Rode java -cp out curso.Main. Para distribuir, execute jar --create --file curso.jar --main-class curso.Main -C out . e depois java -jar curso.jar.',
    trace: 'O exemplo simples consulta o módulo de String, presente em toda aplicação. Para experimentar módulos nomeados, crie src/module-info.java com module diario { exports curso; } e compile também esse arquivo com javac -d mods/diario src/module-info.java src/curso/Main.java. Rode java --module-path mods -m diario/curso.Main. requires declara dependência, exports libera a API pública e opens permite reflexão profunda.',
    mistake: 'No classpath indique a pasta que contém curso, sem descer até os arquivos .class.',
    body: 'System.out.println(String.class.getModule().getName());', output: 'java.base',
    exercise: 'Empacote a versão com package curso; e confira o conteúdo com jar --list --file curso.jar.',
    solution: 'Procure curso/Main.class e META-INF/MANIFEST.MF. O manifesto contém a classe inicial curso.Main.',
    api: 'java.base/java/lang/Module', question: 'Qual opção usa o nome completo da classe?', context: 'out/curso/Main.class',
    answers: [['java curso/Main.class', 'O carregador espera um nome de classe.'], ['java -cp out curso.Main', 'out é a raiz do pacote.'], ['java -cp out Main', 'Falta o pacote curso.']], correct: 'b',
  }),
  lab(2, {
    slug: 'bibliotecas', title: 'JDK, bibliotecas e frameworks • quem chama quem?',
    goal: 'Reconheça a origem de uma classe e veja como entregar uma regra sua a um código que outra pessoa escreveu.',
    analogy: 'Você consulta o calendário quando precisa. Já um lembrete executa a ação escolhida quando chega o horário. Nos dois casos importa saber quem inicia a ação.',
    terms: [['API', 'Conjunto de operações e tipos que um componente oferece para quem o usa.'], ['Biblioteca', 'Código reutilizável que pode ser chamado pelo programa.'], ['Callback', 'Função fornecida para outra rotina chamar quando precisar.'], ['Framework', 'Estrutura que organiza o ciclo de execução da aplicação e chama o código que você registra.']],
    focus: 'Quais bibliotecas acompanham o JDK?',
    theory: 'O JDK traz o compilador e a biblioteca padrão. java.util.List já está disponível no JDK 21. Uma biblioteca externa, como Jackson para ler JSON, precisa estar entre as dependências do projeto. O import só permite abreviar o nome. Se a dependência não estiver disponível, escrever import não resolve o erro de compilação.',
    trace: 'No primeiro programa, main escolhe quando chamar Collections.frequency. No segundo, main entrega uma função a forEach e a biblioteca chama essa função para cada elemento. É possível usar callbacks em uma biblioteca comum. Um framework vai além e organiza o fluxo geral. Por exemplo, no Spring MVC o servidor recebe o pedido, escolhe seu método pela rota e chama esse método com os dados recebidos.',
    mistake: 'Adicionar um servidor e várias dependências para uma transformação de lista que já existe no JDK.',
    imports: 'import java.util.Collections;\nimport java.util.List;',
    body: `List<String> acessos = List.of("Java", "SQL", "Java");
int visitas = Collections.frequency(acessos, "Java");
System.out.println(visitas);`,
    output: '2',
    exercise: 'Use o segundo exemplo para listar apenas os cursos que começam com J. Em seguida, conte quantas ocorrências exatas de Java existem na lista original.',
    solution: 'Troque o corpo da lambda por { if (nome.startsWith("J")) System.out.println(nome); }. Após o forEach use System.out.println(java.util.Collections.frequency(cursos, "Java"));. A saída será Java, JDBC e 1. O prefixo e a igualdade exata respondem a perguntas diferentes.',
    api: 'java.base/java/util/Collections', question: 'Quem chama a função que recebe nome nesta linha?', context: 'cursos.forEach(nome -> System.out.println(nome));',
    answers: [['O compilador, durante o import', 'O import serve para resolver nomes.'], ['Um servidor Spring', 'Esse exemplo só depende do JDK.'], ['O método forEach durante o percurso', 'O código fornece a ação e a biblioteca entrega um elemento por vez.']], correct: 'c',
  }),
  lab(2, {
    extraExamples: mavenSetup,
    slug: 'testes', title: 'Maven, JUnit 5 e desenvolvimento guiado por testes',
    goal: 'Escreva uma regra reproduzível e leve-a do programa isolado para um projeto com dependências.',
    analogy: 'Uma catraca libera a entrada a partir de 12 anos. Testá-la com 11, 12 e 13 revela se a idade mínima foi incluída. Use a mesma estratégia nos minutos de estudo.',
    terms: [['TDD', 'Escrever um teste que falha, implementar o mínimo e refatorar.'], ['Dependência', 'Biblioteca identificada por grupo, artefato e versão.'], ['POM', 'Arquivo XML que descreve o projeto Maven.']],
    focus: 'Prepare o diário no Spring Initializr',
    theory: 'Em start.spring.io escolha Maven, Java 21, Spring Boot 3.x, grupo br.estudo, artefato diario e pacote br.estudo.diario. Inclua Spring Web, Validation, Spring Data JPA e H2 Database. Extraia o ZIP. Na raiz com pom.xml rode ./mvnw test (Windows: .\\mvnw.cmd test). O wrapper baixa Maven. O POM configura dependências e plugins. O starter de testes inclui JUnit Jupiter no escopo test.',
    trace: 'O teste abaixo usa só o JDK. Troque >= por > e observe a falha no limite. No projeto, crie Meta.java em src/main/java/br/estudo/diario com package br.estudo.diario; e class Meta contendo o método atingida. Em src/test/java/br/estudo/diario/MetaTest.java use o mesmo package e class MetaTest { @org.junit.jupiter.api.Test void limite() { org.junit.jupiter.api.Assertions.assertTrue(Meta.atingida(30)); } }. Rode ./mvnw clean package para recompilar, testar e criar o JAR em target.',
    mistake: 'Separe código de teste do código distribuído. Teste também valores abaixo e acima do limite.',
    members: 'static boolean atingida(int minutos) { return minutos >= 30; }',
    body: `if (atingida(29) || !atingida(30) || !atingida(31))
    throw new AssertionError("Regra de meta");
System.out.println("3 casos passaram");`, output: '3 casos passaram',
    exercise: 'No JUnit acrescente o caso 29 e verifique se o teste detecta uma regra que sempre devolve true.',
    solution: 'Dentro de limite use org.junit.jupiter.api.Assertions.assertFalse(Meta.atingida(29));. Observe a falha, restaure a regra e rode ./mvnw test novamente.',
    api: 'java.base/java/lang/AssertionError', question: 'Qual entrada distingue >= 30 de > 30?', context: 'Meta.atingida(minutos)',
    answers: [['29', 'Ambas falham.'], ['31', 'Ambas passam.'], ['30', 'Apenas a versão inclusiva passa.']], correct: 'c',
  }),
  lab(2, {
    slug: 'http', title: 'HTTP, JSON e cliente Java HttpClient',
    goal: 'Monte uma requisição com prazo e interprete a resposta de uma API.',
    analogy: 'Um pedido por escrito indica o balcão de destino, o que você quer e em que formato. A resposta pode trazer o documento ou um aviso de erro. Em HTTP, procure o endereço, o método, o cabeçalho Accept e o status da resposta.',
    terms: [['URI', 'Identificador do recurso.'], ['JSON', 'Formato textual com objetos, listas e valores.'], ['Header', 'Campo de metadados da mensagem HTTP.']],
    focus: 'O que muda ao repetir um pedido?',
    theory: 'GET consulta, POST envia dados para processamento, PUT substitui o recurso e DELETE solicita remoção. PUT e DELETE são idempotentes por semântica, pois repetir a operação deve manter o mesmo efeito pretendido. 200 indica sucesso, 201 criação, 400 entrada inválida, 404 ausência e 500 falha interna. Accept indica o formato desejado e Content-Type descreve o corpo enviado.',
    trace: 'O construtor de HttpRequest configura a mensagem sem abrir conexão. O exemplo imprime o plano mesmo sem servidor. Quando o projeto final estiver rodando, use HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build() e chame send(req, HttpResponse.BodyHandlers.ofString()). Leia statusCode() antes de interpretar body().',
    mistake: 'Um status 404 pode chegar como resposta normal. Trate separadamente erro HTTP e exceção de transporte.',
    imports: 'import java.net.URI;\nimport java.net.http.*;\nimport java.time.Duration;',
    body: `var req = HttpRequest.newBuilder(URI.create("http://localhost:8080/sessoes"))
    .timeout(Duration.ofSeconds(3))
    .header("Accept", "application/json")
    .GET().build();
System.out.println(req.method() + " " + req.uri().getPath());`, output: 'GET /sessoes',
    exercise: 'Prepare um POST com o JSON {"minutos":30} no lugar do GET.',
    solution: 'Substitua .GET() por .header("Content-Type", "application/json").POST(HttpRequest.BodyPublishers.ofString("{\\"minutos\\":30}")). A saída passa a POST /sessoes.',
    api: 'java.net.http/java/net/http/HttpClient', question: 'Qual resposta sinaliza criação?', context: 'POST /sessoes',
    answers: [['201', 'O recurso foi criado.'], ['404', 'O recurso procurado não foi encontrado.'], ['400', 'O pedido foi rejeitado por erro do cliente.']], correct: 'a',
  }),
  lab(2, {
    extraExamples: [jdbcExample],
    slug: 'jdbc', title: 'SQL, JDBC, parâmetros e transações',
    goal: 'Entenda como uma gravação pode ser confirmada ou desfeita antes de usar JPA.',
    analogy: 'Ao transferir dinheiro, o débito e o crédito precisam valer juntos. commit confirma as duas mudanças. Se a segunda falhar antes da confirmação, rollback desfaz a primeira na mesma transação.',
    terms: [['Driver', 'Adaptador JDBC para um banco específico.'], ['Transação', 'Unidade de trabalho confirmada ou desfeita em conjunto.'], ['Cursor', 'Posição atual no resultado da consulta.']],
    focus: 'Operações SQL e parâmetros',
    theory: 'Uma tabela tem linhas e colunas. Uma chave primária identifica uma linha. SELECT consulta, INSERT inclui, UPDATE altera e DELETE remove. JDBC usa Connection, PreparedStatement e ResultSet. Com autoCommit desativado, use commit após validar todas as alterações ou rollback se alguma falhar. O isolamento define o que transações concorrentes podem observar.',
    trace: 'O programa usa o conjunto de linhas desconectado do JDK para exercitar o cursor sem driver. O cursor começa antes da primeira linha. next avança e indica se há dados. No projeto Maven da aula de testes, execute o exemplo adicional com H2 para experimentar a transação real.',
    mistake: 'Use parâmetros ? para valores externos. Os índices de colunas e parâmetros JDBC começam em 1.',
    imports: 'import javax.sql.rowset.*;\nimport java.sql.Types;',
    body: `var meta = new RowSetMetaDataImpl();
meta.setColumnCount(1);
meta.setColumnName(1, "minutos");
meta.setColumnType(1, Types.INTEGER);
try (var linhas = RowSetProvider.newFactory().createCachedRowSet()) {
    linhas.setMetaData(meta);
    linhas.moveToInsertRow();
    linhas.updateInt(1, 25);
    linhas.insertRow();
    linhas.moveToCurrentRow();
    linhas.beforeFirst();
    while (linhas.next()) System.out.println(linhas.getInt("minutos"));
}`, output: '25',
    exercise: 'Na transação com H2, substitua commit por rollback. Verifique a contagem depois da transação.',
    solution: 'A tabela foi criada antes de desativar autoCommit. Ela permanece disponível. A contagem passa de 1 para 0.',
    api: 'java.sql/java/sql/Connection', question: 'Como obter a primeira linha de um ResultSet?', context: 'var rs = consulta.executeQuery();',
    answers: [['rs.getInt(0)', 'Zero não é índice de coluna válido.'], ['if (rs.next()) ...', 'Avança e protege a consulta vazia.'], ['rs.close()', 'Isso encerra o acesso.']], correct: 'b',
  }),
];

export const advanced = [
  lab(3, {
    slug: 'reflexao', title: 'Anotações, reflexão e descoberta de metadados',
    goal: 'Descubra em execução como uma biblioteca encontra métodos anotados.',
    analogy: 'Uma anotação é uma etiqueta. Outro código precisa lê-la para dar sentido a ela.',
    terms: [['Retention', 'Até quando o metadado permanece disponível.'], ['Target', 'Locais em que a anotação pode aparecer.'], ['Reflexão', 'Inspeção de tipos e membros em execução.']],
    focus: 'Por quanto tempo uma anotação existe?',
    theory: 'Declare metadados com @interface. SOURCE serve ao compilador, CLASS preserva o registro no bytecode e RUNTIME permite leitura reflexiva. Class representa um tipo em execução. getDeclaredMethods lista métodos declarados ali, inclusive privados, sem garantir ordem. getMethods inclui públicos herdados.',
    trace: 'Main.class obtém o descritor da classe. O laço busca a anotação Rota em cada método. Só listar possui a etiqueta, então apenas um caminho é exibido. Um framework pode construir um índice de rotas desse modo na inicialização.',
    mistake: 'Não permita que texto externo escolha livremente classes ou métodos para invocação.',
    imports: 'import java.lang.annotation.*;',
    members: `@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.METHOD)
@interface Rota { String value(); }

@Rota("/sessoes")
static void listar() {}`,
    body: `for (var metodo : Main.class.getDeclaredMethods()) {
    Rota rota = metodo.getAnnotation(Rota.class);
    if (rota != null) System.out.println(rota.value());
}`, output: '/sessoes',
    exercise: 'Mude a retenção para CLASS e tente recuperar a anotação novamente.',
    solution: 'Nenhuma linha é impressa. Restaure RUNTIME e use metodo.getName() para obter listar.',
    api: 'java.base/java/lang/reflect/Method', question: 'O que impede aplicar @Rota a uma classe?', context: '@Target(ElementType.METHOD)',
    answers: [['Retention', 'Define duração.'], ['O nome Rota', 'O nome não determina o alvo.'], ['Target', 'O compilador só aceita a anotação em métodos.']], correct: 'c',
  }),
  lab(3, {
    slug: 'concorrencia', title: 'Threads, visibilidade, atomicidade e sincronização',
    goal: 'Atualize um contador compartilhado sem perder incrementos.',
    analogy: 'Duas pessoas leem o mesmo placar antes de escrever. Uma atualização pode apagar a outra.',
    terms: [['Condição de corrida', 'O resultado depende da ordem de execução concorrente.'], ['Atomicidade', 'Uma operação é observada como uma única mudança.'], ['Monitor', 'Mecanismo de exclusão usado por synchronized.']],
    focus: 'O que start e join garantem?',
    theory: 'Concorrência permite tarefas em andamento no mesmo intervalo. Paralelismo executa trabalho simultâneo. start inicia uma thread, join aguarda seu fim e torna visíveis suas ações. volatile fornece visibilidade, mas n++ ainda lê, soma e grava em passos separados. AtomicInteger oferece uma atualização indivisível. Para invariantes com vários campos use synchronized no mesmo monitor em todos os acessos.',
    trace: 'Runnable descreve a tarefa. As duas threads compartilham o contador e executam mil incrementos cada. A ordem varia, o total após os dois join é previsível. Se precisar travar dois objetos, mantenha uma ordem única de aquisição para evitar espera circular (deadlock).',
    mistake: 'Thread.sleep não estabelece a conclusão de outra tarefa. Use join ou Future.get.',
    imports: 'import java.util.concurrent.atomic.AtomicInteger;',
    body: `var total = new AtomicInteger();
Runnable trabalho = () -> {
    for (int i = 0; i < 1000; i++) total.incrementAndGet();
};
Thread a = Thread.ofPlatform().start(trabalho);
Thread b = Thread.ofPlatform().start(trabalho);
a.join();
b.join();
System.out.println(total.get());`, output: '2000',
    exercise: 'Adicione uma terceira thread e depois tente uma versão com int[] e total[0]++.',
    solution: 'Após três join a versão atômica imprime 3000. Um resultado correto ocasional na segunda versão não prova ausência de corrida.',
    api: 'java.base/java/util/concurrent/atomic/AtomicInteger', question: 'Que operação protege o incremento inteiro?', context: 'AtomicInteger n = new AtomicInteger();',
    answers: [['n.incrementAndGet()', 'A atualização é atômica.'], ['n.set(n.get() + 1)', 'A leitura e a escrita são independentes.'], ['Thread.yield()', 'Só sugere uma mudança de escalonamento.']], correct: 'a',
  }),
  lab(3, {
    slug: 'executores', title: 'Executores, Future, interrupção e limites de carga',
    goal: 'Distribua trabalho em threads virtuais limitando o uso simultâneo de recursos.',
    analogy: 'Numa padaria, você entrega o pedido e recebe uma senha. Pode fazer outra coisa enquanto espera. O executor organiza o trabalho e o Future é a senha com que você consulta o resultado.',
    terms: [['Semáforo', 'Controla quantas permissões podem estar em uso.'], ['Future', 'Representa o resultado futuro de uma tarefa.'], ['Executor', 'Componente que recebe e executa tarefas.']],
    focus: 'Como recuperar o resultado de uma tarefa',
    theory: 'submit aceita um Callable que pode devolver um valor ou lançar exceção. get espera o resultado e encapsula falhas em ExecutionException. Com prazo, pode lançar TimeoutException. cancel(true) solicita interrupção cooperativa. Se capturar InterruptedException sem propagá-la, restaure o sinal com Thread.currentThread().interrupt() e encerre o trabalho.',
    trace: 'Cada tarefa adquire uma permissão antes da operação e libera no finally. As tarefas são enviadas antes da espera. O executor é fechado na saída do try e aguarda as tarefas terminarem. Em produção também limite a fila de entrada e configure prazos de conexão e leitura.',
    mistake: 'Adquira a permissão antes do try que a libera. Se acquire falhar, liberar mesmo assim aumentaria o limite.',
    imports: 'import java.util.concurrent.*;',
    body: `var vagas = new Semaphore(2);
Callable<Integer> consulta = () -> {
    vagas.acquire();
    try {
        return 10;
    } finally {
        vagas.release();
    }
};
try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
    var a = pool.submit(consulta);
    var b = pool.submit(consulta);
    var c = pool.submit(consulta);
    System.out.println(a.get() + b.get() + c.get());
}`, output: '30',
    exercise: 'Troque o limite para um. Depois faça uma tarefa falhar e inspecione a causa no get.',
    solution: 'O total continua 30, com uma consulta por vez. Troque return 10; por throw new IllegalStateException("offline"); e examine getCause() na ExecutionException.',
    api: 'java.base/java/util/concurrent/ExecutorService', question: 'Quantas tarefas podem executar o trecho protegido juntas?', context: 'new Semaphore(2), três tarefas',
    answers: [['Três', 'Uma terá de esperar se as outras duas estiverem dentro.'], ['Até duas', 'Cada uma ocupa uma permissão.'], ['Sempre uma', 'Há duas permissões iniciais.']], correct: 'b',
  }),
  lab(3, {
    slug: 'jvm', title: 'JVM, coleta de lixo, JIT e diagnóstico com JFR',
    goal: 'Meça alocação e uso de memória antes de escolher parâmetros da JVM.',
    analogy: 'Duas pessoas guardam o endereço da mesma foto em álbuns diferentes. Apagar um dos endereços ainda deixa a foto acessível pelo outro. O coletor de lixo só pode liberar o objeto quando nenhum caminho forte o mantiver acessível.',
    terms: [['GC', 'Recupera memória de objetos que deixaram de ser alcançáveis.'], ['JIT', 'Compila código frequente em instruções nativas durante a execução.'], ['JFR', 'Java Flight Recorder, gravador de eventos da JVM.']],
    focus: 'Do bytecode à coleta de lixo',
    theory: 'A JVM carrega e verifica classes, interpreta bytecode e pode compilar trechos frequentes. Raízes como campos estáticos e referências em threads vivas mantêm objetos alcançáveis. Uma coleção estática sem limite pode reter dados indefinidamente. Além do heap há pilhas, metadados, buffers diretos e código compilado. Estouro de pilha por recursão profunda difere de esgotar heap.',
    trace: 'A lista retém 16 blocos de 64 KiB. clear remove referências, sem garantir coleta imediata. Compile com javac Main.java e execute java -Xmx64m -Xlog:gc -XX:StartFlightRecording=filename=aula.jfr,settings=profile Main. Leia jfr summary aula.jfr. Uma execução tão curta pode não disparar GC nem gerar amostras suficientes.',
    mistake: 'Não interprete uma execução fria como benchmark. Aqueça a JVM, repita e compare a mesma carga.',
    imports: 'import java.util.ArrayList;',
    body: `var cache = new ArrayList<byte[]>();
for (int i = 0; i < 16; i++) cache.add(new byte[65536]);
System.out.print(cache.size() + " ");
cache.clear();
System.out.println(cache.size());`, output: '16 0',
    exercise: 'Calcule os bytes de conteúdo antes de clear e explique por que o processo usa mais memória.',
    solution: '16 × 65536 = 1048576 bytes, ou 1 MiB. Faltam cabeçalhos, referências, a própria lista e a memória nativa da JVM.',
    api: 'java.base/java/lang/Runtime', question: 'O que -Xmx64m limita?', context: 'java -Xmx64m Main',
    answers: [['Todo o processo', 'Há memória nativa fora do heap.'], ['Cada pilha', 'A opção de pilha é -Xss.'], ['O máximo do heap', 'O processo pode consumir mais que esse teto.']], correct: 'c',
  }),
];
