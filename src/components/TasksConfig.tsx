'use client';

import { useState } from 'react';
import { BookOpen, ListChecks, Plus, Trash2 } from 'lucide-react';
import { Task } from '@/types';
import { priorities, PriorityLabel } from './PriorityLabel';

const durations = [15, 30, 45, 60, 90, 120];

export function TasksConfig({ tasks, setTasks, loading, generateDemoPlan, generatePlan }: {
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
  loading: boolean;
  generateDemoPlan: () => void;
  generatePlan: () => void;
}) {
  const [invalidIds, setInvalidIds] = useState<string[]>([]);

  function update(id: string, change: Partial<Task>) {
    setTasks(tasks.map(task => task.id === id ? { ...task, ...change } : task));
  }

  function validate(candidates: Task[]) {
    const invalid = candidates.filter(task => !task.name.trim());
    if (invalid.length === 0) return true;
    setInvalidIds(ids => [...new Set([...ids, ...invalid.map(task => task.id)])]);
    document.getElementById(`task-${invalid[0].id}`)?.focus();
    return false;
  }

  return (
    <section className="config-card" aria-labelledby="tasks-title">
      <h3 id="tasks-title"><span>03</span> Tareas</h3>
      {tasks.length === 0 && <p className="config-empty">Añade las tareas que quieras organizar.</p>}
      {tasks.map((task, index) => {
        const id = `task-${task.id}`;
        const invalid = invalidIds.includes(task.id);
        return (
          <div className="config-row" key={task.id}>
            <div className="field-row">
              <div className="field">
                <label htmlFor={id}>Nombre de la tarea</label>
                <input id={id} value={task.name} placeholder="Ej. Revisar el informe"
                  aria-invalid={invalid} aria-describedby={invalid ? `${id}-error` : undefined}
                  onChange={event => {
                    update(task.id, { name: event.target.value });
                    setInvalidIds(ids => ids.filter(item => item !== task.id));
                  }} />
              </div>
              <button className="icon-button" aria-label={`Eliminar tarea ${index + 1}`} onClick={() => {
                setTasks(tasks.filter(item => item.id !== task.id));
                setInvalidIds(ids => ids.filter(item => item !== task.id));
              }}><Trash2 size={17} aria-hidden="true" /></button>
            </div>
            {invalid && <p id={`${id}-error`} className="field-error" role="alert">Indica un nombre para la tarea.</p>}
            <fieldset>
              <legend>Duración estimada</legend>
              <div className="options">
                {durations.map(minutes => (
                  <button key={minutes} className="option" aria-pressed={task.durationMinutes === minutes}
                    onClick={() => update(task.id, { durationMinutes: minutes })}>{minutes} min</button>
                ))}
                <input className="duration" type="number" min="1" aria-label="Duración personalizada en minutos"
                  placeholder="Min" value={task.durationMinutes || ''}
                  onChange={event => update(task.id, { durationMinutes: parseInt(event.target.value, 10) || 0 })} />
              </div>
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
        if (validate(tasks.slice(-1))) {
          setTasks([...tasks, { id: Math.random().toString(), name: '', durationMinutes: 60, priority: 'media' }]);
        }
      }}><Plus size={17} aria-hidden="true" /> Añadir tarea</button>

      <div className="action-row">
        <button className="button primary" disabled={loading || tasks.length === 0}
          onClick={() => { if (validate(tasks)) generatePlan(); }}>
          <ListChecks size={18} aria-hidden="true" /> Generar agenda
        </button>
        <button className="button secondary" disabled={loading} onClick={generateDemoPlan} aria-controls="agenda">
          <BookOpen size={17} aria-hidden="true" /> Ver demo
        </button>
      </div>
    </section>
  );
}
