import { useEffect, useState } from 'react';
import { useStore } from '@nanostores/react';
import { initStoresFromStorage, tokenStore } from '../lib/stores';
import { api } from '../lib/api';
import QRViewer from '../components/QRViewer';
import type { Booking } from '../lib/types';

export default function MyBookingsIsland() {
  const token = useStore(tokenStore);
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);


  useEffect(() => {
    initStoresFromStorage();
    const t = token ?? (typeof window !== 'undefined' ? localStorage.getItem('cinema:token') : null);
    if (!t) {
      window.location.href = '/login';
      return
    }
    fetchBookings(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function fetchBookings(tkn?: string) {
    setLoading(true);
    setError(null);
    try {
      const resp = await api.getMyBookings(tkn);
      setBookings(Array.isArray(resp) ? resp : []);
    } catch (err: any) {
      console.error('fetchBookings error', err);
      const msg = err?.message ?? String(err);
      if ((err?.status === 401) || msg.toLowerCase().includes('unauthorized')) {
        alert('Sesi login Anda sudah berakhir. Silakan login kembali.');
        window.location.href = '/login';
        return;
      }
      setError('Gagal memuat bookings: ' + msg);
      // setBookings([]);
    } finally {
      setLoading(false);
    }
  }

  function handleRefresh() {
    const t = token ?? (typeof window !== 'undefined' ? localStorage.getItem('token') : null);
    if (!t) {
      window.location.href = '/login';
      return;
    }
    fetchBookings(t);
  }

  if (loading && !bookings) return <div>Loading my bookings...</div>;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold">My Bookings</h2>
        <div className="flex gap-2">
          <button onClick={handleRefresh} className="px-3 py-2 border rounded">Refresh</button>
          <a href="/" className="px-3 py-2 border rounded">Home</a>
        </div>
      </div>

      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded">{error}</div>}

      {!bookings || bookings.length === 0 ? (
        <div className="text-gray-600">Belum ada booking.</div>
      ) : (
        <div className="space-y-4">
          {bookings.map(b => (
            <div key={b.id} className="p-4 border rounded flex gap-4 items-start w-full">
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-lg font-semibold">Booking #{b.id} — {b.booking_code}</div>
                    <div className="text-sm text-gray-600">{b.user_name ? `${b.user_name} • ${b.user_email}` : 'Customer anonim'}</div>
                  </div>
                  <div className="text-sm">
                    <div>Status: <span className={`font-medium ${b.status === 'active' ? 'text-green-600' : 'text-gray-500'}`}>{b.status}</span></div>
                    <div className="text-gray-500">{b.booking_type ?? '—'}</div>
                  </div>
                </div>

                <div className="mt-3 text-sm text-gray-700">
                  <div>Studio ID: {b.studio_id}</div>
                  <div>Seats: {Array.isArray(b.seat_ids) ? b.seat_ids.join(', ') : b.seat_ids}</div>
                  <div>Created: {b.created_at ? new Date(b.created_at).toLocaleString() : '—'}</div>
                </div>
              </div>

              <div className="w-48">
                {b.qr_code ? (
                  <div className="flex flex-col items-center">
                    <QRViewer base64Image={b.qr_code} />
                  </div>
                ) : (
                  <div className="text-sm text-gray-500">QR tidak tersedia</div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {loading && bookings && <div className="mt-3">Updating...</div>}
    </div>
  );
}
