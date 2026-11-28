'use client';

import { Plus, Trash2 } from 'lucide-react';
import type { AvailableWindow } from '@/types';
import type { Issue } from '@/lib/planning';
import { CustomTimeSelect } from './CustomTimeSelect';

export function TimeWindowsConfig({ windows, setWindows, issue }: {
  windows: AvailableWindow[];
  setWindows: (windows: AvailableWindow[]) => void;
  issue?: Issue;
}) {
  return (
    <section className="config-card" aria-labelledby="windows-title">
      <h3 id="windows-title"><span>01</span> Horario disponible</h3>
      <p className="config-help">Indica cuándo puedes hacer tareas. Por ejemplo, de 09:00 a 13:00 y de 15:00 a 18:00. Si dos franjas coinciden, se unen.</p>
      {windows.map((window, index) => (
        <div key={window.id} className="config-row">
          <div className="field-row">
            {(['startTime', 'endTime'] as const).map(field => {
              const id = 'window-' + window.id + '-' + field;
              return (
                <div key={field} className="field">
                  <label htmlFor={id}>{field === 'startTime' ? 'Inicio' : 'Fin'}</label>
                  <CustomTimeSelect id={id} value={window[field]} end={field === 'endTime'}
                    errorId={issue?.field === id ? 'windows-error' : undefined}
                    onChange={value => setWindows(windows.map(item => item.id === window.id ? { ...item, [field]: value } : item))} />
                </div>
              );
            })}
            {windows.length > 1 && (
              <button className="icon-button" aria-label={'Eliminar franja ' + (index + 1)}
                onClick={() => setWindows(windows.filter(item => item.id !== window.id))}>
                <Trash2 size={17} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      ))}
      {issue && <p className="field-error" id="windows-error" role="alert">{issue.message}</p>}
      <button className="button add" onClick={() =>
        setWindows([...windows, { id: Math.random().toString(), startTime: '', endTime: '' }])}>
        <Plus size={17} aria-hidden="true" /> Añadir franja
      </button>
    </section>
  );
}
