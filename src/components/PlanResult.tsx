import { AlertCircle, BookOpen, CalendarDays, ListChecks } from 'lucide-react';
import type { PlanItem, PlanResponse } from '@/types';
import { timeMinutes } from '@/lib/planning';
import { PriorityLabel } from './PriorityLabel';

function formatDuration(duration: number) {
  const hours = Math.floor(duration / 60);
  const minutes = duration % 60;
  return [hours ? hours + ' h' : '', minutes || !hours ? minutes + ' min' : ''].filter(Boolean).join(' ');
}

function AgendaRow({ item }: { item: PlanItem }) {
  const isTask = item.tipo === 'tarea';
  const Icon = isTask ? ListChecks : CalendarDays;
  const duration = timeMinutes(item.hora_fin, true) - timeMinutes(item.hora_inicio);

  return (
    <li className={'agenda-row kind-' + item.tipo}>
      <div className="agenda-times">
        <time className="loading-line" aria-label={'Inicio ' + item.hora_inicio}>{item.hora_inicio}</time>
        <time className="loading-line" aria-label={'Fin ' + item.hora_fin}>{item.hora_fin}</time>
      </div>
      <div className="agenda-entry">
        <div className="entry-meta">
          <span className="entry-kind loading-line"><Icon size={14} aria-hidden="true" />{isTask ? 'Tarea' : 'Bloque fijo'}</span>
          <span className="loading-line">{formatDuration(duration)}</span>
          {isTask && <span className="loading-line"><PriorityLabel priority={item.prioridad} /></span>}
        </div>
        <h3 className="loading-line">{item.nombre}</h3>
      </div>
    </li>
  );
}

export function PlanResult({ plan, loading, error, demo }: {
  plan: PlanResponse | null;
  loading: boolean;
  error: string;
  demo: boolean;
}) {
  const status = loading ? 'Preparando la agenda.' : plan && !error ? 'Agenda lista.' : '';
  const minutes = plan?.minutes;

  return (
    <section className="agenda" id="agenda" aria-labelledby="agenda-title">
      <p className="sr-only" role="status">{status}</p>
      <div className="agenda-header">
        <BookOpen size={22} aria-hidden="true" />
        <h2 id="agenda-title">{demo ? 'Agenda de ejemplo' : 'Tu agenda'}</h2>
      </div>
      <div className={'agenda-body' + (loading ? ' skeleton' : '')} aria-busy={loading}>
        <div className="agenda-summary">
          <h3>Resumen</h3>
          {minutes ? (
            <>
              <p className="loading-line">{demo
                ? 'Las franjas de 09:00 a 11:00 y de 10:00 a 12:00 se unen. De 15:00 a 16:00 hay otra hora. La reunión conserva su horario y las tareas prioritarias se asignan primero.'
                : 'El tiempo ocupado suma las tareas programadas y la parte de tus compromisos que coincide con el horario disponible.'}</p>
              <dl className="agenda-totals" aria-hidden={loading || undefined}>
                <div><dt>Horario disponible</dt><dd className="loading-line">{formatDuration(minutes.available)}</dd></div>
                <div><dt>Tiempo ocupado</dt><dd className="loading-line">{formatDuration(minutes.scheduled + minutes.fixed)}</dd></div>
                <div><dt>Tiempo libre</dt><dd className="loading-line">{formatDuration(minutes.free)}</dd></div>
              </dl>
              <p className="loading-line">{formatDuration(minutes.scheduled)} en tareas y {formatDuration(minutes.fixed)} en bloques fijos dentro del horario.</p>
            </>
          ) : <p>Indica tu horario disponible, añade tus compromisos y organiza las tareas del día. Abre la demo para ver cómo se asignan los huecos.</p>}
        </div>
        <div className="agenda-table-head" aria-hidden="true"><span>Hora</span><span>Plan del día</span></div>
        {plan ? (
          plan.plan.length ? (
            <ol key={loading ? 'preview' : 'result'} className="agenda-list" aria-hidden={loading || undefined}>
              {plan.plan.map((item, index) => <AgendaRow key={index} item={item} />)}
            </ol>
          ) : <p className="agenda-no-items">La agenda no tiene bloques programados.</p>
        ) : (
          <ol className="agenda-list placeholder ruled" aria-hidden="true">
            {Array.from({ length: 3 }, (_, index) => (
              <li className="agenda-row" key={index}><div /><div className="agenda-entry" /></li>
            ))}
          </ol>
        )}
        {!!plan?.pending.length && (
          <aside className="agenda-warning" aria-hidden={loading || undefined}>
            <h3>Pendientes de programar</h3>
            <p className="loading-line">Quedan fuera las tareas para las que falta un hueco seguido con tiempo suficiente{plan.pending.some(task => task.deadline) ? ' antes de su hora límite' : ''}.</p>
            <ul>
              {plan.pending.map(task => (
                <li key={task.id} className="loading-line">
                  <strong>{task.name}</strong> · {formatDuration(task.durationMinutes)} · <PriorityLabel priority={task.priority || 'media'} />
                </li>
              ))}
            </ul>
          </aside>
        )}
        <div className="agenda-end">
          {plan?.plan.length ? 'Fin de la agenda' : !plan ? 'Sin agenda generada' : null}
        </div>
        {error && <p className="agenda-error" role="alert"><AlertCircle size={18} aria-hidden="true" />{error}</p>}
      </div>
    </section>
  );
}
