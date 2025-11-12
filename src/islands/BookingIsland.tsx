// src/islands/BookingIsland.tsx
import { useEffect, useState } from 'react';
import { useStore } from '@nanostores/react';
import SeatGrid from '../components/SeatGrid';
import QRViewer from '../components/QRViewer';
import {
  initStoresFromStorage,
  tryLoadSeatsFromCache,
  setSeatsForStudio,
  bulkMarkSeatsTaken,
  clearSelection,
  setQr,
  setLoading,
  tokenStore,
  selectedSeatsStore,
  qrStore,
  loadingStore
} from '../lib/stores';
import { api } from '../lib/api';

interface Props {
  studioId: number;
}

export default function BookingIsland({ studioId }: Props) {
  const token = useStore(tokenStore);
  const selected = useStore(selectedSeatsStore);
  const qr = useStore(qrStore);
  const loading = useStore(loadingStore);
  const [finishBooking, setFinishBooking] = useState(false);

  useEffect(() => {
    initStoresFromStorage();
    const cached = tryLoadSeatsFromCache(studioId);
    if (cached && cached.length > 0) {
      setSeatsForStudio(studioId, cached, { persistCache: false });
    } else {
      (async () => {
        try {
          const seats = await api.getStudioSeats(Number(studioId));
          setSeatsForStudio(studioId, seats);
        } catch (e) {
          console.error('Failed load seats', e);
        }
      })();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studioId]);

  async function confirmBooking() {
    if (!selected || selected.length === 0) {
      alert('Pilih minimal 1 kursi');
      return;
    }
    const t = token ?? (typeof window !== 'undefined' ? localStorage.getItem('token') : null);
    if (!t) {
      alert('Silakan login terlebih dahulu');
      return;
    }
    setLoading(true);
    try {
      const resp = await api.createOnlineBooking({ studioId: Number(studioId), seatIds: selected }, t);
      const qrCode = resp.qrCode ?? resp.booking?.qr_code ?? null;
      if (qrCode) setQr(qrCode);
      bulkMarkSeatsTaken(studioId, selected);
      clearSelection();
      setFinishBooking(true);
      alert('Booking berhasil. Tunjukkan QR saat masuk.');
    } catch (err: any) {
      console.error('Booking error', err);
      // const msg = err?.message ?? String(err);
      alert('Silahkan login dahulu untuk booking');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h2 className="text-2xl mb-4">Booking Studio {studioId}</h2>
      {loading ? <span className="loading loading-dots loading-xl"></span> : <SeatGrid studioId={studioId} />}
      <div className="mt-4 flex items-center gap-3">
        <button onClick={confirmBooking} disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-60">
          {loading ? 'Processing...' : `Pilih (${selected.length})`}
        </button>
        <button onClick={() => clearSelection()} className="px-3 py-2 border rounded">Hapus seleksi</button>
      </div>
      <div>
        {finishBooking && qr && <QRViewer base64Image={qr} />}
      </div>
    </div>
  );
}
