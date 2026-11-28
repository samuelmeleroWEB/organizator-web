import type { PlanResponse, PlanningInput, Task } from '../types';

type Interval = { start: number; end: number };
type Placement = { id: string; start: number };
export type Issue = { field: string; message: string };
type ValidatedInput = { data: PlanningInput } | { issue: Issue };

const priorityRank = { alta: 0, media: 1, baja: 2 };
const dayEnd = 24 * 60;

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? value as Record<string, unknown> : {};
}

export function timeMinutes(value: unknown, allowEnd = false): number {
  if (allowEnd && value === '24:00') return dayEnd;
  if (typeof value !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) return NaN;
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
}

export function clockTime(minutes: number) {
  return [Math.floor(minutes / 60), minutes % 60].map(part => String(part).padStart(2, '0')).join(':');
}

function interval(value: { startTime?: unknown; endTime?: unknown }): Interval {
  return { start: timeMinutes(value.startTime), end: timeMinutes(value.endTime, true) };
}

function overlaps(a: Interval, b: Interval) {
  return a.start < b.end && b.start < a.end;
}

function validInterval(value: Interval) {
  return value.end > value.start;
}

export function fixedConflict(blocks: PlanningInput['occupiedBlocks']) {
  for (const [index, block] of blocks.entries()) {
    const current = interval(block);
    if (!validInterval(current)) continue;
    const previous = blocks.findIndex((other, i) => {
      const candidate = interval(other);
      return i < index && validInterval(candidate) && overlaps(current, candidate);
    });
    if (previous !== -1) return { index, previous };
  }
  return null;
}

export function validatePlanningInput(value: unknown): ValidatedInput {
  const { availableWindows, occupiedBlocks, tasks } = record(value);
  const fail = (field: string, message: string) => ({ issue: { field, message } });

  if (!Array.isArray(availableWindows) || !availableWindows.length) {
    return fail('windows-title', 'Añade al menos una franja de horario disponible.');
  }
  if (!Array.isArray(occupiedBlocks)) return fail('blocks-title', 'Revisa los bloques fijos.');
  if (!Array.isArray(tasks) || !tasks.length) return fail('tasks-title', 'Añade al menos una tarea.');

  const data: PlanningInput = { availableWindows: [], occupiedBlocks: [], tasks: [] };
  for (const [index, raw] of availableWindows.entries()) {
    const row = record(raw);
    const id = typeof row.id === 'string' ? row.id : String(index);
    const { start, end } = interval(row);
    if (!(end > start)) {
      const field = Number.isNaN(start) ? 'startTime' : 'endTime';
      return fail('window-' + id + '-' + field, 'Indica la hora de inicio y una hora de fin posterior.');
    }
    data.availableWindows.push({ id, startTime: clockTime(start), endTime: clockTime(end) });
  }

  for (const [index, raw] of occupiedBlocks.entries()) {
    const row = record(raw);
    const id = typeof row.id === 'string' ? row.id : String(index);
    const name = typeof row.name === 'string' ? row.name.trim() : '';
    if (!name) return fail('block-' + id, 'Indica un nombre para el bloque fijo.');
    const { start, end } = interval(row);
    if (!(end > start)) {
      const field = Number.isNaN(start) ? 'startTime' : 'endTime';
      return fail('block-' + id + '-' + field, 'La hora de fin del bloque fijo debe ser posterior a la de inicio.');
    }
    data.occupiedBlocks.push({ id, name, startTime: clockTime(start), endTime: clockTime(end) });
  }

  const conflict = fixedConflict(data.occupiedBlocks);
  if (conflict) {
    const first = data.occupiedBlocks[conflict.previous];
    const second = data.occupiedBlocks[conflict.index];
    return fail('block-' + second.id + '-startTime', '«' + first.name + '» y «' + second.name + '» se solapan. Ajusta sus horas.');
  }

  for (const [index, raw] of tasks.entries()) {
    const row = record(raw);
    const id = typeof row.id === 'string' ? row.id : String(index);
    const name = typeof row.name === 'string' ? row.name.trim() : '';
    if (!name) return fail('task-' + id, 'Indica un nombre para la tarea.');
    const { durationMinutes, priority, deadline } = row;
    if (typeof durationMinutes !== 'number' || !Number.isInteger(durationMinutes) || durationMinutes < 1 || durationMinutes > dayEnd) {
      return fail('duration-' + id, 'Introduce una duración de entre 1 y 1440 minutos enteros.');
    }
    if (priority !== 'alta' && priority !== 'media' && priority !== 'baja' && priority !== '') {
      return fail('task-' + id, 'Elige una prioridad válida.');
    }
    if (deadline !== undefined && deadline !== '' && !(timeMinutes(deadline, true) > 0)) {
      return fail('task-' + id, 'Indica una hora límite válida para la tarea.');
    }
    data.tasks.push({ id: String(index), name, durationMinutes, priority: priority || 'media',
      deadline: typeof deadline === 'string' && deadline ? deadline : undefined });
  }
  return { data };
}

function mergeWindows(windows: PlanningInput['availableWindows']) {
  const merged: Interval[] = [];
  for (const current of windows.map(interval).sort((a, b) => a.start - b.start)) {
    const previous = merged.at(-1);
    if (previous && current.start <= previous.end) {
      previous.end = Math.max(previous.end, current.end);
    } else {
      merged.push(current);
    }
  }
  return merged;
}

function freeIntervals(windows: Interval[], blocks: Interval[]) {
  return windows.flatMap(window => {
    const free: Interval[] = [];
    let start = window.start;
    for (const block of blocks) {
      if (!overlaps(window, block)) continue;
      if (block.start > start) free.push({ start, end: block.start });
      start = Math.max(start, block.end);
    }
    if (start < window.end) free.push({ start, end: window.end });
    return free;
  });
}

function total(intervals: Interval[]) {
  return intervals.reduce((sum, value) => sum + value.end - value.start, 0);
}

function deadlineOf(task: Task) {
  return task.deadline ? timeMinutes(task.deadline, true) : dayEnd;
}

function rank(task: Task) {
  return priorityRank[task.priority || 'media'];
}

function pack(tasks: Task[], free: Interval[]): Placement[] | null {
  const ordered = [...tasks].sort((a, b) => deadlineOf(a) - deadlineOf(b) || rank(a) - rank(b));
  const nextStarts = free.map(slot => slot.start);
  const placements: Placement[] = [];
  let budget = 4_000;

  // Within a gap, earliest deadline first is sufficient. Only gap assignments need backtracking.
  function assign(index: number): boolean {
    if (index === ordered.length) return true;
    if (budget-- <= 0) return false;
    const task = ordered[index];
    for (const [slotIndex, slot] of free.entries()) {
      const start = nextStarts[slotIndex];
      const end = start + task.durationMinutes;
      if (end > Math.min(slot.end, deadlineOf(task))) continue;
      placements.push({ id: task.id, start });
      nextStarts[slotIndex] = end;
      if (assign(index + 1)) return true;
      nextStarts[slotIndex] = start;
      placements.pop();
      if (budget <= 0) break;
    }
    return false;
  }

  return assign(0) ? placements : null;
}

export function preparePlan(data: PlanningInput) {
  const windows = mergeWindows(data.availableWindows);
  const blocks = [...data.occupiedBlocks].sort((a, b) => a.startTime.localeCompare(b.startTime));
  const free = freeIntervals(windows, blocks.map(interval));
  const selected: Task[] = [];
  const pending: Task[] = [];
  const available = total(windows);
  const capacity = total(free);
  let scheduled = 0;
  let local: Placement[] = [];

  for (const task of [...data.tasks].sort((a, b) => rank(a) - rank(b) || deadlineOf(a) - deadlineOf(b))) {
    if (scheduled + task.durationMinutes <= capacity && free.some(slot => Math.min(slot.end, deadlineOf(task)) - slot.start >= task.durationMinutes)) {
      const placements = pack([...selected, task], free);
      if (placements) {
        selected.push(task);
        local = placements;
        scheduled += task.durationMinutes;
        continue;
      }
    }
    pending.push(task);
  }

  function result(placements: Placement[]): PlanResponse {
    const byId = new Map(selected.map(task => [task.id, task]));
    const plan: PlanResponse['plan'] = blocks.map(block => ({
      tipo: 'ocupado', nombre: block.name, prioridad: 'media',
      hora_inicio: block.startTime, hora_fin: block.endTime,
    }));
    for (const placement of placements) {
      const task = byId.get(placement.id)!;
      plan.push({ tipo: 'tarea', nombre: task.name, prioridad: task.priority || 'media',
        hora_inicio: clockTime(placement.start), hora_fin: clockTime(placement.start + task.durationMinutes) });
    }
    plan.sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio));
    return { plan, pending, minutes: { available, fixed: available - capacity, scheduled, free: capacity - scheduled } };
  }

  function accept(proposal: unknown): PlanResponse | null {
    const { placements } = record(proposal);
    if (!Array.isArray(placements) || placements.length !== selected.length) return null;
    const remaining = new Map(selected.map(task => [task.id, task]));
    const used: Interval[] = [];
    const accepted: Placement[] = [];

    for (const raw of placements) {
      const { id, startTime } = record(raw);
      if (typeof id !== 'string') return null;
      const task = remaining.get(id);
      if (!task) return null;
      const start = timeMinutes(startTime);
      const end = start + task.durationMinutes;
    const slot = { start, end };
      if (end > deadlineOf(task) || !free.some(gap => start >= gap.start && end <= gap.end) ||
          used.some(other => overlaps(other, slot))) return null;
      remaining.delete(id);
      used.push(slot);
      accepted.push({ id, start });
    }
    return result(accepted);
  }

  return { local: result(local), accept, selected, free };
}

