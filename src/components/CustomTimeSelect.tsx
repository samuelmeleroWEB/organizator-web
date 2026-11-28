'use client';

import { ChevronDown } from 'lucide-react';

const times = Array.from({ length: 96 }, (_, slot) =>
  `${String(Math.floor(slot / 4)).padStart(2, '0')}:${String(slot % 4 * 15).padStart(2, '0')}`
);

interface CustomTimeSelectProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  errorId?: string;
  end?: boolean;
}

export function CustomTimeSelect({ id, value, onChange, errorId, end }: CustomTimeSelectProps) {
  return (
    <div className="time-select">
      <select id={id} value={value} onChange={event => onChange(event.target.value)}
        aria-invalid={Boolean(errorId)} aria-describedby={errorId}>
        <option value="">Hora</option>
        {value && !times.includes(value) && value !== '24:00' && <option>{value}</option>}
        {times.map(time => <option key={time}>{time}</option>)}
        {end && <option>24:00</option>}
      </select>
      <ChevronDown size={15} aria-hidden="true" />
    </div>
  );
}
