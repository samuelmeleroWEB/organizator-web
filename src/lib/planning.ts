import type { PlanningInput } from '../types';

type Interval = { start: number; end: number };
export type Issue = { field: string; message: string };
type ValidatedInput = { data: PlanningInput } | { issue: Issue };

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
