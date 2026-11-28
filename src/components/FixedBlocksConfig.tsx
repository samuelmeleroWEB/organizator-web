'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Block } from '@/types';
import { CustomTimeSelect } from './CustomTimeSelect';

export function FixedBlocksConfig({ blocks, setBlocks }: {
  blocks: Block[];
  setBlocks: (blocks: Block[]) => void;
}) {
  const [error, setError] = useState<{ field: 'name' | 'time'; message: string } | null>(null);

  function addBlock() {
    const last = blocks.at(-1);
    if (last && !last.name.trim()) {
      setError({ field: 'name', message: 'Indica un nombre para el bloque.' });
      return;
    }
    if (last && (!last.startTime || !last.endTime)) {
      setError({ field: 'time', message: 'Indica la hora de inicio y de fin.' });
      return;
    }
    if (last && last.endTime <= last.startTime) {
      setError({ field: 'time', message: 'La hora de fin debe ser posterior a la de inicio.' });
      return;
    }
    setError(null);
    setBlocks([...blocks, { id: Math.random().toString(), name: '', startTime: '12:00', endTime: '13:00' }]);
  }

  function update(id: string, change: Partial<Block>) {
    setError(null);
    setBlocks(blocks.map(block => block.id === id ? { ...block, ...change } : block));
  }

  return (
    <section className="config-card" aria-labelledby="blocks-title">
      <h3 id="blocks-title"><span>02</span> Bloques fijos</h3>
      {blocks.length === 0 && <p className="config-empty">Aún no hay bloques fijos.</p>}
      {blocks.map((block, index) => {
        const id = `block-${block.id}`;
        const rowError = index === blocks.length - 1 ? error : null;
        return (
          <div className="config-row" key={block.id}>
            <div className="field-row">
              <div className="field">
                <label htmlFor={id}>Nombre del bloque</label>
                <input id={id} value={block.name} placeholder="Ej. Reunión"
                  aria-invalid={rowError?.field === 'name'}
                  aria-describedby={rowError?.field === 'name' ? 'block-error' : undefined}
                  onChange={event => update(block.id, { name: event.target.value })} />
              </div>
              <button className="icon-button" aria-label={`Eliminar bloque ${index + 1}`} onClick={() => {
                setError(null);
                setBlocks(blocks.filter(item => item.id !== block.id));
              }}><Trash2 size={17} aria-hidden="true" /></button>
            </div>
            <div className="field-row">
              {(['startTime', 'endTime'] as const).map((field, i) => (
                <div className="field" key={field}>
                  <label htmlFor={`${id}-${field}`}>{i === 0 ? 'Inicio' : 'Fin'}</label>
                  <CustomTimeSelect id={`${id}-${field}`} value={block[field]}
                    errorId={rowError?.field === 'time' ? 'block-error' : undefined}
                    onChange={value => update(block.id, { [field]: value })} />
                </div>
              ))}
            </div>
            {rowError && <p className="field-error" id="block-error" role="alert">{rowError.message}</p>}
          </div>
        );
      })}
      <button className="button add" onClick={addBlock}><Plus size={17} aria-hidden="true" /> Añadir bloque</button>
    </section>
  );
}
