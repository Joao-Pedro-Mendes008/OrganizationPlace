import type { CodeExample, Lesson, TrackModule } from '../../types/domain.ts';
import type { LessonPrimer } from '../primers.ts';
import { backendChallenge, localCors } from './javaBackendChallenge.ts';

const form = `import React, { useState } from 'react';
import { Button, Text, TextInput, View } from 'react-native';

export default function App() {
  const [texto, setTexto] = useState('');
  const valido = /^[1-9][0-9]{0,2}$/.test(texto);
  return (
    <View style={{ padding: 40, gap: 12 }}>
      <Text>Minutos de estudo</Text>
      <TextInput accessibilityLabel="Minutos" keyboardType="number-pad"
        value={texto} onChangeText={setTexto} placeholder="30" />
      <Text>{valido ? JSON.stringify({ minutos: Number(texto) }) : 'Use 1 a 999'}</Text>
      <Button title="Limpar" onPress={() => setTexto('')} />
    </View>
  );
}`;

const api = `export type Sessao = { id: number; minutos: number };
const url = 'http://127.0.0.1:8080/sessoes';

function ehSessao(valor: unknown): valor is Sessao {
  return typeof valor === 'object' && valor !== null
    && 'id' in valor && typeof valor.id === 'number'
    && 'minutos' in valor && typeof valor.minutos === 'number';
}

async function enviar(opcoes: RequestInit): Promise<unknown> {
  const controle = new AbortController();
  const timer = setTimeout(() => controle.abort(), 8000);
  try {
    const resposta = await fetch(url, { ...opcoes, signal: controle.signal });
    if (!resposta.ok) {
      throw new Error(resposta.status === 400
        ? 'Confira os minutos.' : 'Falha HTTP ' + resposta.status);
    }
    return await resposta.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function salvar(minutos: number): Promise<Sessao> {
  const dado = await enviar({
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ minutos })
  });
  if (!ehSessao(dado)) throw new Error('Sessão inesperada');
  return dado;
}

export async function listar(): Promise<Sessao[]> {
  const dados = await enviar({ method: 'GET', headers: { Accept: 'application/json' } });
  if (!Array.isArray(dados) || !dados.every(ehSessao))
    throw new Error('Lista inesperada');
  return dados;
}`;

const app = `import React, { useState } from 'react';
import { Button, FlatList, Text, TextInput, View } from 'react-native';
import { listar, salvar, type Sessao } from './api';

export default function App() {
  const [texto, setTexto] = useState('');
  const [itens, setItens] = useState<Sessao[]>([]);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState('Toque em Atualizar para buscar as sessões.');
  const valido = /^[1-9][0-9]{0,2}$/.test(texto);

  async function executar(acao: 'salvar' | 'listar') {
    if (ocupado || (acao === 'salvar' && !valido)) return;
    setOcupado(true);
    setAviso('Aguarde…');
    let gravou = false;
    try {
      if (acao === 'salvar') {
        await salvar(Number(texto));
        gravou = true;
        setTexto('');
      }
      const dados = await listar();
      setItens(dados);
      setAviso(dados.length + ' sessão(ões) no banco');
    } catch (erro) {
      const motivo = erro instanceof Error ? erro.message : 'Falha de rede';
      setAviso((gravou ? 'Salvo. Falha ao atualizar. ' : '') +
        motivo + ' Atualize antes de reenviar.');
    } finally {
      setOcupado(false);
    }
  }

  return (
    <View style={{ flex: 1, padding: 40, gap: 12 }}>
      <Text>Diário de estudos</Text>
      <TextInput accessibilityLabel="Minutos" placeholder="1 a 999 minutos"
        keyboardType="number-pad" editable={!ocupado}
        value={texto} onChangeText={setTexto} />
      <Button title="Salvar" disabled={!valido || ocupado}
        onPress={() => executar('salvar')} />
      <Button title="Atualizar" disabled={ocupado}
        onPress={() => executar('listar')} />
      <Text accessibilityLiveRegion="polite">{aviso}</Text>
      <FlatList data={itens} keyExtractor={item => String(item.id)}
        renderItem={({ item }) => <Text>#{item.id} • {item.minutos} min</Text>} />
    </View>
  );
}`;

type Option = [text: string, explanation: string];
interface MobileLesson {
  slug: string;
  title: string;
  goal: string;
  analogy: string;
  terms: [string, string][];
  mistake: string;
  steps: [string, string, string][];
  examples: CodeExample[];
  exercise: string;
  solution: string;
  docs: string;
  question: string;
  context: string;
  answers: [Option, Option, Option];
  correct: 'a' | 'b' | 'c';
}

export const mobilePrimers: Record<string, LessonPrimer> = {
  [backendChallenge.id]: {
    analogy: 'Uma biblioteca mantém um livro de registros mesmo depois de fechar o balcão. O aplicativo é o balcão. A API confere cada pedido e o banco preserva os registros para a próxima visita.',
    glossary: [
      { term: 'CRUD', meaning: 'Criar, consultar, atualizar e remover registros.' },
      { term: 'Persistência', meaning: 'Guardar informações para consultas futuras.' },
      { term: 'Transação', meaning: 'Conjunto de operações que se confirmam ou se desfazem juntas.' },
    ],
    commonMistake: 'Usar um id fixo nos testes. Leia o id devolvido pela criação.',
  },
};

function lesson(data: MobileLesson): Lesson {
  const id = 'java-rn-' + data.slug;
  mobilePrimers[id] = {
    analogy: data.analogy, commonMistake: data.mistake,
    glossary: data.terms.map(([term, meaning]) => ({ term, meaning })),
  };
  return {
    id, trackId: 'java-backend', moduleId: 'java-mod-4', order: 0,
    category: 'Implementação & Frameworks', title: data.title, summary: data.goal,
    estimatedMinutes: 15, expReward: 120,
    deepDiveSections: data.steps.map(([heading, content, check]) => ({
      heading, content, keyTakeaways: [check],
    })),
    codeExamples: data.examples,
    httpWalkthrough: data.slug === 'post' || data.slug === 'lista' || data.slug === 'diagnostico' ? data.slug : undefined,
    practice: { prompt: data.exercise, solution: data.solution }, proTips: [],
    officialDocs: [{ title: data.title, provider: new URL(data.docs).hostname, url: data.docs }],
    challenge: {
      id: 'challenge:' + id, expReward: 250, prompt: data.question,
      codeContext: data.context, correctOptionId: data.correct,
      options: data.answers.map(([text, explanation], i) => ({ id: 'abc'[i], text, explanation })),
    },
  };
}

export const mobileModule: TrackModule = {
  id: 'java-mod-4', level: 'Avançado', order: 5,
  title: 'Módulo 5: React Native, integração e desafio de backend',
  description: 'Do toque no botão ao banco de dados e de volta à tela. Conclua com uma API Java completa para o diário.',
  lessons: [
    lesson({
      slug: 'typescript', title: 'Do Java ao TypeScript • leia os dados antes da tela',
      goal: 'Leia as funções, os objetos e as listas que o aplicativo usará para representar uma sessão do diário.',
      analogy: 'O tipo é o modelo da ficha e o objeto é uma ficha preenchida. Os dois programas podem representar a mesma sessão com sintaxes diferentes.',
      terms: [['JavaScript', 'Linguagem que o navegador executa.'], ['TypeScript', 'Acrescenta ao JavaScript verificações de tipos durante o desenvolvimento.'], ['Propriedade', 'Valor identificado por um nome em um objeto.'], ['Função de seta', 'Função escrita com => que pode ser entregue como argumento.']],
      mistake: 'Confiar que declarar um tipo já verificou o JSON recebido pela rede. As anotações de tipo desaparecem na execução.',
      steps: [
        ['Prepare uma experiência pequena', 'Abra o Playground em typescriptlang.org/play, substitua o conteúdo pelo exemplo e clique em Run. Leia a saída em Logs. Execute um exemplo por vez. Você também pode acompanhar no papel. Ainda não é preciso abrir o projeto do celular.', 'Faça uma alteração de cada vez e observe se o editor mostra um erro antes da execução.'],
        ['Leia a declaração', 'O Java escreve int minutos com o tipo antes do nome. Em TypeScript, minutos: number põe o tipo depois. number admite frações, então a regra de minutos inteiros ainda precisa de validação. const impede reatribuir a variável. As chaves do objeto associam cada nome ao seu valor.', 'Na declaração de um tipo, os dois-pontos introduzem o tipo. Na criação do objeto eles introduzem o valor.'],
        ['Passe de uma sessão a várias', 'Sessao[] é uma lista de objetos com o formato Sessao. A seta separa o parâmetro do cálculo. Ao contrário do stream Java, o map de um array JavaScript já percorre a lista e devolve um array novo. Use map para construir os textos que aparecerão na tela.', 'Uma aplicação pode receber duas sessões da API e mostrar duas linhas sem alterar os dados recebidos.'],
      ],
      examples: [
        { id: 'rn-ts-objeto', title: 'Uma sessão do diário', language: 'typescript', description: 'Leia o campo pelo nome e produza o texto para a tela.',
          code: `type Sessao = { id: number; minutos: number };
const aula: Sessao = { id: 7, minutos: 25 };
function legenda(item: Sessao): string {
  return item.minutos + " min";
}
console.log(legenda(aula));`, expectedOutput: '25 min' },
        { id: 'rn-ts-array', title: 'Prepare duas linhas de texto', language: 'typescript', description: 'Transforme a lista de objetos em uma lista de rótulos.',
          code: `type Sessao = { id: number; minutos: number };
const itens: Sessao[] = [{ id: 1, minutos: 10 }, { id: 2, minutos: 20 }];
const linhas = itens.map(item => item.minutos + " min");
console.log(linhas.join(" / "));`, expectedOutput: '10 min / 20 min' },
      ],
      exercise: 'Acrescente uma sessão de 35 minutos com id 3 no segundo exemplo. Inclua o identificador antes da duração em cada rótulo.',
      solution: 'Antes de fechar a lista, acrescente , { id: 3, minutos: 35 }. Use itens.map(item => "#" + item.id + " " + item.minutos + " min"). O resultado é #1 10 min / #2 20 min / #3 35 min.',
      docs: 'https://www.typescriptlang.org/play/',
      question: 'Qual expressão lê a duração numérica da sessão?', context: 'const aula = { id: 7, minutos: 25 };',
      answers: [['aula.id', 'Esse campo contém o identificador 7.'], ['aula.minutos', 'O ponto acessa a propriedade que guarda 25.'], ['aula.minutos()', 'Os parênteses tentam chamar um número como função.']], correct: 'b',
    }),
    lesson({
      slug: 'tela', title: 'Sua primeira tela com React Native e Expo',
      goal: 'Monte o aplicativo em uma pasta separada e execute no navegador do computador.',
      analogy: 'Pense num quadro de avisos. Cada área agrupa recados e cada recado tem texto. Na tela, uma View organiza os elementos e um Text exibe o que se lê.',
      terms: [['Expo', 'Ferramentas para criar e executar projetos React Native.'], ['Componente', 'Função que descreve uma parte da interface.'], ['TSX', 'TypeScript com elementos de interface dentro do código.']],
      mistake: 'Editar o arquivo de uma pasta diferente daquela em que o Expo está rodando.',
      steps: [
        ['Prepare duas pastas', 'Instale o Node.js LTS em nodejs.org. Confirme node -v e npm -v no terminal. Abra uma pasta vizinha ao projeto Java e execute os comandos abaixo. O modelo blank-typescript cria App.tsx na raiz. Deixe o servidor Expo aberto. Use outro terminal para o Java.', 'Abra http://localhost:8081 no mesmo computador. Libere a porta se o Expo oferecer outra.'],
        ['Leia o arquivo de cima para baixo', 'import traz componentes da biblioteca. export default identifica a função principal. Quando React chama App, return devolve a árvore visual. As chaves em {minutos} avaliam uma expressão. style recebe um objeto com propriedades como padding, que cria espaço interno. No navegador o React Native Web traduz os componentes para elementos da página.', 'Troque 30 por 45, salve e confira a atualização. Ainda não há nenhum pedido ao Java.'],
      ],
      examples: [
        { id: 'rn-setup', title: 'Terminal • crie o app', language: 'bash', description: 'Execute cada linha na ordem. Confirme a instalação se o npx solicitar.',
          code: `npx create-expo-app@latest diario-mobile --template blank-typescript
cd diario-mobile
npx expo install react-dom react-native-web @expo/metro-runtime
npx expo start --web --port 8081`, expectedOutput: 'O navegador abre o projeto Expo.' },
        { id: 'rn-inicio', title: 'App.tsx', language: 'tsx', description: 'Substitua o arquivo gerado por este exemplo.',
          code: `import React from 'react';
import { View, Text } from 'react-native';

export default function App() {
  const minutos = 30;
  return (
    <View style={{ padding: 40 }}>
      <Text>Diário de estudos</Text>
      <Text>{minutos} minutos</Text>
    </View>
  );
}`, expectedOutput: 'Diário de estudos e 30 minutos em linhas separadas.' },
      ],
      exercise: 'Mostre o total de duas sessões de 20 e 15 minutos em outro Text.',
      solution: 'Dentro de View acrescente <Text>Total de {20 + 15} minutos</Text>. A expressão produz 35.',
      docs: 'https://docs.expo.dev/get-started/create-a-project/',
      question: 'Qual elemento agrupa as duas linhas?', context: '<View><Text>A</Text><Text>B</Text></View>',
      answers: [['Text', 'Cada Text mostra uma linha.'], ['View', 'É o componente pai dos dois textos.'], ['App.tsx', 'Esse é o arquivo que contém a função.']], correct: 'b',
    }),
    lesson({
      slug: 'estado', title: 'Do teclado ao estado • prepare o JSON',
      goal: 'Transforme a digitação em um objeto com minutos numéricos sem enviar dados inválidos.',
      analogy: 'O placar do estádio mostra uma cópia do resultado oficial. Quando a mesa atualiza os pontos, o painel muda. O estado guarda os valores e o React recalcula o que exibir.',
      terms: [['Prop', 'Valor passado a um componente.'], ['Estado', 'Dado mantido pelo React entre renderizações.'], ['Evento', 'Aviso de uma interação como digitar ou tocar.']],
      mistake: 'Confiar no teclado numérico como validação. É possível colar outros caracteres.',
      steps: [
        ['Digite 3 e depois 0', 'useState começa com texto vazio e devolve o valor atual e uma função para atualizá-lo. Ao digitar, onChangeText recebe primeiro "3" e depois "30". setTexto pede nova renderização e value mostra esse texto. A variável da execução atual não muda imediatamente.', 'Teste o botão Limpar. onPress executa a função anônima só quando você toca.'],
        ['Converta antes de serializar', 'A expressão regular exige um dígito de 1 a 9 seguido de até dois dígitos. Number transforma "30" em 30. O objeto { minutos: 30 } vive no JavaScript. JSON.stringify produz o texto que poderá atravessar a rede. As aspas em "minutos" identificam a chave.', 'Compare {"minutos":30} com {"minutos":"30"}. Só o primeiro envia um número JSON.'],
      ],
      examples: [{ id: 'rn-form', title: 'App.tsx', language: 'tsx', description: 'Substitua a primeira tela. A prévia do corpo ainda é local.', code: form, expectedOutput: '30 exibe {"minutos":30}. Zero, campo vazio e 1000 exibem Use 1 a 999.' }],
      exercise: 'Aceite espaços ao redor do número e rejeite espaços internos.',
      solution: 'Crie const limpo = texto.trim() e use limpo na expressão regular e em Number. Preserve texto no TextInput para manter a digitação.',
      docs: 'https://reactnative.dev/docs/handling-text-input',
      question: 'Qual é o tipo entregue por onChangeText?', context: 'O aluno digitou 30.',
      answers: [['string', 'O evento entrega o texto "30".'], ['number', 'A conversão ocorre depois.'], ['Sessao', 'O objeto ainda não foi criado.']], correct: 'a',
    }),
    lesson({
      slug: 'rede', title: 'Conecte as duas portas • URL, origem e CORS',
      goal: 'Localize o servidor certo e entenda por que o navegador pode enviar OPTIONS antes do POST.',
      analogy: 'Num prédio de escritórios, você precisa da rua, da sala e do serviço desejado. Na URL, o host identifica a máquina, a porta leva ao serviço e o caminho indica o recurso.',
      terms: [['Origem', 'Combinação de protocolo, host e porta.'], ['CORS', 'Regras do navegador para ler respostas de outra origem.'], ['Preflight', 'Consulta OPTIONS que verifica permissões antes de certos pedidos.']],
      mistake: 'Usar localhost no celular esperando alcançar o computador. Cada dispositivo tem seu próprio endereço local.',
      steps: [
        ['Faça o primeiro GET', 'Retome a API básica do projeto diário de estudos com somente minutos, sem adicionar o campo opcional curso. Mantenha server.address=127.0.0.1. Crie AcessoLocal.java abaixo e reinicie com ./mvnw spring-boot:run. Abra http://127.0.0.1:8080/sessoes. O navegador conecta à porta 8080 por TCP e envia HTTP. O Spring seleciona o método GET e devolve uma lista JSON.', 'Com banco vazio espere []. Se a conexão for recusada, confira se o Java iniciou. Um 404 indica que houve resposta, mas a rota não foi encontrada.'],
        ['Observe a autorização do navegador', 'Expo Web roda em http://localhost:8081. A API tem outra origem. Para um POST application/json o navegador pode consultar métodos e cabeçalhos permitidos. O Spring responde ao OPTIONS antes de entrar no controller. Se a permissão faltar, o navegador bloqueia o POST. Um GET simples pode chegar ao Java mesmo se o navegador impedir a leitura da resposta.', 'Abra as ferramentas do navegador, vá a Rede ou Network, selecione Fetch/XHR ou Todos e procure sessoes. O preflight pode estar em cache.'],
        ['Entenda os dispositivos', 'O roteiro usa Expo Web no computador. Em Android conectado por USB com depuração autorizada, adb reverse tcp:8080 tcp:8080 encaminha a porta do aparelho ao computador. Em um emulador Android padrão, 10.0.2.2 costuma apontar para o host. Aplicativos nativos não aplicam o CORS do navegador, mas o sistema pode restringir HTTP sem TLS.', 'Não exponha a API de treino à internet. Use HTTPS em um ambiente remoto e nunca inclua credenciais privadas no app.'],
      ],
      examples: [
        { id: 'rn-cors', title: 'src/main/java/br/estudo/diario/AcessoLocal.java', language: 'java', description: 'Adicione ao projeto Spring do diário, no mesmo pacote da classe principal.', code: localCors, securityTip: 'CORS não autentica usuários. Autorize somente a origem de desenvolvimento em uso.' },
        { id: 'rn-options', title: 'Terminal • reproduza o preflight', language: 'bash', description: 'O curl mostra os cabeçalhos e não impõe as restrições de um navegador.', code: `curl -i -X OPTIONS http://127.0.0.1:8080/sessoes -H 'Origin: http://localhost:8081' -H 'Access-Control-Request-Method: POST' -H 'Access-Control-Request-Headers: content-type'`, expectedOutput: 'Resposta 2xx com Access-Control-Allow-Origin: http://localhost:8081 e POST entre os métodos permitidos.' },
      ],
      exercise: 'Repita o OPTIONS trocando somente 8081 por 8082 no cabeçalho Origin.',
      solution: 'A origem não coincide com a configuração. Com esta configuração do Spring a consulta é recusada com 403. Volte a usar 8081.',
      docs: 'https://spring.io/guides/gs/rest-service-cors',
      question: 'Quem avalia a permissão CORS para o código da página?', context: 'O curl funciona, mas o console indica bloqueio de origem.',
      answers: [['O H2', 'O banco não conhece a origem da página.'], ['O componente Text', 'Ele só renderiza texto.'], ['O navegador', 'Ele examina os cabeçalhos enviados pelo servidor.']], correct: 'c',
    }),
    lesson({
      slug: 'post', title: 'POST por dentro • do fetch ao INSERT',
      goal: 'Acompanhe um cadastro de 30 minutos em cada camada e crie o cliente HTTP.',
      analogy: 'Um garçom anota o pedido, entrega a comanda à cozinha e traz o número da mesa no recibo. Aqui a comanda é o JSON com os minutos e o recibo inclui o id gerado para a sessão.',
      terms: [['Promise', 'Resultado assíncrono que pode ser resolvido ou rejeitado.'], ['DTO', 'Objeto com os campos do contrato.'], ['Serialização', 'Conversão entre um objeto e uma representação transmissível.']],
      mistake: 'Esperar que fetch lance exceção para todo 400 ou 500. Uma resposta HTTP de erro também resolve a Promise.',
      steps: [
        ['Saída do aplicativo', 'salvar(30) cria o texto JSON e chama fetch. O método é POST. Content-Type informa o formato enviado e Accept indica o desejado. A plataforma transforma o texto em bytes UTF-8 e cuida da conexão. await suspende essa função enquanto a interface continua respondendo. O componente não chama nenhum método Java diretamente.', 'Copie api.ts para o lado de App.tsx. O arquivo apenas exporta funções. A tela da aula seguinte vai chamá-las.'],
        ['Entrada no servidor', 'O servidor HTTP embutido recebe método, caminho, cabeçalhos e corpo. O Spring procura @PostMapping. Jackson lê os bytes para criar Entrada. @Valid verifica limites. Só então o controller chama Diario.criar(30). O repositório persiste uma Sessao. O Hibernate gera SQL e associa o valor a um parâmetro JDBC. H2 grava os dados na transação. Uma falha ao confirmar impede a resposta de sucesso.', 'Com 0, a validação para o fluxo antes do serviço. Não ocorre INSERT. A API básica e a final podem ter corpos de erro diferentes.'],
        ['Resposta ao aplicativo', 'O serviço devolve Saida com o id gerado. Jackson escreve um objeto JSON na resposta 201. O fetch fornece status e cabeçalhos ao receber a resposta. resposta.json() lê e interpreta o corpo uma vez. TypeScript verifica o código enquanto você desenvolve. A função ehSessao testa os campos recebidos durante a execução.', 'Use o simulador para comparar os caminhos. O id 1 é ilustrativo. A API final também devolve Location com o caminho criado.'],
      ],
      examples: [{ id: 'rn-client', title: 'api.ts', language: 'typescript', description: 'Arquivo completo do cliente. O temporizador cancela a espera após oito segundos, inclusive durante a leitura do corpo.', code: api, securityTip: 'Cancelar a espera no app não desfaz uma gravação já confirmada no servidor. Consulte a lista antes de repetir o POST.' }],
      exercise: 'No simulador, compare o corpo do POST com o corpo da resposta e encontre o campo novo.',
      solution: 'O POST envia minutos. A resposta acrescenta id, escolhido pelo backend. Não tente prever o próximo id pela quantidade de itens.',
      docs: 'https://reactnative.dev/docs/network',
      question: 'O que ocorre no cliente ao receber 400?', context: 'if (!resposta.ok) throw new Error(...)',
      answers: [['A Promise de fetch sempre rejeita', '400 ainda é uma resposta HTTP.'], ['O teste de ok dispara o erro do cliente', 'ok é falso fora dos códigos de 200 a 299.'], ['O banco grava zero', 'A validação rejeita a entrada antes da escrita.']], correct: 'b',
    }),
    lesson({
      slug: 'lista', title: 'GET por dentro • do SELECT à FlatList',
      goal: 'Ligue o formulário ao cliente HTTP e desenhe os registros confirmados pelo servidor.',
      analogy: 'A lista é uma fotografia do banco no momento da última consulta. Atualizar pede uma nova fotografia.',
      terms: [['FlatList', 'Componente que renderiza uma coleção por itens.'], ['Chave', 'Identificador estável que permite reconhecer cada linha.'], ['Renderização', 'Cálculo da interface a partir das propriedades e do estado.']],
      mistake: 'Usar a posição da lista como identidade quando as linhas podem mudar de ordem.',
      steps: [
        ['Atualize primeiro', 'O botão chama executar com listar. O GET envia o caminho e Accept, sem corpo. A consulta busca as sessões ordenadas por id. O Hibernate converte linhas em objetos. O serviço os transforma em Saida e o Spring serializa uma lista. Sem linhas, a resposta é 200 com [].', 'Um POST devolve um objeto. O GET da coleção devolve um array, mesmo quando há só um registro.'],
        ['Salve e compare', 'Ao tocar em Salvar, o app bloqueia os botões e espera o POST. Após a confirmação, limpa o campo e envia um GET separado. setItens troca o estado pela nova lista. React recalcula a tela e FlatList usa o id como chave. finally libera os botões mesmo se a rede falhar.', 'Digite 30 e depois 15. Confira dois POST e dois GET na aba Network. Abra Payload e Response em cada linha.'],
      ],
      examples: [{ id: 'rn-app', title: 'App.tsx', language: 'tsx', description: 'Substitua a tela anterior. Preserve api.ts na mesma pasta e deixe o servidor Java ligado.', code: app, expectedOutput: 'Em banco inicialmente vazio, após salvar 30 e 15 aparecem duas linhas com seus ids e durações.' }],
      exercise: 'Mostre o total de minutos acima da lista sem criar outro estado.',
      solution: 'Antes de FlatList insira <Text>Total: {itens.reduce((soma, item) => soma + item.minutos, 0)} min</Text>. Para 30 e 15, espere 45.',
      docs: 'https://reactnative.dev/docs/flatlist',
      question: 'Por que o botão Atualizar é útil após uma alteração feita no terminal?', context: 'O PUT mudou 30 para 45 fora do aplicativo.',
      answers: [['Busca o estado atual com GET', 'O banco não envia mudanças espontaneamente neste exemplo.'], ['Refaz o POST', 'Isso criaria outra sessão.'], ['Limpa o H2', 'GET consulta sem apagar dados.']], correct: 'a',
    }),
    lesson({
      slug: 'diagnostico', title: 'Diagnóstico • descubra onde a conversa parou',
      goal: 'Diferencie falhas de conexão, validação, leitura da resposta e atualização da tela.',
      analogy: 'Ao rastrear uma encomenda, procure a última confirmação. Se a API enviou um status, o pedido chegou a um servidor. Se a tela continua vazia, confira o corpo recebido e como o aplicativo o interpretou.',
      terms: [['Timeout', 'Prazo máximo escolhido para a espera.'], ['Status', 'Código numérico enviado pelo servidor HTTP.'], ['Idempotência', 'Repetir uma operação mantém o mesmo efeito pretendido no servidor.']],
      mistake: 'Repetir POST automaticamente após uma queda pode cadastrar a sessão duas vezes.',
      steps: [
        ['Compare quatro situações', 'Pare o Java e toque em Atualizar. Sem conexão, não há status HTTP da API. Reinicie o servidor e use o curl abaixo para enviar 0 sem passar pelo botão. O 400 prova que o servidor respondeu. Um 404 aponta para rota ou recurso ausente. Um 500 indica falha interna e exige consultar os logs do servidor.', 'Veja se a aba Network mostra OPTIONS, POST ou GET. Se o POST teve 201 e só o GET falhou, atualize a lista em vez de gravar de novo.'],
        ['Confira a forma da resposta', 'Um 200 com uma página HTML pode vir de uma URL apontando para o Expo. A tentativa de ler esse corpo como JSON falha. Um 204 legítimo também não tem JSON para ler. No DELETE do desafio final, examine o status e pule resposta.json().', 'Compare método, URL, Content-Type, Payload, status e Response. Para dados reais, retire tokens e informações pessoais antes de compartilhar capturas.'],
      ],
      examples: [{ id: 'rn-failures', title: 'Terminal • isole a camada com falha', language: 'bash', description: 'O primeiro comando passa direto pela validação do servidor. O segundo consulta uma rota inexistente.', code: `curl -i -H 'Content-Type: application/json' -d '{"minutos":0}' http://127.0.0.1:8080/sessoes
curl -i http://127.0.0.1:8080/rota-inexistente
curl -i http://127.0.0.1:8080/sessoes`, expectedOutput: '400, 404 e 200. A entrada inválida não deve aparecer na lista.' }],
      exercise: 'Imagine que o servidor confirmou o INSERT e a internet caiu antes do 201. Qual dado o cliente ainda desconhece?',
      solution: 'O cliente não recebeu o id nem a confirmação. Consulte a lista. Se registros iguais forem possíveis, uma solução robusta exige uma chave de idempotência reconhecida pelo servidor.',
      docs: 'https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API/Using_Fetch',
      question: 'Como tratar uma resposta 204 de exclusão?', context: 'DELETE /sessoes/1 → 204 No Content',
      answers: [['Ler JSON obrigatório', 'O corpo está vazio.'], ['Repetir a exclusão', 'O servidor já confirmou.'], ['Confirmar o status e atualizar a lista', 'Não há corpo a converter.']], correct: 'c',
    }),
    backendChallenge,
  ],
};
