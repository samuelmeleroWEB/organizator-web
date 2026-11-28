'use client';

import { BookOpen, ListChecks, Plus, Trash2 } from 'lucide-react';
import { Task } from '@/types';
import type { Issue } from '@/lib/planning';
import { priorities, PriorityLabel } from './PriorityLabel';

const durations = [15, 30, 45, 60, 90, 120];

export function TasksConfig({ tasks, setTasks, issue, generateDemoPlan, generatePlan }: {
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
  issue?: Issue;
  generateDemoPlan: () => void;
  generatePlan: () => void;
}) {
  function update(id: string, change: Partial<Task>) {
    setTasks(tasks.map(task => task.id === id ? { ...task, ...change } : task));
  }

  return (
    <section className="config-card" aria-labelledby="tasks-title">
      <h3 id="tasks-title"><span>03</span> Tareas</h3>
      <p className="config-help">Indica cuánto tardas y qué importa más. Por ejemplo, revisar un informe puede llevar 45 min y tener prioridad alta.</p>
      {tasks.map((task, index) => {
        const id = `task-${task.id}`;
        const durationId = `duration-${task.id}`;
        const invalidName = issue?.field === id;
        const invalidDuration = issue?.field === durationId;
        return (
          <div className="config-row" key={task.id}>
            <div className="field-row">
              <div className="field">
                <label htmlFor={id}>Nombre de la tarea</label>
                <input id={id} value={task.name} placeholder="Ej. Revisar el informe"
                  aria-invalid={invalidName} aria-describedby={invalidName ? `${id}-error` : undefined}
                  onChange={event => update(task.id, { name: event.target.value })} />
              </div>
              <button className="icon-button" aria-label={`Eliminar tarea ${index + 1}`} onClick={() => {
                setTasks(tasks.filter(item => item.id !== task.id));
              }}><Trash2 size={17} aria-hidden="true" /></button>
            </div>
            {invalidName && <p id={`${id}-error`} className="field-error" role="alert">{issue.message}</p>}
            <fieldset>
              <legend>Duración estimada</legend>
              <div className="options">
                {durations.map(minutes => (
                  <button key={minutes} className="option" aria-pressed={task.durationMinutes === minutes}
                    onClick={() => update(task.id, { durationMinutes: minutes })}>{minutes} min</button>
                ))}
                <input id={durationId} className="duration" type="number" min="1" max="1440" step="1"
                  aria-label="Duración personalizada en minutos" aria-invalid={invalidDuration}
                  aria-describedby={invalidDuration ? `${durationId}-error` : undefined}
                  placeholder="Min" value={task.durationMinutes || ''}
                  onChange={event => update(task.id, { durationMinutes: Number(event.target.value) })} />
              </div>
              {invalidDuration && <p id={`${durationId}-error`} className="field-error" role="alert">{issue.message}</p>}
            </fieldset>
            <fieldset>
              <legend>Prioridad</legend>
              <div className="options">
                {priorities.map(priority => (
                  <button key={priority} className="option" aria-pressed={task.priority === priority}
                    onClick={() => update(task.id, { priority })}><PriorityLabel priority={priority} /></button>
                ))}
              </div>
            </fieldset>
          </div>
        );
      })}
      <button className="button add" onClick={() => {
        setTasks([...tasks, { id: Math.random().toString(), name: '', durationMinutes: 60, priority: 'media' }]);
      }}><Plus size={17} aria-hidden="true" /> Añadir tarea</button>

      <div className="action-row">
        <button className="button primary" disabled={tasks.length === 0} onClick={generatePlan}>
          <ListChecks size={18} aria-hidden="true" /> Generar agenda
        </button>
        <button className="button secondary" onClick={generateDemoPlan} aria-controls="agenda">
          <BookOpen size={17} aria-hidden="true" /> Ver demo
        </button>
      </div>
    </section>
  );
}
