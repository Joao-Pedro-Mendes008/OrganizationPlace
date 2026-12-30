import type { CodeExample } from '../../types/domain.ts';

function experiment(title: string, body: string, expectedOutput: string, steps: string[], usage: string) {
  return { title, body, expectedOutput, steps, usage };
}

const experiments: Record<string, ReturnType<typeof experiment>> = {
  variaveis: experiment(
    'Distribua os minutos de uma oficina',
    `int minutos = 77;
int blocos = 3;
System.out.println(minutos / blocos);
System.out.println(minutos % blocos);
System.out.println((double) minutos / blocos);`,
    '25\n2\n25.666666666666668',
    [
      'A divisão inteira reserva 25 minutos por bloco. O resto mede os 2 minutos que ainda precisam de uma decisão.',
      'O trecho (double) converte o primeiro operando antes da divisão. O decimal periódico aparece aproximado. O valor original de minutos permanece inteiro.',
    ],
    'Para distribuir todo o tempo em minutos inteiros, dê um minuto extra a cada um dos dois primeiros blocos. O resultado será 26, 26 e 25.',
  ),
  'ler-chamadas': experiment(
    'Compare o que o usuário digitou',
    `String resposta = "  SIM ";
boolean aceita = resposta.strip().equalsIgnoreCase("sim");
System.out.println(aceita);
System.out.println(resposta.length());`,
    'true\n6',
    [
      'strip entrega SIM, sem os espaços das pontas. equalsIgnoreCase compara as letras ignorando diferenças entre maiúsculas e minúsculas.',
      'A referência resposta continua ligada ao texto de seis caracteres. Contamos dois espaços antes, três letras e um espaço depois.',
    ],
    'Use em respostas curtas de menu. Experimente uma entrada só com espaços e observe que a comparação passa a devolver false.',
  ),
  lacos: experiment(
    'Some semanas incompletas',
    `int[][] semanas = {{20, 10}, {}, {15}};
for (int[] dias : semanas) {
    int total = 0;
    for (int dia : dias) {
        total += dia;
    }
    System.out.println(total);
}`,
    '30\n0\n15',
    [
      'O laço externo entrega um vetor por vez. Declarar total dentro dele reinicia a soma a cada semana.',
      'A segunda semana existe, mas não tem dias registrados. O laço interno executa zero vezes. O println ainda imprime o total inicial.',
    ],
    'Use quando uma semana sem dados também deve ocupar uma linha do relatório. Mova total para antes do primeiro laço para observar a soma acumulada.',
  ),
  '01-sintaxe-tipos-memoria': experiment(
    'Confira dois preços importados',
    `var caixa = new java.math.BigDecimal("2.00");
var arquivo = new java.math.BigDecimal("2.0");
System.out.println(caixa.equals(arquivo));
System.out.println(caixa.compareTo(arquivo));
System.out.println(caixa.add(arquivo).toPlainString());`,
    'false\n0\n4.00',
    [
      'var deixa o compilador inferir BigDecimal pelo lado direito. Os textos mantêm escalas de duas e uma casa, o que explica o false.',
      'compareTo retorna zero para a mesma grandeza. add conserva a maior escala dos dois valores nesta soma exata e toPlainString exibe a escrita decimal.',
    ],
    'Em conciliação de preços, verifique a igualdade numérica. Se o contrato do arquivo exigir duas casas, valide a escala separadamente.',
  ),
  colecoes: experiment(
    'Remova por índice ou por valor',
    `var notas = new ArrayList<>(List.of(8, 4, 8));
System.out.println(notas.remove(1));
System.out.println(notas.remove(Integer.valueOf(8)));
System.out.println(notas);`,
    '4\ntrue\n[8]',
    [
      'A cópia em ArrayList permite alterações. O número 1 seleciona a versão que recebe o índice e devolve o elemento retirado.',
      'Integer.valueOf fornece um objeto. A outra versão procura a primeira ocorrência do valor, devolve true e mantém o segundo 8.',
    ],
    'Ao excluir uma matrícula numérica selecionada pela pessoa, confirme se recebeu uma posição ou o próprio identificador.',
  ),
  generics: experiment(
    'Escreva um método que preserva o tipo',
    `class Consulta {
    static <T> T primeiro(List<T> dados) {
        return dados.getFirst();
    }
}
String nome = Consulta.primeiro(List.of("Bia", "Lia"));
Integer nota = Consulta.primeiro(List.of(8, 9));
System.out.println(nome.toUpperCase(Locale.ROOT));
System.out.println(nota + 1);`,
    'BIA\n9',
    [
      'Consulta é uma classe local. O método declara T antes do retorno. getFirst, disponível em List no Java 21, entrega o elemento inicial.',
      'Na primeira chamada T representa String e permite converter para maiúsculas com uma regra independente do idioma do computador. Na segunda representa Integer e a soma usa o inteiro contido no objeto.',
      'Uma lista vazia provoca NoSuchElementException. Experimente verificar isEmpty antes da chamada e definir uma mensagem para esse caso.',
    ],
    'Escolha um parâmetro de tipo quando o tipo de saída depende da entrada. Retornar Object obrigaria quem chama a descobrir o tipo novamente.',
  ),
  lambdas: experiment(
    'Procure a primeira sala disponível',
    `var salas = List.of("  ", " B12 ", "C10");
var livre = salas.stream()
    .map(String::strip)
    .filter(s -> !s.isEmpty())
    .findFirst();
System.out.println(livre.orElse("Sem sala"));`,
    'B12',
    [
      'map aplica strip a cada texto solicitado. O primeiro vira vazio. O sinal ! inverte a resposta de isEmpty e o filtro descarta esse texto.',
      'O segundo vira B12 e encerra a procura. Para testar a alternativa, deixe apenas o primeiro texto na lista.',
    ],
    'Prefira findFirst quando a ordem indica prioridade. Para montar todas as opções da tela, reúna os resultados com toList.',
  ),
  algoritmos: experiment(
    'Encontre a posição de inserção',
    `int[] tempos = {10, 20, 40};
int resultado = Arrays.binarySearch(tempos, 30);
System.out.println(resultado);
if (resultado < 0) {
    System.out.println(-resultado - 1);
}`,
    '-3\n2',
    [
      'O vetor já está ordenado. O 30 não aparece e deveria entrar antes de 40, no índice 2.',
      'Quando não encontra o alvo, binarySearch devolve o negativo da posição de inserção menos um. A expressão -resultado - 1 desfaz essa codificação.',
    ],
    'Use o sinal para decidir se encontrou o alvo. O índice calculado indica onde inserir e não modifica o tamanho fixo do vetor.',
  ),
  datas: experiment(
    'Confira a virada do dia',
    `var hora = java.time.Instant.parse("2025-05-10T02:00:00Z");
var zona = java.time.ZoneId.of("America/Sao_Paulo");
System.out.println(hora.atZone(zona).toLocalDate());
System.out.println(hora.atZone(zona).toLocalTime());`,
    '2025-05-09\n23:00',
    [
      'Z indica deslocamento zero em relação a UTC. atZone consulta as regras vigentes naquela data para o fuso escolhido.',
      'Em São Paulo o relógio estava três horas atrás de UTC. A subtração atravessa a meia-noite e altera também a data.',
    ],
    'Agrupe os estudos pelo dia da região do aluno. Mude a zona para UTC e compare os dois campos impressos.',
  ),
  concorrencia: experiment(
    'Espere o encerramento de duas tarefas',
    `var total = new java.util.concurrent.atomic.AtomicInteger();
Runnable registrar = () -> {
    for (int i = 0; i < 500; i++) total.incrementAndGet();
};
Thread a = Thread.startVirtualThread(registrar);
Thread b = Thread.startVirtualThread(registrar);
a.join();
b.join();
System.out.println(total.get());`,
    '1000',
    [
      'As duas threads executam a mesma tarefa e compartilham o contador. Cada incremento é uma operação atômica, portanto nenhum incremento substitui o outro.',
      'join espera a thread correspondente terminar. Só após ambas terminarem o programa lê o total. A ordem das execuções pode variar.',
    ],
    'Use um contador atômico para uma única contagem independente. Se o total controlar também um limite de vagas, proteja a decisão e a reserva como uma operação.',
  ),
};

export function extraExperiment(id: string): CodeExample | undefined {
  const ex = experiments[id.slice(5)];
  if (!ex) return;
  return {
    id: id + '-experimento',
    language: 'java',
    title: ex.title,
    description:
      'Antes de executar, anote sua previsão. Salve em Main.java e rode java Main.java com o JDK 21.',
    code:
      'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n' +
      ex.body
        .split('\n')
        .map((line) => '        ' + line)
        .join('\n') +
      '\n    }\n}',
    expectedOutput: ex.expectedOutput,
    explanationSteps: ex.steps,
    usage: ex.usage,
  };
}
