import type { CodeExample } from '../../types/domain.ts';

interface Example {
  title: string;
  plan: string;
  code: string;
  output: string;
  check: string;
}

const examples: Record<string, Example> = {
  'ler-chamadas': {
    title: 'Verifique o prefixo de uma etiqueta',
    plan: 'Compare o texto original e o resultado da limpeza antes de procurar o prefixo.',
    code: `String rotulo = "  Java Web";
System.out.println(rotulo.startsWith("Java"));
System.out.println(rotulo.strip().startsWith("Java"));`,
    output: 'false\ntrue', check: 'Troque Java por java apenas no argumento. startsWith diferencia maiúsculas e minúsculas.',
  },
  'criar-metodos': {
    title: 'Aviso de meta sem valor de retorno',
    plan: 'Separe o trabalho de escrever uma frase do trabalho de calcular um número.',
    code: `static void avisar(String pessoa, int minutos) {
    System.out.println(pessoa + " estudou " + minutos + " min");
}
public static void main(String[] args) {
    avisar("Ana", 25);
    avisar("Bia", 40);
}`,
    output: 'Ana estudou 25 min\nBia estudou 40 min', check: 'Tente int n = avisar("Ana", 25);. O compilador recusa guardar um resultado void. Retire a atribuição para voltar a compilar.',
  },
  bibliotecas: {
    title: 'Uma ação para cada curso',
    plan: 'Observe em qual parte você define a ação e quem escolhe o próximo nome.',
    code: `var cursos = java.util.List.of("Java", "SQL", "JDBC");
cursos.forEach(nome -> System.out.println(nome));`,
    output: 'Java\nSQL\nJDBC', check: 'A lista controla o percurso. Se a ação precisar parar na primeira correspondência, considere um for com break.',
  },
  'primeiro-programa': {
    title: 'Imprima uma ficha em duas linhas',
    plan: 'Leia de cima para baixo. print escreve sem mudar de linha. println termina a linha depois de escrever o argumento. Tente prever onde ficará o texto Java.',
    code: `System.out.print("Curso: ");
System.out.println("Java");
System.out.println("Aula 1");`,
    output: 'Curso: Java\nAula 1',
    check: 'O espaço depois dos dois-pontos faz parte do texto. Se a primeira chamada for println, o resultado terá três linhas.',
  },
  polimorfismo: {
    title: 'Mostre a mesma duração em formatos diferentes',
    plan: 'Defina uma interface com uma única operação. Uma classe exibe minutos, a outra separa horas completas e minutos restantes. Guarde ambas no mesmo array para que o laço conheça apenas o contrato.',
    code: `interface Formato {
    String exibir(int minutos);
}
static class Curto implements Formato {
    public String exibir(int m) { return m + " min"; }
}
static class Relogio implements Formato {
    public String exibir(int m) {
        return m / 60 + " h " + m % 60 + " min";
    }
}
public static void main(String[] args) {
    Formato[] opcoes = {new Curto(), new Relogio()};
    for (Formato f : opcoes) System.out.println(f.exibir(95));
}`,
    output: '95 min\n1 h 35 min',
    check: 'A mesma expressão f.exibir(95) chama um método diferente em cada volta. Para 120, o resto da divisão por 60 é zero.',
  },
  generics: {
    title: 'Encontre o primeiro item sem perder o tipo',
    plan: 'O parâmetro T liga o tipo dos elementos ao resultado. Se não houver item, devolva Optional.empty(). Assim, o chamador escolhe a mensagem ou o valor de reserva.',
    code: `static <T> java.util.Optional<T> primeiro(java.util.List<T> itens) {
    if (itens.isEmpty()) return java.util.Optional.empty();
    return java.util.Optional.ofNullable(itens.get(0));
}
public static void main(String[] args) {
    var nomes = java.util.List.of("Ana", "Bia");
    var tempos = java.util.List.<Integer>of();
    System.out.println(primeiro(nomes).orElse("Visitante"));
    System.out.println(primeiro(tempos).orElse(0));
}`,
    output: 'Ana\n0',
    check: 'O compilador infere String no primeiro caso e Integer no segundo. Adicione 25 à segunda lista e confirme que o zero deixa de ser usado.',
  },
  algoritmos: {
    title: 'Ordene o placar e resolva empates',
    plan: 'Ordene da maior nota para a menor com reversed. Só depois acrescente o critério alfabético. A posição de reversed decide quais critérios serão invertidos.',
    code: `record Nota(String nome, int pontos) {}
var notas = new java.util.ArrayList<>(java.util.List.of(
    new Nota("Bia", 9), new Nota("Ivo", 7), new Nota("Ana", 9)));
notas.sort(java.util.Comparator.comparingInt(Nota::pontos)
    .reversed().thenComparing(Nota::nome));
for (Nota n : notas) System.out.println(n.nome() + " " + n.pontos());`,
    output: 'Ana 9\nBia 9\nIvo 7',
    check: 'Ana e Bia empataram com 9. O desempate coloca Ana primeiro. Mova reversed() para o fim e observe a inversão também dos nomes.',
  },
  datas: {
    title: 'Conte os minutos de uma sessão que atravessa a meia-noite',
    plan: 'Guarde o dia junto da hora. A diferença entre os dois horários inclui dez minutos do primeiro dia e quinze do segundo.',
    code: `var inicio = java.time.LocalDateTime.parse("2026-01-31T23:50");
var fim = java.time.LocalDateTime.parse("2026-02-01T00:15");
var tempo = java.time.Duration.between(inicio, fim);
System.out.println(tempo.toMinutes() + " minutos");
System.out.println(inicio.plus(tempo).equals(fim));`,
    output: '25 minutos\ntrue',
    check: 'A soma inversa recupera o fim. Para medir tempo real quando houver mudança de fuso ou de horário de verão, converta os horários para Instant antes de calcular a diferença.',
  },
  'projeto-cli': {
    title: 'Transforme totais em um relatório de metas',
    plan: 'Receba o mapa já agregado pelo diário. Imprima as disciplinas em ordem alfabética e calcule quanto falta para 60 minutos. Limite o resultado inferior a zero com Math.max.',
    code: `var totais = new java.util.TreeMap<String, Long>();
totais.put("SQL", 75L);
totais.put("Java", 35L);
for (var par : totais.entrySet()) {
    long falta = Math.max(0L, 60L - par.getValue());
    System.out.println(par.getKey() + ": faltam " + falta + " min");
}`,
    output: 'Java: faltam 25 min\nSQL: faltam 0 min',
    check: 'A diferença para SQL seria -15. O limite evita mostrar minutos negativos. No projeto anterior, reaproveite só o laço depois de preencher totais.',
  },
  pacotes: {
    title: 'Descubra de onde vêm as classes',
    plan: 'Compare o pacote com o módulo que contém uma classe. O nome completo distingue classes de mesmo nome simples em bibliotecas diferentes.',
    code: `System.out.println(java.util.Date.class.getName());
System.out.println(java.sql.Date.class.getName());
System.out.println(java.sql.Date.class.getModule().getName());`,
    output: 'java.util.Date\njava.sql.Date\njava.sql',
    check: 'As duas classes se chamam Date. Ao escrever um módulo nomeado que usa a segunda, declare requires java.sql; em module-info.java.',
  },
  testes: {
    title: 'Escreva um teste para cada fronteira',
    plan: 'Cada posição de entrada corresponde à mesma posição em esperado. Lance AssertionError com o valor que causou a divergência. O programa termina no primeiro caso errado.',
    code: `int[] entrada = {0, 1, 999, 1000};
boolean[] esperado = {false, true, true, false};
for (int i = 0; i < entrada.length; i++) {
    int n = entrada[i];
    boolean obtido = n >= 1 && n <= 999;
    if (obtido != esperado[i]) throw new AssertionError("Falhou: " + n);
    System.out.println("OK " + n);
}`,
    output: 'OK 0\nOK 1\nOK 999\nOK 1000',
    check: 'Troque <= por <. O caso 999 falha. OK 1000 significa que a regra rejeitou esse número como previsto.',
  },
  http: {
    title: 'Inspecione o que entra em uma requisição',
    plan: 'Crie uma mensagem POST sem abrir uma conexão. A URI guarda a rota. O cabeçalho declara o tipo do corpo e o publicador fornece os bytes UTF-8. Este programa só monta e lê o pedido.',
    code: `String json = "{\\"minutos\\":30}";
var pedido = java.net.http.HttpRequest.newBuilder(
        java.net.URI.create("http://localhost:8080/sessoes"))
    .header("Content-Type", "application/json")
    .POST(java.net.http.HttpRequest.BodyPublishers.ofString(json)).build();
System.out.println(pedido.method() + " " + pedido.uri().getPath());
System.out.println(pedido.headers().firstValue("Content-Type").orElseThrow());
System.out.println(json);`,
    output: 'POST /sessoes\napplication/json\n{"minutos":30}',
    check: 'Não há código 201 na saída porque não chamamos HttpClient.send. No módulo de integração, compare as três linhas com o pedido real feito pela tela.',
  },
  jdbc: {
    title: 'Diferencie uma duração zero de um valor SQL NULL',
    plan: 'Simule o resultado de uma consulta com uma coluna inteira sem valor. getInt devolve zero nesse caso. Consulte wasNull logo depois de ler a coluna para decidir como mostrá-la.',
    code: `var meta = new javax.sql.rowset.RowSetMetaDataImpl();
meta.setColumnCount(1);
meta.setColumnName(1, "tempo");
meta.setColumnType(1, java.sql.Types.INTEGER);
try (var rs = javax.sql.rowset.RowSetProvider.newFactory().createCachedRowSet()) {
    rs.setMetaData(meta);
    rs.moveToInsertRow();
    rs.updateNull(1);
    rs.insertRow();
    rs.moveToCurrentRow();
    rs.beforeFirst();
    if (rs.next()) {
        int n = rs.getInt(1);
        boolean vazio = rs.wasNull();
        System.out.println(n);
        System.out.println(vazio ? "Sem registro" : n + " min");
    }
}`,
    output: '0\nSem registro',
    check: 'Troque updateNull(1) por updateInt(1, 0). A primeira linha permanece igual, mas a segunda vira 0 min. O método wasNull descreve a última coluna lida.',
  },
  reflexao: {
    title: 'Liste os campos de uma resposta',
    plan: 'Declare um record que representa os dados enviados à tela. Leia o nome e o tipo dos componentes na ordem da declaração, sem instanciar o record.',
    code: `record Saida(long id, int minutos) {}
for (var campo : Saida.class.getRecordComponents()) {
    System.out.println(campo.getName() + " -> " + campo.getType().getSimpleName());
}`,
    output: 'id -> long\nminutos -> int',
    check: 'Adicione String curso como terceiro componente. A saída ganha uma linha sem alterar o laço. Os nomes são metadados, não os valores de uma sessão.',
  },
  concorrencia: {
    title: 'Aguarde dois resultados sem depender da ordem das threads',
    plan: 'Cada tarefa escreve em uma posição diferente. A thread principal espera pelas duas com join e só então soma os resultados. Nenhum contador é atualizado em conjunto.',
    code: `int[] resultados = new int[2];
Thread a = Thread.startVirtualThread(() -> resultados[0] = 20);
Thread b = Thread.startVirtualThread(() -> resultados[1] = 15);
a.join();
b.join();
System.out.println(java.util.Arrays.toString(resultados));
System.out.println(resultados[0] + resultados[1]);`,
    output: '[20, 15]\n35',
    check: 'Inverta a ordem dos dois join. A soma permanece 35. Sem esperar, a leitura poderia ocorrer antes das escritas.',
  },
  jvm: {
    title: 'Observe como uma referência mantém um objeto acessível',
    plan: 'Guarde o mesmo array em duas listas e remova a referência da primeira. A segunda continua apontando para o bloco. Observe os tamanhos e o conteúdo antes de liberar a última referência.',
    code: `var cache = new java.util.ArrayList<byte[]>();
cache.add(new byte[1024]);
var copia = new java.util.ArrayList<>(cache);
cache.clear();
System.out.println(cache.size());
System.out.println(copia.get(0).length);
copia.clear();
System.out.println(copia.size());`,
    output: '0\n1024\n0',
    check: 'A cópia é superficial. Depois do primeiro clear a outra lista ainda alcança o array. O último zero informa o tamanho da lista, sem dizer quando o coletor recuperará a memória.',
  },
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
