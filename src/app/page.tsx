'use client';

import { useState } from 'react';
import type { Task, Block, AvailableWindow, PlanResponse } from '@/types';
import { validatePlanningInput, type Issue } from '@/lib/planning';
import { Header } from '@/components/Header';
import { TimeWindowsConfig } from '@/components/TimeWindowsConfig';
import { FixedBlocksConfig } from '@/components/FixedBlocksConfig';
import { TasksConfig } from '@/components/TasksConfig';
import { PlanResult } from '@/components/PlanResult';

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [windows, setWindows] = useState<AvailableWindow[]>([
    { id: '1', startTime: '09:00', endTime: '18:00' }
  ]);

  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<PlanResponse | null>(null);
  const [issue, setIssue] = useState<Issue>();
  const [error, setError] = useState('');

  const generateDemoPlan = () => {
    setIssue(undefined);
    setError('');
    setLoading(true);
    setTimeout(() => {
      setPlan({
        viable: true,
        advertencias: [],
        plan: [
          {
            hora_inicio: "09:00",
            hora_fin: "10:30",
            tipo: "tarea",
            nombre: "Trabajo Profundo (Alta Concentración)",
            prioridad: "alta",
            notas: "Aprovechamos tu pico de energía matutino."
          },
          {
            hora_inicio: "10:30",
            hora_fin: "10:45",
            tipo: "descanso",
            nombre: "Pausa activa",
            prioridad: "media",
            notas: "Ideal para estirar las piernas y beber agua."
          },
          {
             hora_inicio: "10:45",
             hora_fin: "12:00",
             tipo: "tarea",
             nombre: "Gestión de correos y tareas administrativas",
             prioridad: "media",
             notas: "Agrupadas para no interrumpir el estado de flujo."
          },
          {
             hora_inicio: "12:00",
             hora_fin: "13:00",
             tipo: "ocupado",
             nombre: "Reunión de Equipo diaria",
             prioridad: "media",
             notas: "Bloque fijo que has indicado."
          },
          {
             hora_inicio: "13:00",
             hora_fin: "14:00",
             tipo: "tarea",
             nombre: "Revisión de métricas y lectura ligera",
             prioridad: "baja",
             notas: "Tarea más relajada antes de terminar la mañana."
          }
        ],
        resumen: "La agenda reserva el comienzo de la jornada para el trabajo que exige más concentración. Después de una pausa, agrupa las tareas administrativas y respeta la reunión fija."
      });
      setLoading(false);
    }, 1500);
  }

  const generatePlan = async () => {
    const validated = validatePlanningInput({ tasks, occupiedBlocks: blocks, availableWindows: windows });
    if ('issue' in validated) {
      setIssue(validated.issue);
      document.getElementById(validated.issue.field)?.focus();
      return;
    }

    setIssue(undefined);

    setLoading(true);
    setError('');
    setPlan(null);

    try {
      const response = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: validated.data })
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(typeof data?.planError === 'string'
          ? data.planError
          : 'No pudimos generar la agenda. Vuelve a intentarlo en unos instantes.');
        return;
      }
      if (!Array.isArray(data?.plan)) {
        setError('La agenda recibida está incompleta. Vuelve a pulsar «Generar agenda».');
        return;
      }

      setPlan(data);
    } catch {
      setError('No pudimos conectar con el servidor. Comprueba tu conexión y vuelve a intentarlo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="shell">
      <Header />
      <main>
        <div className="intro">
          <p className="eyebrow">Planificador diario</p>
          <h1>Organiza tu jornada</h1>
          <p>Encuentra un lugar para tus tareas y compromisos en el tiempo que tienes disponible.</p>
        </div>
        <div className="workspace">
          <section className="configuration" aria-labelledby="config-title">
            <h2 id="config-title">Configuración</h2>
            <fieldset className="config-controls" aria-label="Datos de la agenda" disabled={loading}>
              <TimeWindowsConfig windows={windows} setWindows={items => { setIssue(undefined); setWindows(items); }}
                issue={issue?.field.startsWith('window') ? issue : undefined} />
              <FixedBlocksConfig blocks={blocks} setBlocks={items => { setIssue(undefined); setBlocks(items); }}
                issue={issue?.field.startsWith('block') ? issue : undefined} />
              <TasksConfig tasks={tasks} setTasks={items => { setIssue(undefined); setTasks(items); }}
                issue={issue?.field.startsWith('task') || issue?.field.startsWith('duration-') ? issue : undefined}
                generateDemoPlan={generateDemoPlan} generatePlan={generatePlan} />
            </fieldset>
          </section>
          <PlanResult plan={plan} loading={loading} error={error} />
        </div>
      </main>
    </div>
  );
}
