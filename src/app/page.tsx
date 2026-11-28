'use client';

import { useState } from 'react';
import type { Task, Block, AvailableWindow, PlanResponse, PlanningInput } from '@/types';
import { preparePlan, validatePlanningInput, type Issue } from '@/lib/planning';
import { Header } from '@/components/Header';
import { TimeWindowsConfig } from '@/components/TimeWindowsConfig';
import { FixedBlocksConfig } from '@/components/FixedBlocksConfig';
import { TasksConfig } from '@/components/TasksConfig';
import { PlanResult } from '@/components/PlanResult';

const demoInput: PlanningInput = {
  availableWindows: [
    { id: 'a', startTime: '09:00', endTime: '11:00' },
    { id: 'b', startTime: '10:00', endTime: '12:00' },
    { id: 'c', startTime: '15:00', endTime: '16:00' },
  ],
  occupiedBlocks: [{ id: 'a', name: 'Reunión de equipo', startTime: '10:30', endTime: '11:30' }],
  tasks: [
    { id: '0', name: 'Revisar el informe', durationMinutes: 90, priority: 'alta' },
    { id: '1', name: 'Responder correos', durationMinutes: 45, priority: 'media' },
    { id: '2', name: 'Preparar la presentación', durationMinutes: 60, priority: 'baja' },
  ],
};

const connectionError = 'Ha habido un problema al conectar con el servidor. Puedes usar esta agenda calculada en tu dispositivo.';

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [windows, setWindows] = useState<AvailableWindow[]>([
    { id: '1', startTime: '09:00', endTime: '18:00' },
  ]);
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<PlanResponse | null>(null);
  const [demo, setDemo] = useState(false);
  const [issue, setIssue] = useState<Issue>();
  const [error, setError] = useState('');

  function generateDemoPlan() {
    setIssue(undefined);
    setError('');
    setDemo(true);
    setPlan(preparePlan(demoInput).local);
  }

  async function generatePlan() {
    const validated = validatePlanningInput({ tasks, occupiedBlocks: blocks, availableWindows: windows });
    if ('issue' in validated) {
      setIssue(validated.issue);
      document.getElementById(validated.issue.field)?.focus();
      return;
    }

    setIssue(undefined);
    setError('');
    setDemo(false);
    const preview = preparePlan(validated.data);
    setPlan(preview.local);
    if (!preview.selected.length) return;
    setLoading(true);

    try {
      const response = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: validated.data }),
      });
      const result = await response.json();
      if (!response.ok || !Array.isArray(result?.plan)) {
        setError(connectionError);
        return;
      }
      setPlan(result);
    } catch {
      setError(connectionError);
    } finally {
      setLoading(false);
    }
  }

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
          <PlanResult plan={plan} loading={loading} error={error} demo={demo} />
        </div>
      </main>
    </div>
  );
}
