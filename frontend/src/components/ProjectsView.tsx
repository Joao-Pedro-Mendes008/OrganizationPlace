import React, { useEffect, useState } from 'react';
import { CalendarDays, Columns3, Plus, UserPlus, Pencil, Trash2, Copy } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useThemeAndA11y } from '../context/ThemeAndA11yContext';
import { AccessibleDialog } from './AccessibleDialog';
import { firestoreDb as db } from '../config/firebase';
import { InviteError } from '../services/firestoreChat';
import {
  answerInvite,
  createProject,
  editProject,
  deleteProject,
  inviteMember,
  localDate,
  stages,
  watchProjects,
  watchTasks,
  watchSentInvites,
  watchTickets,
  writeTask,
  type Board,
  type Project,
  type Task,
  type Ticket,
  type Stage,
} from '../services/projects';
import './projects.css';

const lanes = Object.keys(stages) as Stage[];
const dateLabel = (day: string) => day.split('-').reverse().join('/');
const emptyTask = (stage: Stage): Task => ({
  id: crypto.randomUUID(),
  title: '',
  notes: '',
  start: localDate(),
  end: localDate(),
  assignee: '',
  revision: 0,
  stage,
});

export function ProjectsView({ onLogin }: { onLogin: () => void }) {
  const { user, firebaseUid, chatInviteCode } = useAuth();
  const uid = user?.userId || 'guest';
  const signed = !!user && firebaseUid === uid;
  const storage = 'orgplace_boards_v1_' + uid;
  const { palette, isDark } = useThemeAndA11y();
  const [local, setLocal] = useState<Board[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(storage) || '[]');
    } catch {
      return [];
    }
  });
  const [remote, setRemote] = useState<Project[]>([]);
  const [online, setOnline] = useState(false);
  const [sent, setSent] = useState<Ticket[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [guestProjects, setGuestProjects] = useState<Board[]>(() => {
    if (uid === 'guest') return [];
    try {
      const guest: Board[] = JSON.parse(localStorage.getItem('orgplace_boards_v1_guest') || '[]');
      const imported: string[] = JSON.parse(localStorage.getItem(storage + '_imported') || '[]');
      return guest.filter((board) => !imported.includes(board.id));
    } catch {
      return [];
    }
  });
  const [selected, select] = useState('');
  const [data, load] = useState<{ id: string; tasks: Task[] }>();
  const [dialog, open] = useState<
    'project' | 'editProject' | 'deleteProject' | 'invite' | 'task' | 'delete'
  >();
  const [original, capture] = useState<Project>();
  const [description, describe] = useState('');
  const [draft, edit] = useState<Task>();
  const [input, type] = useState('');
  const [calendar, toggle] = useState(false);
  const [notice, say] = useState('');
  const [error, fail] = useState('');
  const [busy, wait] = useState(false);
  const boards = [...remote, ...local.filter((l) => !remote.some((r) => r.id === l.id))];
  const board = boards.find((p) => p.id === selected) || boards[0];
  const personal = local.find((p) => p.id === board?.id);
  const shared = board && !personal ? board.id : '';
  const tasks = personal?.tasks || (data?.id === shared ? data.tasks : []);
  const sorted = [...tasks].sort((a, b) => a.end.localeCompare(b.end) || a.title.localeCompare(b.title));
  const style = {
    ...Object.fromEntries(Object.entries(palette).map(([k, v]) => ['--' + k, v])),
    colorScheme: isDark ? 'dark' : 'light',
  } as React.CSSProperties;

  useEffect(() => {
    if (!signed) {
      setOnline(false);
      setRemote([]);
      setTickets([]);
      return;
    }
    const stop = watchProjects(
      db,
      uid,
      (items) => {
        setOnline(true);
        setRemote(items);
      },
      () => setOnline(false),
    );
    const inbox = watchTickets(db, uid, setTickets, () => say('Convites indisponíveis no momento.'));
    return () => {
      stop();
      inbox();
    };
  }, [signed, uid]);
  useEffect(() => {
    if (shared)
      return watchTasks(
        db,
        shared,
        (tasks) => load({ id: shared, tasks }),
        () => fail('Não foi possível abrir as tarefas.'),
      );
  }, [shared]);

  useEffect(() => {
    if (!busy && dialog && dialog !== 'project' && original && original.id !== board?.id) {
      open(undefined);
      edit(undefined);
      say('Esse projeto não está mais disponível.');
    }
  }, [board?.id, dialog, original, busy]);
  useEffect(() => {
    setSent([]);
    if (dialog === 'invite' && shared && original?.id === shared && original.owner === uid)
      return watchSentInvites(db, shared, setSent, () =>
        fail('Não foi possível listar os convites pendentes.'),
      );
  }, [dialog, shared, original, uid]);
  function store(items: Board[]) {
    localStorage.setItem(storage, JSON.stringify(items));
    setLocal(items);
  }
  function show(kind: typeof dialog, task?: Task) {
    say('');
    fail('');
    capture(board);
    type(kind === 'editProject' ? board.title : '');
    describe(kind === 'editProject' ? board.description || '' : '');
    edit(task);
    open(kind);
  }
  async function run(fn: () => Promise<void>) {
    if (busy) return;
    wait(true);
    fail('');
    say('');
    try {
      await fn();
      open(undefined);
    } catch (e) {
      fail(
        (e as { code?: string })?.code === 'permission-denied'
          ? 'A alteração foi recusada. Confira suas permissões e se o projeto ou a tarefa mudou.'
          : e instanceof InviteError || e instanceof RangeError
            ? e.message
            : 'Não foi possível salvar. Confira a conexão e reabra a tarefa para verificar alterações recentes.',
      );
    } finally {
      wait(false);
    }
  }
  async function save(task: Task, remove = false) {
    if (!task.title.trim() || !task.start || !task.end || task.start > task.end)
      throw new RangeError('Informe um título e um prazo igual ou posterior ao início.');
    const next = { ...task, title: task.title.trim(), revision: task.revision + 1 };
    if (personal) {
      const remaining = tasks.filter((t) => t.id !== task.id);
      store(
        local.map((p) =>
          p.id === board.id ? { ...p, tasks: remove ? remaining : [...remaining, next] } : p,
        ),
      );
    } else await writeTask(db, board.id, remove ? task : next, remove);
  }
  async function submit() {
    if (dialog !== 'project' && (!board || board.id !== original?.id))
      throw new RangeError('Selecione o projeto novamente.');
    if (dialog === 'deleteProject') {
      if (board.owner !== uid) throw new RangeError('Somente o proprietário pode excluir o projeto.');
      if (personal) store(local.filter((p) => p.id !== board.id));
      else await deleteProject(db, board.id);
      load(undefined);
      select('');
      say('Projeto excluído.');
    } else if (dialog === 'editProject' && original) {
      if (!input.trim()) throw new RangeError('Digite o nome do projeto.');
      if (personal)
        store(
          local.map((p) =>
            p.id === board.id ? { ...p, title: input.trim(), description: description.trim() } : p,
          ),
        );
      else await editProject(db, original, input.trim(), description.trim());
      say('Projeto atualizado.');
    } else if (dialog === 'project') {
      if (!input.trim()) throw new RangeError('Digite o nome do projeto.');
      const project: Board = {
        id: crypto.randomUUID(),
        title: input.trim(),
        ...(description.trim() ? { description: description.trim() } : {}),
        owner: uid,
        members: [uid],
        names: { [uid]: user?.fullName.slice(0, 120) || 'Você' },
        tasks: [],
      };
      if (online) await createProject(db, project);
      else store([...local, project]);
      select(project.id);
    } else if (dialog === 'invite') {
      if (personal) {
        await createProject(db, personal);
        store(local.filter((p) => p.id !== personal.id));
      }
      await inviteMember(db, board, input);
      say('Convite enviado. A pessoa pode aceitar na aba Projetos.');
    } else if (draft) await save(draft, dialog === 'delete');
  }
  const title =
    dialog === 'editProject'
      ? 'Editar projeto'
      : dialog === 'deleteProject'
        ? 'Excluir projeto?'
        : dialog === 'project'
          ? 'Novo projeto'
          : dialog === 'invite'
            ? 'Convidar pessoa'
            : dialog === 'delete'
              ? 'Excluir tarefa?'
              : draft?.revision
                ? 'Editar tarefa'
                : 'Nova tarefa';
  function card(task: Task) {
    const overdue = task.stage !== 'done' && task.end < localDate();
    return (
      <article key={task.id} draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', task.id)}>
        <div className="task-heading">
          <button className="task-name" onClick={() => show('task', task)}>
            {task.title}
          </button>
          <button
            className="task-icon"
            disabled={busy}
            title="Editar tarefa"
            aria-label={'Editar tarefa ' + task.title}
            onClick={() => show('task', task)}
          >
            <Pencil />
          </button>
          <button
            className="task-icon late"
            disabled={busy}
            title="Excluir tarefa"
            aria-label={'Excluir tarefa ' + task.title}
            onClick={() => show('delete', task)}
          >
            <Trash2 />
          </button>
        </div>
        <small className={overdue ? 'late' : ''}>
          {overdue && 'Em atraso · '}
          {dateLabel(task.start)} → {dateLabel(task.end)}
        </small>
        <small>{board.names[task.assignee] || 'Sem responsável'}</small>
        <select
          aria-label={'Mover ' + task.title}
          value={task.stage}
          disabled={busy}
          onChange={(e) => {
            const stage = e.target.value as Stage;
            void run(() => save({ ...task, stage }));
          }}
        >
          {lanes.map((l) => (
            <option key={l} value={l}>
              {stages[l]}
            </option>
          ))}
        </select>
      </article>
    );
  }
  return (
    <div className="projects" style={style}>
      <header>
        <h1>Projetos</h1>
        <button className="primary" onClick={() => show('project')}>
          <Plus />
          Novo projeto
        </button>
      </header>
      {!signed ? (
        <p>
          Seus quadros ficam neste navegador.{' '}
          {user ? (
            'Para colaborar, use uma conta com sincronização ativa.'
          ) : (
            <button onClick={onLogin}>Entrar para colaborar</button>
          )}
        </p>
      ) : !online ? (
        <p>Sincronização indisponível. Novos projetos ficam neste navegador.</p>
      ) : (
        chatInviteCode && (
          <div className="row">
            <small>Seu código de convite</small>
            <button
              title="Copiar código"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(chatInviteCode);
                  say('Código copiado.');
                } catch {
                  say('Copie o código exibido ao lado do ícone.');
                }
              }}
            >
              <Copy />
              {chatInviteCode}
            </button>
          </div>
        )
      )}
      {signed && guestProjects.length > 0 && (
        <p>
          Há projetos de visitante neste navegador.{' '}
          <button
            onClick={() =>
              run(async () => {
                const copies = guestProjects.map((board) => ({
                  ...board,
                  id: crypto.randomUUID(),
                  owner: uid,
                  names: { [uid]: user.fullName.slice(0, 120) },
                  members: [uid],
                  tasks: board.tasks.map((task) => ({ ...task, assignee: task.assignee ? uid : '' })),
                }));
                store([...local, ...copies]);
                setGuestProjects([]);
                select(copies[0].id);
                const imported: string[] = JSON.parse(localStorage.getItem(storage + '_imported') || '[]');
                localStorage.setItem(
                  storage + '_imported',
                  JSON.stringify([...imported, ...guestProjects.map((p) => p.id)]),
                );
              })
            }
          >
            Copiar para esta conta
          </button>
        </p>
      )}
      {tickets.map((ticket) => (
        <section key={ticket.id} className="row">
          <strong>
            {ticket.sender} convidou você para {ticket.title}
          </strong>
          <button
            disabled={busy}
            onClick={() =>
              run(async () => {
                await answerInvite(db, ticket, true);
                select(ticket.project);
              })
            }
          >
            Aceitar
          </button>
          <button disabled={busy} onClick={() => run(() => answerInvite(db, ticket, false))}>
            Recusar
          </button>
        </section>
      ))}
      {notice && <p role="status">{notice}</p>}
      {!dialog && error && <p role="alert">{error}</p>}
      {board ? (
        <>
          <div className="row">
            <select
              aria-label="Projeto atual"
              value={board.id}
              onChange={(e) => {
                select(e.target.value);
                say('');
                fail('');
              }}
            >
              {boards.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title}
                </option>
              ))}
            </select>
            {personal && <small>Local</small>}
            {personal && online && (
              <button
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    await createProject(db, personal);
                    store(local.filter((p) => p.id !== personal.id));
                  })
                }
              >
                Sincronizar projeto
              </button>
            )}
            {!board.deleting && (
              <button disabled={busy} onClick={() => show('editProject')}>
                <Pencil />
                Editar projeto
              </button>
            )}
            {board.owner === uid && (
              <button disabled={busy} className="late" onClick={() => show('deleteProject')}>
                <Trash2 />
                {board.deleting ? 'Concluir exclusão' : 'Excluir projeto'}
              </button>
            )}
            {online && !board.deleting && board.owner === uid && (
              <button onClick={() => show('invite')}>
                <UserPlus />
                Convidar pessoa
              </button>
            )}
          </div>
          {board.description && <p className="project-description">{board.description}</p>}
          <div className="row">
            <small>
              {board.members
                .map((id) => board.names[id] + (id === board.owner ? ' (proprietário)' : ''))
                .join(' · ')}
            </small>
          </div>
          {board.deleting ? (
            <p>Exclusão em andamento. Apenas o proprietário pode retomá-la.</p>
          ) : (
            <>
              <div className="row">
                <button aria-pressed={!calendar} onClick={() => toggle(false)}>
                  <Columns3 />
                  Quadro
                </button>
                <button aria-pressed={calendar} onClick={() => toggle(true)}>
                  <CalendarDays />
                  Cronograma
                </button>
                <small>
                  {tasks.filter((t) => t.stage === 'done').length} de {tasks.length} concluídas
                </small>
                <button onClick={() => show('task', emptyTask('todo'))}>
                  <Plus />
                  Nova tarefa
                </button>
              </div>
              {calendar ? (
                <section className="timeline">
                  <h2>Por data de entrega</h2>
                  {!tasks.length && <p>Adicione uma tarefa para começar o cronograma.</p>}
                  {sorted.map(card)}
                </section>
              ) : (
                <div className="lanes">
                  {lanes.map((l) => {
                    const items = sorted.filter((t) => t.stage === l);
                    return (
                      <section
                        key={l}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          const t = tasks.find((task) => task.id === e.dataTransfer.getData('text/plain'));
                          if (t && t.stage !== l) void run(() => save({ ...t, stage: l }));
                        }}
                      >
                        <h2>
                          {stages[l]} · {items.length}
                        </h2>
                        {items.map(card)}
                        <button onClick={() => show('task', emptyTask(l))}>
                          <Plus />
                          Adicionar tarefa
                        </button>
                      </section>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </>
      ) : (
        <section>
          <h2>Crie seu primeiro quadro</h2>
          <p>Organize as etapas, defina os prazos e acompanhe o que já foi entregue.</p>
          <button onClick={() => show('project')}>Criar projeto</button>
        </section>
      )}
      <AccessibleDialog
        visible={!!dialog}
        ariaLabel={title}
        onClose={() => !busy && show(undefined)}
        maxWidth={500}
      >
        <form
          className="projects"
          style={style}
          onSubmit={(e) => {
            e.preventDefault();
            void run(submit);
          }}
        >
          <h2>{title}</h2>
          <fieldset disabled={busy} style={{ minWidth: 0 }}>
            {dialog === 'deleteProject' ? (
              <p>
                Excluir “{original?.title}” para todos os participantes? As tarefas e os convites pendentes
                serão removidos. Esta ação não pode ser desfeita.
              </p>
            ) : dialog === 'delete' ? (
              <p>{draft?.title} será removida do projeto.</p>
            ) : draft && board ? (
              <>
                <label>
                  Título
                  <input
                    autoFocus
                    required
                    maxLength={100}
                    value={draft.title}
                    onChange={(e) => edit({ ...draft, title: e.target.value })}
                  />
                </label>
                <label>
                  Descrição
                  <textarea
                    maxLength={3000}
                    value={draft.notes}
                    onChange={(e) => edit({ ...draft, notes: e.target.value })}
                  />
                </label>
                <div className="row">
                  <label>
                    Início
                    <input
                      required
                      type="date"
                      value={draft.start}
                      onChange={(e) => edit({ ...draft, start: e.target.value })}
                    />
                  </label>
                  <label>
                    Prazo
                    <input
                      required
                      type="date"
                      min={draft.start}
                      value={draft.end}
                      onChange={(e) => edit({ ...draft, end: e.target.value })}
                    />
                  </label>
                </div>
                <label>
                  Responsável
                  <select
                    value={draft.assignee}
                    onChange={(e) => edit({ ...draft, assignee: e.target.value })}
                  >
                    <option value="">Sem responsável</option>
                    {board.members.map((id) => (
                      <option key={id} value={id}>
                        {board.names[id]}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Etapa
                  <select
                    value={draft.stage}
                    onChange={(e) => edit({ ...draft, stage: e.target.value as Stage })}
                  >
                    {lanes.map((l) => (
                      <option key={l} value={l}>
                        {stages[l]}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            ) : (
              <>
                {dialog === 'invite' && (
                  <p>
                    Peça o código exibido em Projetos para seu colega. Ao aceitar, ele poderá editar o projeto
                    e criar, mover, editar ou excluir tarefas.{' '}
                    {personal && 'O quadro local será sincronizado antes do convite.'}
                  </p>
                )}
                <label>
                  {dialog !== 'invite' ? 'Nome do projeto' : 'Código do colega (ORG-XXXXXX)'}
                  <input
                    autoFocus
                    required
                    maxLength={80}
                    value={input}
                    onChange={(e) => type(e.target.value)}
                  />
                </label>
                {dialog === 'invite' && sent.length > 0 && (
                  <>
                    <h2>Convites pendentes</h2>
                    {sent.map((ticket) => (
                      <div className="row" key={ticket.id}>
                        <span>{ticket.recipient}</span>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            run(async () => {
                              await answerInvite(db, ticket, false);
                              say('Convite cancelado.');
                            })
                          }
                        >
                          Cancelar convite
                        </button>
                      </div>
                    ))}
                  </>
                )}
                {dialog !== 'invite' && (
                  <label>
                    Descrição do projeto
                    <textarea
                      value={description}
                      maxLength={1500}
                      placeholder="Objetivos, entregas e contexto para a equipe"
                      onChange={(e) => describe(e.target.value)}
                    />
                  </label>
                )}
              </>
            )}
          </fieldset>
          {error && <p role="alert">{error}</p>}
          <div className="row">
            <button
              disabled={busy}
              className={dialog === 'delete' || dialog === 'deleteProject' ? 'danger-action' : 'primary'}
              type="submit"
            >
              {busy
                ? 'Aguarde…'
                : dialog === 'delete' || dialog === 'deleteProject'
                  ? 'Confirmar exclusão'
                  : dialog === 'invite'
                    ? 'Enviar convite'
                    : 'Salvar'}
            </button>
            <button disabled={busy} type="button" onClick={() => show(undefined)}>
              Cancelar
            </button>
            {dialog === 'task' && !!draft?.revision && (
              <button disabled={busy} type="button" className="late" onClick={() => open('delete')}>
                Excluir tarefa
              </button>
            )}
          </div>
        </form>
      </AccessibleDialog>
    </div>
  );
}
