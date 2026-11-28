'use client';

import { Plus, Trash2 } from 'lucide-react';
import type { Block } from '@/types';
import { fixedConflict, type Issue } from '@/lib/planning';
import { CustomTimeSelect } from './CustomTimeSelect';

export function FixedBlocksConfig({ blocks, setBlocks, issue }: {
  blocks: Block[];
  setBlocks: (blocks: Block[]) => void;
  issue?: Issue;
}) {
  const conflict = fixedConflict(blocks);
  const conflictBlock = conflict && blocks[conflict.index];
  const conflictMessage = conflict && 'Los bloques ' + (conflict.previous + 1) + ' y ' + (conflict.index + 1) + ' se solapan. Ajusta sus horas.';
  const fieldError = issue || (conflictBlock && { field: 'block-' + conflictBlock.id + '-startTime', message: conflictMessage });

  function update(id: string, change: Partial<Block>) {
    setBlocks(blocks.map(block => block.id === id ? { ...block, ...change } : block));
  }

  return (
    <section className="config-card" aria-labelledby="blocks-title">
      <h3 id="blocks-title"><span>02</span> Bloques fijos</h3>
      <p className="config-help">Reserva la hora de tus compromisos. Por ejemplo, una reunión de 12:00 a 13:00.</p>
      {blocks.map((block, index) => {
        const id = 'block-' + block.id;
        return (
          <div className="config-row" key={block.id}>
            <div className="field-row">
              <div className="field">
                <label htmlFor={id}>Nombre del bloque</label>
                <input id={id} value={block.name} placeholder="Ej. Reunión"
                  aria-invalid={fieldError ? fieldError.field === id : undefined}
                  aria-describedby={fieldError && fieldError.field === id ? 'block-error' : undefined}
                  onChange={event => update(block.id, { name: event.target.value })} />
              </div>
              <button className="icon-button" aria-label={'Eliminar bloque ' + (index + 1)}
                onClick={() => setBlocks(blocks.filter(item => item.id !== block.id))}>
                <Trash2 size={17} aria-hidden="true" />
              </button>
            </div>
            <div className="field-row">
              {(['startTime', 'endTime'] as const).map(field => {
                const timeId = id + '-' + field;
                return (
                  <div className="field" key={field}>
                    <label htmlFor={timeId}>{field === 'startTime' ? 'Inicio' : 'Fin'}</label>
                    <CustomTimeSelect id={timeId} value={block[field]} end={field === 'endTime'}
                      errorId={fieldError && fieldError.field === timeId ? 'block-error' : undefined}
                      onChange={value => update(block.id, { [field]: value })} />
                  </div>
                );
              })}
            </div>
            {fieldError && (fieldError.field === id || fieldError.field.startsWith(id + '-')) &&
              <p className="field-error" id="block-error" role="alert">{fieldError.message}</p>}
          </div>
        );
      })}
      {issue?.field === 'blocks-title' && <p className="field-error" role="alert">{issue.message}</p>}
      <button className="button add" onClick={() =>
        setBlocks([...blocks, { id: Math.random().toString(), name: '', startTime: '', endTime: '' }])}>
        <Plus size={17} aria-hidden="true" /> Añadir bloque
      </button>
    </section>
  );
}
