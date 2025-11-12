import { sortBy } from 'underscore'
import { useStore } from '@nanostores/react';
import { seatsStore, selectedSeatsStore, toggleSelectSeat } from '../lib/stores';
import type { Seat } from '../lib/types';

interface Props {
  studioId: number;
}

export default function SeatGrid({ studioId }: Props) {
  const allSeats = useStore(seatsStore);
  const seats: Seat[] = allSeats[studioId] ?? [];
  const selected = useStore(selectedSeatsStore);

  function onClickSeat(s: Seat) {
    if (!s.is_available) return;
    toggleSelectSeat(s.id);
  }

  const sortingSeats = sortBy(seats, 'id')

  return (
    <div className="grid grid-cols-5 gap-3">

      {sortingSeats.map(s => {
        const disabled = !s.is_available;
        const isSel = selected.includes(s.id);
        const cls = disabled ? 'opacity-40 cursor-not-allowed bg-gray-200' : isSel ? 'bg-green-500 text-white' : 'bg-white';
        return (
          <button
            key={s.id}
            disabled={disabled}
            onClick={() => onClickSeat(s)}
            className={`p-3 border rounded ${cls}`}
            title={disabled ? 'Tidak tersedia' : `Kursi ${s.seat_number}`}
          >
            {s.seat_number}
          </button>
        );
      })}
    </div>
  );
}
