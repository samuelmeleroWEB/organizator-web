import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
import { Task } from '@/types';

export const priorities = ['alta', 'media', 'baja'] as const;
const labels = { alta: 'Alta', media: 'Media', baja: 'Baja' };
const icons = { alta: ArrowUp, media: Minus, baja: ArrowDown };

export function PriorityLabel({ priority }: { priority: Exclude<Task['priority'], ''> }) {
  const Icon = icons[priority];
  return <span className={`priority priority-${priority}`}><Icon size={14} aria-hidden="true" />{labels[priority]}</span>;
}
