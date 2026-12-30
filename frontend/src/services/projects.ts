import {
  arrayUnion,
  collection,
  getDocsFromServer,
  limit,
  runTransaction,
  doc,
  FieldPath,
  getDoc,
  onSnapshot,
  query,
  setDoc,
  where,
  writeBatch,
  type Firestore,
} from 'firebase/firestore';
import { normalizeInvite } from './firestoreChat.ts';

export const stages = { todo: 'A fazer', doing: 'Em andamento', done: 'Concluídas' };
export type Stage = keyof typeof stages;
export type Project = {
  id: string;
  title: string;
  description?: string;
  deleting?: boolean;
  owner: string;
  members: string[];
  names: Record<string, string>;
};
export type Task = {
  id: string;
  title: string;
  notes: string;
  stage: Stage;
  start: string;
  end: string;
  assignee: string;
  revision: number;
};
export type Ticket = {
  id: string;
  project: string;
  title: string;
  sender: string;
  recipient: string;
  uid: string;
};
export type Board = Project & { tasks: Task[] };

export function localDate(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

export function watchProjects(
  db: Firestore,
  uid: string,
  receive: (items: Project[]) => void,
  fail: () => void,
) {
  return onSnapshot(
    query(collection(db, 'projects'), where('members', 'array-contains', uid)),
    { includeMetadataChanges: true },
    (snap) => {
      // Wait for the committed membership before subscribing to the protected tasks.
      if (snap.metadata.hasPendingWrites || snap.metadata.fromCache) return;
      receive(snap.docs.map((d) => ({ ...d.data(), id: d.id }) as Project));
    },
    fail,
  );
}

export function watchTickets(
  db: Firestore,
  uid: string,
  receive: (items: Ticket[]) => void,
  fail: () => void,
) {
  return onSnapshot(
    query(collection(db, 'projectInvites'), where('uid', '==', uid)),
    { includeMetadataChanges: true },
    (snap) => {
      // An invite may have been accepted or revoked on another device.
      if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) return;
      receive(snap.docs.map((d) => ({ ...d.data(), id: d.id }) as Ticket));
    },
    fail,
  );
}

export function watchSentInvites(
  db: Firestore,
  id: string,
  receive: (items: Ticket[]) => void,
  fail: () => void,
) {
  return onSnapshot(
    query(collection(db, 'projectInvites'), where('project', '==', id)),
    { includeMetadataChanges: true },
    (snap) => {
      // An invite may have been accepted or revoked on another device.
      if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) return;
      receive(snap.docs.map((d) => ({ ...d.data(), id: d.id }) as Ticket));
    },
    fail,
  );
}

export function watchTasks(db: Firestore, id: string, receive: (items: Task[]) => void, fail: () => void) {
  return onSnapshot(
    collection(db, 'projects', id, 'tasks'),
    (snap) => receive(snap.docs.map((d) => ({ ...d.data(), id: d.id }) as Task)),
    fail,
  );
}

export async function createProject(db: Firestore, board: Board) {
  const { id, tasks, ...project } = board;
  const ref = doc(db, 'projects', id);
  const batch = writeBatch(db);
  batch.set(ref, project);
  for (const { id: taskId, ...data } of tasks) batch.set(doc(ref, 'tasks', taskId), { ...data, revision: 1 });
  await batch.commit();
}

export async function inviteMember(db: Firestore, project: Project, code: string) {
  const peer = (await getDoc(doc(db, 'invites', normalizeInvite(code)))).data();
  if (!peer) throw new RangeError('Código não encontrado.');
  const uid = peer.ownerUid;
  if (project.members.includes(uid)) throw new RangeError('Essa pessoa já participa do projeto.');
  await setDoc(doc(db, 'projectInvites', project.id + '_' + uid), {
    uid,
    project: project.id,
    title: project.title,
    sender: project.names[project.owner],
    recipient: peer.displayName,
  });
}

export async function answerInvite(db: Firestore, ticket: Ticket, accept: boolean) {
  const batch = writeBatch(db);
  if (accept)
    batch.update(
      doc(db, 'projects', ticket.project),
      'members',
      arrayUnion(ticket.uid),
      new FieldPath('names', ticket.uid),
      ticket.recipient,
    );
  batch.delete(doc(db, 'projectInvites', ticket.id));
  await batch.commit();
}

export function writeTask(db: Firestore, project: string, task: Task, remove = false) {
  const { id, ...data } = task;
  const ref = doc(db, 'projects', project, 'tasks', id);
  if (!remove) return setDoc(ref, data);
  return runTransaction(db, async (tx) => {
    const current = await tx.get(ref);
    if (!current.exists() || current.data().revision !== task.revision)
      throw new RangeError('A tarefa mudou. Feche a janela e confira a versão atual antes de excluir.');
    tx.delete(ref);
  });
}

export function editProject(db: Firestore, original: Project, title: string, description: string) {
  const ref = doc(db, 'projects', original.id);
  return runTransaction(db, async (tx) => {
    const current = (await tx.get(ref)).data();
    if (
      !current ||
      current.deleting ||
      current.title !== original.title ||
      (current.description ?? '') !== (original.description ?? '')
    )
      throw new RangeError('O projeto mudou. Feche a janela para conferir os dados atuais.');
    tx.update(ref, { title, description });
  });
}

export async function deleteProject(db: Firestore, id: string) {
  const ref = doc(db, 'projects', id);
  // Lock the board first. Retrying after a network interruption resumes the cleanup.
  await runTransaction(db, async (tx) => {
    const project = await tx.get(ref);
    if (!project.data()?.deleting) tx.update(ref, { deleting: true });
  });
  for (const source of [
    collection(ref, 'tasks'),
    query(collection(db, 'projectInvites'), where('project', '==', id)),
  ]) {
    while (true) {
      const page = await getDocsFromServer(query(source, limit(200)));
      if (page.empty) break;
      const batch = writeBatch(db);
      for (const item of page.docs) batch.delete(item.ref);
      await batch.commit();
    }
  }
  const batch = writeBatch(db);
  batch.delete(ref);
  await batch.commit();
}
