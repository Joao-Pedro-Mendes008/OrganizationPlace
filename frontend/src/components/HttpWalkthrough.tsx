import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useThemeAndA11y } from '../context/ThemeAndA11yContext';

import type { Lesson } from '../types/domain';

type Topic = NonNullable<Lesson['httpWalkthrough']>;
type Step = [layer: string, message: string, explanation: string];
const request = (n: number): Step => [
  'Aplicativo → servidor',
  'POST /sessoes HTTP/1.1\nHost: 127.0.0.1:8080\nOrigin: http://localhost:8081\nContent-Type: application/json\nAccept: application/json\n\n' + JSON.stringify({ minutos: n }),
  'O corpo começa depois da linha vazia. O navegador já verificou a permissão CORS neste exemplo.',
];
const cases: { topic: Topic; title: string; steps: Step[] }[] = [
  {
    topic: 'post', title: 'Salvar 30',
    steps: [
      ['Tela', 'texto = "30" → Number(texto) = 30', 'O campo guarda texto. O clique dispara salvar com um número e bloqueia novos cliques.'],
      request(30),
      ['Spring MVC', 'Entrada[minutos=30] → Diario.criar(30)', 'Jackson lê o JSON. A validação aceita o valor e o controller chama o serviço.'],
      ['JPA → H2', 'INSERT INTO sessao (minutos, id) VALUES (?, ?)\nParâmetros: 30, 1\nCOMMIT', 'SQL ilustrativo. A JPA atribui um id e a transação confirma a escrita antes da resposta.'],
      ['Servidor → aplicativo', 'HTTP/1.1 201 Created\nContent-Type: application/json\nLocation: /sessoes/1\n\n{"id":1,"minutos":30}', 'O JSON descreve um único registro. Location é acrescentado pela API do desafio final.'],
      ['Aplicativo', 'await salvar(30) → { id: 1, minutos: 30 }', 'O app limpa o campo e pede a lista. A aula de listagem acompanha o GET.'],
    ],
  },
  {
    topic: 'lista', title: 'Consultar',
    steps: [
      ['Aplicativo → servidor', 'GET /sessoes HTTP/1.1\nHost: 127.0.0.1:8080\nAccept: application/json', 'Esta consulta não envia corpo. Considere que existe uma sessão salva.'],
      ['Controller → serviço → banco', 'diario.listar()\nSELECT id, minutos FROM sessao ORDER BY id', 'O repositório consulta as linhas e o serviço devolve uma lista de objetos Saida.'],
      ['Servidor → aplicativo', 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n[{"id":1,"minutos":30}]', 'Os colchetes identificam uma lista. Mesmo com uma só sessão a estrutura continua sendo um array.'],
      ['React Native', 'setItens(dados) → FlatList → #1 • 30 min', 'React atualiza a árvore e mostra a linha. finally libera os botões.'],
    ],
  },
  {
    topic: 'diagnostico', title: 'Enviar zero',
    steps: [
      ['Cliente de teste', 'Requisição manual → {"minutos":0}', 'O botão da tela impediria este envio. Um cliente externo pode ignorar a validação local.'],
      request(0),
      ['Validação', '@Min(1) → falha', 'O método do controller não é executado. Nenhuma linha é inserida.'],
      ['Resposta da API final', 'HTTP/1.1 400 Bad Request\nContent-Type: application/json\n\n{"erro":"Informe minutos inteiros de 1 a 999"}', 'Se o cliente fetch recebesse esse status, resposta.ok seria falso e o app mostraria Confira os minutos.'],
    ],
  },
  {
    topic: 'diagnostico', title: 'API desligada',
    steps: [
      ['Aplicativo', 'await listar()', 'O app solicita a lista e mostra Aguarde…'],
      ['Conexão', '127.0.0.1:8080 → conexão recusada', 'Nenhum processo atende à porta. Não houve resposta HTTP nem consulta ao banco.'],
      ['Tratamento na tela', 'catch → setAviso(...)\nfinally → setOcupado(false)', 'A lista anterior permanece visível. Inicie a API e toque em Atualizar.'],
    ],
  },
];

export function HttpWalkthrough({topic}:{topic:Topic}) {
  const scenarios=cases.filter(item=>item.topic===topic);
  const { palette } = useThemeAndA11y();
  const [selected, setSelected] = useState(0);
  const [index, setIndex] = useState(0);
  const { steps } = scenarios[selected];
  const [layer, message, explanation] = steps[index];

  return (
    <View style={{ gap: 12, padding: 16, borderRadius: 12, backgroundColor: palette.bg }}>
      <Text style={{ fontWeight: '700', fontSize: 16, color: palette.text }}>Simulador de requisições · {scenarios[selected].title}</Text>
      <Text style={{ color: palette.muted }}>Avance uma etapa por vez. As mensagens são ilustrativas e não usam a rede.</Text>
      {scenarios.length > 1 && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {scenarios.map(({ title }, i) => (
          <Pressable key={title} accessibilityRole="button" accessibilityState={{ selected: selected === i }}
            onPress={() => { setSelected(i); setIndex(0); }}
            style={{ padding: 10, borderRadius: 8, borderWidth: 1, borderColor: selected === i ? palette.accent : palette.border }}>
            <Text style={{ color: selected === i ? palette.accent : palette.text }}>{title}</Text>
          </Pressable>
        ))}
      </View>}
      <View accessibilityLiveRegion="polite" style={{ gap: 10 }}>
        <Text style={{ fontWeight: '700', color: palette.accent }}>{index + 1} de {steps.length} • {layer}</Text>
        <Text selectable style={{ padding: 12, backgroundColor: palette.surface, color: palette.text, lineHeight: 21 }}>{message}</Text>
        <Text style={{ color: palette.text, lineHeight: 22 }}>{explanation}</Text>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Pressable accessibilityRole="button" disabled={!index} onPress={() => setIndex(index - 1)} style={{ paddingVertical: 10 }}>
          <Text style={{ color: index ? palette.accent : palette.muted }}>Voltar</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => setIndex((index + 1) % steps.length)} style={{ paddingVertical: 10 }}>
          <Text style={{ color: palette.accent, fontWeight: '700' }}>{index === steps.length - 1 ? 'Recomeçar' : 'Próxima etapa →'}</Text>
        </Pressable>
      </View>
    </View>
  );
}
