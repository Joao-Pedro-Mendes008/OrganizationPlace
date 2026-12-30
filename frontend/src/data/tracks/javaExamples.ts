import type { CodeExample } from '../../types/domain.ts';

interface Example {
  title: string;
  plan: string;
  code: string;
  output: string;
  check: string;
}

const examples: Record<string, Example> = {
  variaveis: {
    title: 'Divida uma compra em parcelas',
    plan: 'Defina a unidade antes de calcular. Use centavos inteiros. Divida 1000 em três parcelas e coloque o resto na última para preservar o total.',
    code: `int centavos = 1000;
int parcelas = 3;
int base = centavos / parcelas;
int ultima = base + centavos % parcelas;
System.out.println(base + " " + base + " " + ultima);`,
    output: '333 333 334',
    check: 'Some os três valores e confira 1000. Troque o total por 999. Agora o resto é zero e as três parcelas devem ser iguais.',
  },
  entrada: {
    title: 'Normalize uma resposta do terminal',
    plan: 'Separe leitura, limpeza e decisão. A entrada de teste tem espaços e maiúsculas. Compare o conteúdo ignorando a caixa e trate também uma resposta desconhecida.',
    code: `var leitor = new java.util.Scanner("  SIM  ");
String resposta = leitor.nextLine().strip();
if ("sim".equalsIgnoreCase(resposta)) {
    System.out.println("Confirmado");
} else if ("não".equalsIgnoreCase(resposta)) {
    System.out.println("Cancelado");
} else {
    System.out.println("Responda sim ou não");
}`,
    output: 'Confirmado',
    check: 'Experimente somente espaços. O resultado deve pedir outra resposta. Depois use System.in no lugar do texto de teste.',
  },
  lacos: {
    title: 'Encontre a maior sequência de estudos',
    plan: 'Desenhe duas colunas no papel. A sequência atual volta a zero no dia de pausa. O recorde muda apenas se a sequência atual o ultrapassar.',
    code: `int[] dias = {10, 20, 0, 5, 15, 10, 0};
int atual = 0;
int maior = 0;
for (int minutos : dias) {
    if (minutos > 0) atual++;
    else atual = 0;
    if (atual > maior) maior = atual;
}
System.out.println(maior);`,
    output: '3',
    check: 'A coluna atual deve ser 1, 2, 0, 1, 2, 3, 0. A coluna maior termina em 3. Teste um vetor vazio e confira zero.',
  },
  metodos: {
    title: 'Transforme uma regra em função',
    plan: 'Comece pelo contrato. A entrada é um inteiro. O retorno diz se os minutos estão entre 1 e 999. Primeiro escreva os quatro casos de fronteira e só depois implemente a condição.',
    code: `static boolean aceita(int minutos) {
    return minutos >= 1 && minutos <= 999;
}

public static void main(String[] args) {
    for (int valor : new int[]{0, 1, 999, 1000}) {
        System.out.println(valor + " -> " + aceita(valor));
    }
}`,
    output: '0 -> false\n1 -> true\n999 -> true\n1000 -> false',
    check: 'Troque && por ||. Agora até zero passa, pois satisfaz o segundo teste. Desfaça a alteração. A API do diário usará a mesma regra.',
  },
  classes: {
    title: 'Separe o estado de dois alunos',
    plan: 'Crie um objeto para cada aluno. O construtor padrão inicia o campo inteiro em zero. Atualize um aluno por vez e confirme que as durações não se misturam.',
    code: `static class Diario {
    private int total;
    void registrar(int minutos) {
        if (minutos >= 1 && minutos <= 999) total += minutos;
    }
    int total() { return total; }
}

public static void main(String[] args) {
    Diario ana = new Diario();
    Diario bia = new Diario();
    ana.registrar(15);
    ana.registrar(20);
    bia.registrar(10);
    System.out.println(ana.total() + " / " + bia.total());
}`,
    output: '35 / 10',
    check: 'Troque Diario bia = new Diario() por Diario bia = ana. As duas referências passam a apontar para o mesmo objeto e ambas mostram 45.',
  },
  colecoes: {
    title: 'Construa um índice de sessões por id',
    plan: 'Associe cada id à duração. Verifique no retorno de putIfAbsent se o id já existia. Por fim consulte uma chave desconhecida sem confundir ausência com uma duração válida.',
    code: `var minutos = new java.util.HashMap<Long, Integer>();
minutos.put(7L, 30);
Integer anterior = minutos.putIfAbsent(7L, 45);
System.out.println(anterior + " / " + minutos.get(7L));
System.out.println(minutos.containsKey(8L));`,
    output: '30 / 30\nfalse',
    check: 'Troque putIfAbsent por put. O valor anterior ainda é 30, mas o atual passa a 45. Esse comportamento lembra a diferença entre criar e atualizar.',
  },
  erros: {
    title: 'Localize a linha que falhou',
    plan: 'Numere cada entrada e capture somente a falha de conversão. O relatório precisa identificar a linha rejeitada e continuar somando as válidas.',
    code: `String[] linhas = {"15", "abc", "20"};
int total = 0;
for (int i = 0; i < linhas.length; i++) {
    try {
        total += Integer.parseInt(linhas[i]);
    } catch (NumberFormatException erro) {
        System.out.println("Linha inválida: " + (i + 1));
    }
}
System.out.println("Total: " + total);`,
    output: 'Linha inválida: 2\nTotal: 35',
    check: 'O índice usado pelo código começa em zero. O número da linha para a pessoa começa em um. Retire o + 1 para observar a diferença.',
  },
  lambdas: {
    title: 'Refatore um laço sem mudar o resultado',
    plan: 'Escreva primeiro um laço que descarta durações inválidas. Em seguida, represente a mesma condição em filter, converta Integer em int e reduza com sum. Compare as duas respostas.',
    code: `var dados = java.util.List.of(15, 0, 30, 1000);
int manual = 0;
for (int n : dados) {
    if (n >= 1 && n <= 999) manual += n;
}
int funcional = dados.stream()
    .filter(n -> n >= 1 && n <= 999)
    .mapToInt(Integer::intValue)
    .sum();
if (manual != funcional) throw new AssertionError("Divergência");
System.out.println(funcional);`,
    output: '45',
    check: 'Adicione 999 e confira 1044. Se uma versão usar < 999, a comparação detecta o erro.',
  },
  arquivos: {
    title: 'Retome o diário depois de gravar',
    plan: 'Crie um arquivo temporário, grave a primeira linha, acrescente outra sem apagar a anterior e abra o arquivo novamente. Leia só depois de concluir as duas escritas.',
    code: `var arquivo = java.nio.file.Files.createTempFile("diario", ".txt");
try {
    java.nio.file.Files.write(arquivo, java.util.List.of("Java,30"));
    java.nio.file.Files.write(arquivo, java.util.List.of("SQL,15"),
        java.nio.file.StandardOpenOption.APPEND);
    System.out.println(java.nio.file.Files.readAllLines(arquivo));
} finally {
    java.nio.file.Files.deleteIfExists(arquivo);
}`,
    output: '[Java,30, SQL,15]',
    check: 'Sem a opção APPEND na segunda escrita, resta apenas SQL,15. O finally remove o arquivo temporário ao terminar o exemplo.',
  },
  executores: {
    title: 'Acompanhe o resultado de duas tarefas',
    plan: 'Dispare duas consultas simuladas antes de esperar. Declare que a soma depende dos dois resultados. O executor é fechado no fim do bloco.',
    code: `try (var executor = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {
    var javaCurso = java.util.concurrent.CompletableFuture.supplyAsync(() -> 30, executor);
    var sqlCurso = java.util.concurrent.CompletableFuture.supplyAsync(() -> 15, executor);
    var soma = javaCurso.thenCombine(sqlCurso, Integer::sum);
    System.out.println(soma.get(2, java.util.concurrent.TimeUnit.SECONDS));
}`,
    output: '45',
    check: 'Substitua a segunda expressão por () -> Integer.parseInt("x"). A soma não ocorre e get lança ExecutionException. Examine a causa para achar a conversão inválida.',
  },
};

export function extraJavaExample(slug: string): CodeExample[] {
  const example = examples[slug];
  if (!example) return [];
  const members = example.code.includes('public static void main')
    ? example.code
    : 'public static void main(String[] args) throws Exception {\n' +
      example.code.split('\n').map(line => '    ' + line).join('\n') + '\n}';
  return [{
    id: 'java-' + slug + '-extra', title: example.title, language: 'java',
    description: example.plan + ' Substitua o conteúdo de Main.java e rode java Main.java.',
    code: 'public class Main {\n' + members.split('\n').map(line => line ? '    ' + line : '').join('\n') + '\n}',
    expectedOutput: example.output, securityTip: example.check,
  }];
}
