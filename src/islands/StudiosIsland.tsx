import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useStore } from '@nanostores/react';
import { initStoresFromStorage, tryLoadSeatsFromCache, setSeatsForStudio } from '../lib/stores';
import type { Studio, Seat } from '../lib/types';

export default function StudiosIsland() {
  const [studios, setStudios] = useState<Studio[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // seats store is used for caching but we don't need to subscribe here
  const seatsStore = useStore; // placeholder to ensure @nanostores/react is loaded (not strictly necessary)

  useEffect(() => {
    initStoresFromStorage();

    (async () => {
      try {
        setLoading(true);
        const s = await api.getStudios();
        setStudios(s || []);

        // For each studio, try load cached seats, otherwise fetch
        await Promise.all(s.map(async (st: Studio) => {
          const cached = tryLoadSeatsFromCache(st.id);
          if (cached && Array.isArray(cached)) {
            // populate seatsStore with cached seats without re-persisting (persistCache=false)
            setSeatsForStudio(st.id, cached, { persistCache: false });
            return;
          }
          try {
            const seats: Seat[] = await api.getStudioSeats(st.id);
            setSeatsForStudio(st.id, seats);
          } catch (e) {
            // ignore per-studio seat fetch error to allow other studios to show
            console.warn(`Gagal memuat kursi untuk studio ${st.id}`, e);
          }
        }));
      } catch (err: any) {
        console.error('Gagal memuat studio', err);
        setError('Gagal memuat studio. Coba refresh.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return <div className="text-center py-8">Loading studios...</div>;
  }

  if (error) {
    return <div className="text-red-600 py-8">{error}</div>;
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {studios.map(st => {
        let availableCount: number | null = null;
        try {
          const key = `cinema:studio:${st.id}`;
          const raw = typeof window !== 'undefined' ? localStorage.getItem(key) : null;
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed?.seats && Array.isArray(parsed.seats)) {
              availableCount = parsed.seats.filter((x: Seat) => x.is_available).length;
            }
          }
        } catch (e) {
          availableCount = null;
        }

        return (
          <div key={st.id} className="card shadow-none">
            <div className="card-body text-center">
              <div>
                <h3 className="text-base-content text-4xl font-medium mb-2">
                  {st.name}
                </h3>
                <div className="text-base text-gray-500 mb-2">Total kursi: {st.total_seats}</div>
              </div>

              {/* <!-- Badges --> */}
              <div className="flex justify-center gap-2">
                <span className={`badge badge-lg ${availableCount === 0 ? 'badge-error' : 'badge-success'}`}>
                  {availableCount === 0 ? 'Penuh' : 'Tersedia'}
                </span>
                <span className={`badge badge-lg ${availableCount === 0 ? 'badge-error' : 'badge-success'}`}>
                  {availableCount !== null ? availableCount : '—'}
                </span>
              </div>

              {/* <!-- Divider --> */}
              <div className="divider my-2"></div>

              <div className="flex items-center justify-between">

                <a href={`/booking/${st.id}`} title="Book Now"
                  className="btn btn-text btn-primary"
                  aria-label="Circle Soft Icon Button"
                >
                  <span className="icon-[tabler--plus] size-5.5 shrink-0"
                  ></span>
                  Book Now
                </a>
                <a href={`/booking/${st.id}`} title="Lihat Kursi"
                  className="btn btn-text btn-primary"
                  aria-label="Circle Soft Icon Button"
                >
                  <span className="icon-[tabler--eye] size-5.5 shrink-0"
                  ></span>
                  Lihat Kursi
                </a>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
