'use client';

import { useState, useEffect, useRef } from 'react';
import { Task, Block, AvailableWindow, PlanResponse } from '@/types';
import { Header } from '@/components/Header';
import { TimeWindowsConfig } from '@/components/TimeWindowsConfig';
import { FixedBlocksConfig } from '@/components/FixedBlocksConfig';
import { TasksConfig } from '@/components/TasksConfig';
import { PlanResult } from '@/components/PlanResult';

export default function Home() {
  const credentials = useRef({ apiKey: '', model: 'gpt-4o-mini' });

  const [tasks, setTasks] = useState<Task[]>([]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [windows, setWindows] = useState<AvailableWindow[]>([
    { id: '1', startTime: '09:00', endTime: '18:00' }
  ]);

  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<PlanResponse | null>(null);
  const [error, setError] = useState('');

  // Auto-load config from localStorage
  useEffect(() => {
    const savedKey = localStorage.getItem('organizator_api_key');
    const savedModel = localStorage.getItem('organizator_model');
    if (savedKey) credentials.current.apiKey = savedKey;
    if (savedModel) credentials.current.model = savedModel;
  }, []);

  const generateDemoPlan = () => {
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

    setLoading(true);
    setError('');
    setPlan(null);

    try {
      const response = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey: credentials.current.apiKey,
          model: credentials.current.model,
          data: { tasks, occupiedBlocks: blocks, availableWindows: windows }
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Error al generar el plan');
      }

      setPlan(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Ocurrió un error inesperado');
      }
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
            <TimeWindowsConfig windows={windows} setWindows={setWindows} />
            <FixedBlocksConfig blocks={blocks} setBlocks={setBlocks} />
            <TasksConfig tasks={tasks} setTasks={setTasks} loading={loading}
              generateDemoPlan={generateDemoPlan} generatePlan={generatePlan} />
          </section>
          <PlanResult plan={plan} loading={loading} error={error} />
        </div>
      </main>
    </div>
  );
}
