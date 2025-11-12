import { useStore } from '@nanostores/react';
import { seatsStore } from '../lib/stores';
import type { Seat } from '../lib/types';
import { sortBy } from 'underscore';

interface Props {
  studioId: number;
  selected: number[]; // selected seat ids (local)
  onToggle: (seatId: number) => void;
  maxSelectable?: number;
}

export default function CashierSeatGrid({ studioId, selected, onToggle, maxSelectable = 20 }: Props) {
  const allSeatsMap = useStore(seatsStore);
  const seats: Seat[] = allSeatsMap[studioId] ?? [];

  function handleClick(s: Seat) {
    if (!s.is_available) return;
    // if already selected -> toggle off
    if (selected.includes(s.id)) {
      onToggle(s.id);
      return;
    }
    // if max reached
    if (selected.length >= maxSelectable) return;
    onToggle(s.id);
  }

  const sortedSeats = sortBy(seats, 'id');
  return (
    <div>
      <div className="grid grid-cols-5 gap-3">
        {sortedSeats.map((s) => {
          const disabled = !s.is_available;
          const isSel = selected.includes(s.id);
          const btnClass = disabled
            ? 'opacity-40 cursor-not-allowed bg-gray-200 text-gray-500'
            : isSel
              ? 'bg-green-600 text-white'
              : 'bg-white';
          return (
            <button
              key={s.id}
              onClick={() => handleClick(s)}
              disabled={disabled}
              title={disabled ? `Kursi ${s.seat_number} - tidak tersedia` : `Kursi ${s.seat_number}`}
              className={`p-3 border rounded ${btnClass} flex items-center justify-center`}
            >
              {s.seat_number}
            </button>
          );
        })}
      </div>

      <div className="mt-2 text-sm text-gray-600">
        Kursi yang dipilih: {selected.length > 0 ? selected.join(', ') : '—'}
      </div>
    </div>
  );
}
