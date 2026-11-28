'use client';

import { ChevronDown } from 'lucide-react';

const times = Array.from({ length: 48 }, (_, slot) =>
  `${String(Math.floor(slot / 2)).padStart(2, '0')}:${slot % 2 ? '30' : '00'}`
);

interface CustomTimeSelectProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  errorId?: string;
}

export function CustomTimeSelect({ id, value, onChange, errorId }: CustomTimeSelectProps) {
  return (
    <div className="time-select">
      <select id={id} value={value} onChange={event => onChange(event.target.value)}
        aria-invalid={Boolean(errorId)} aria-describedby={errorId}>
        {!times.includes(value) && <option value={value}>{value || 'Selecciona una hora'}</option>}
        {times.map(time => <option key={time}>{time}</option>)}
      </select>
      <ChevronDown size={15} aria-hidden="true" />
    </div>
  );
}
