import { AlertCircle, BookOpen, CalendarDays, Coffee, ListChecks } from 'lucide-react';
import { PlanItem, PlanResponse } from '@/types';
import { priorities, PriorityLabel } from './PriorityLabel';

const kinds = {
  tarea: { label: 'Tarea', Icon: ListChecks },
  descanso: { label: 'Descanso', Icon: Coffee },
  ocupado: { label: 'Bloque fijo', Icon: CalendarDays },
};

function formatDuration(start: string, end: string) {
  if (!/^\d{2}:\d{2}$/.test(start) || !/^\d{2}:\d{2}$/.test(end)) return null;
  const [startHour, startMinute] = start.split(':').map(Number);
  const [endHour, endMinute] = end.split(':').map(Number);
  const duration = (endHour - startHour) * 60 + endMinute - startMinute;
  if (duration <= 0) return null;
  const hours = Math.floor(duration / 60);
  const minutes = duration % 60;
  return [hours ? `${hours} h` : '', minutes ? `${minutes} min` : ''].filter(Boolean).join(' ');
}

function AgendaRow({ item }: { item: PlanItem }) {
  const { label, Icon } = kinds[item.tipo] ?? kinds.tarea;
  const duration = formatDuration(item.hora_inicio, item.hora_fin);

  return (
    <li className={`agenda-row kind-${item.tipo}`}>
      <div className="agenda-times">
        {item.hora_inicio && <time aria-label={`Inicio ${item.hora_inicio}`}>{item.hora_inicio}</time>}
        {item.hora_fin && <time aria-label={`Fin ${item.hora_fin}`}>{item.hora_fin}</time>}
      </div>
      <div className="agenda-entry">
        <div className="entry-meta">
          <span className="entry-kind"><Icon size={14} aria-hidden="true" />{label}</span>
          {duration && <span>{duration}</span>}
          {item.tipo === 'tarea' && priorities.includes(item.prioridad) && <PriorityLabel priority={item.prioridad} />}
        </div>
        <h3>{item.nombre}</h3>
        {item.notas && <p>{item.notas}</p>}
      </div>
    </li>
  );
}

function AgendaPlaceholder({ loading }: { loading: boolean }) {
  return (
    <ol className={`agenda-list placeholder ${loading ? 'skeleton' : 'ruled'}`} aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <li className="agenda-row" key={index}>
          <div className="agenda-times">
            <span className="bone start" /><span className="bone end" />
          </div>
          <div className="agenda-entry">
            {loading && <>
              <div className="entry-meta"><span className="bone category" /><span className="bone length" />{[0, 2, 4].includes(index) && <span className="bone importance" />}</div>
              <span className="bone name" /><span className="bone note" />
            </>}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function PlanResult({ plan, loading, error }: {
  plan: PlanResponse | null;
  loading: boolean;
  error: string;
}) {
  const status = loading ? 'Preparando la agenda.' : error ? '' : plan ? 'Agenda lista.' : '';
  const empty = !loading && !error && !plan;

  return (
    <section className="agenda" id="agenda" aria-labelledby="agenda-title">
      <p className="sr-only" role="status">{status}</p>
      <div aria-busy={loading}>
        <div className="agenda-header">
          <BookOpen size={22} aria-hidden="true" />
          <h2 id="agenda-title">Tu agenda</h2>
        </div>
        <div className="agenda-body">
          <div className={`agenda-summary ${loading ? 'skeleton' : ''}`}>
            <h3>{error ? 'No se pudo generar la agenda' : 'Resumen'}</h3>
            {loading ? (
              <div className="summary-bones" aria-hidden="true">
                <span className="bone" /><span className="bone" /><span className="bone" />
              </div>
            ) : error ? (
              <p className="agenda-error" role="alert"><AlertCircle size={18} aria-hidden="true" />{error}</p>
            ) : (
              <p>{plan?.resumen || (empty ? 'Define tus turnos, añade tus compromisos y organiza las tareas del día. Si quieres ver un ejemplo, abre la demo.' : 'El plan no incluye un resumen.')}</p>
            )}
          </div>
          {!loading && plan && (!plan.viable || plan.advertencias?.length > 0) && (
            <aside className="agenda-warning">
              <h3>{plan.viable ? 'Avisos' : 'La agenda no cabe en los turnos'}</h3>
              {!!plan.advertencias?.length && <ul>{plan.advertencias.map((message, index) => <li key={index}>{message}</li>)}</ul>}
            </aside>
          )}
          <div className="agenda-table-head" aria-hidden="true"><span>Hora</span><span>Plan del día</span></div>
          {loading || !plan ? <AgendaPlaceholder loading={loading} /> : (
            plan.plan.length > 0 ? (
              <ol className="agenda-list">
                {plan.plan.map((item, index) => <AgendaRow key={index} item={item} />)}
              </ol>
            ) : <p className="agenda-no-items">La agenda no tiene bloques programados.</p>
          )}
          <div className="agenda-end">
            {loading ? <span className="bone" aria-hidden="true" /> :
              plan?.plan.length ? <span>Fin de la jornada</span> :
              <span>{error ? 'Pendiente de generar' : 'Sin agenda generada'}</span>}
          </div>
        </div>
      </div>
    </section>
  );
}
