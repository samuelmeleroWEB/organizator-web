'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { AvailableWindow } from '@/types';
import { CustomTimeSelect } from './CustomTimeSelect';

export function TimeWindowsConfig({ windows, setWindows }: {
  windows: AvailableWindow[];
  setWindows: (windows: AvailableWindow[]) => void;
}) {
  const [error, setError] = useState('');

  function addWindow() {
    const last = windows.at(-1);
    if (last && (!last.startTime || !last.endTime)) {
      setError('Indica la hora de inicio y de fin.');
      return;
    }
    if (last && last.endTime <= last.startTime) {
      setError('La hora de fin debe ser posterior a la de inicio.');
      return;
    }
    if (windows.some(window => window.startTime === '16:00' && window.endTime === '19:00')) {
      setError('Ya existe un turno con ese horario.');
      return;
    }
    setError('');
    setWindows([...windows, { id: Math.random().toString(), startTime: '16:00', endTime: '19:00' }]);
  }

  return (
    <section className="config-card" aria-labelledby="windows-title">
      <h3 id="windows-title"><span>01</span> Turnos</h3>
      {windows.map((window, index) => (
        <div key={window.id} className="config-row">
          <div className="field-row">
            {(['startTime', 'endTime'] as const).map((field, i) => {
              const id = `window-${window.id}-${field}`;
              return (
                <div key={field} className="field">
                  <label htmlFor={id}>{i === 0 ? 'Inicio' : 'Fin'}</label>
                  <CustomTimeSelect id={id} value={window[field]}
                    errorId={error && index === windows.length - 1 && !error.startsWith('Ya') ? 'windows-error' : undefined}
                    onChange={value => {
                      setError('');
                      setWindows(windows.map(item => item.id === window.id ? { ...item, [field]: value } : item));
                    }} />
                </div>
              );
            })}
            {windows.length > 1 && (
              <button className="icon-button" aria-label={`Eliminar turno ${index + 1}`} onClick={() => {
                setError('');
                setWindows(windows.filter(item => item.id !== window.id));
              }}><Trash2 size={17} aria-hidden="true" /></button>
            )}
          </div>
        </div>
      ))}
      {error && <p className="field-error" id="windows-error" role="alert">{error}</p>}
      <button className="button add" onClick={addWindow}><Plus size={17} aria-hidden="true" /> Añadir turno</button>
    </section>
  );
}
