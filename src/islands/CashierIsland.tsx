import { useEffect, useState } from 'react';
import { useStore } from '@nanostores/react';
import CashierSeatGrid from '../components/CashierSeatGrid';
import QRViewer from '../components/QRViewer';
import { api } from '../lib/api';
import {
  initStoresFromStorage,
  // tryLoadSeatsFromCache,
  setSeatsForStudio,
  bulkMarkSeatsTaken,
  setQr,
  setLoading,
  loadingStore,
  qrStore
} from '../lib/stores';
import type { Seat } from '../lib/types';

export default function CashierIsland() {
  const [studios, setStudios] = useState<number[]>([]);
  const [studioId, setStudioId] = useState<number>(1);
  const [selected, setSelected] = useState<number[]>([]);
  const [customerName, setCustomerName] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [bookingCode, setBookingCode] = useState<string | null>(null);

  const loading = useStore(loadingStore);
  const qr = useStore(qrStore);

  useEffect(() => {
    loadStudios();
  }, [])

  // load seats (cache-first) when studio changes or on mount
  useEffect(() => {
    initStoresFromStorage();
    setSelected([])
    let cancelled = false;
    async function loadSeats() {
      setError(null);
      // disable cache for now because we want to show the latest seats
      // const cached = tryLoadSeatsFromCache(studioId);
      // if (cached && cached.length > 0) {
      //   setSeatsForStudio(studioId, cached, { persistCache: false });
      // } else {
      //   try {
      //     const seats: Seat[] = await api.getStudioSeats(studioId);
      //     if (!cancelled) setSeatsForStudio(studioId, seats);
      //   } catch (e) {
      //     console.error('Failed fetch seats for cashier', e);
      //     if (!cancelled) setError('Gagal memuat kursi untuk studio ini.');
      //   }
      // }
      try {
        const seats: Seat[] = await api.getStudioSeats(studioId);
        if (!cancelled) setSeatsForStudio(studioId, seats);
      } catch (e) {
        console.error('Failed fetch seats for cashier', e);
        if (!cancelled) setError('Gagal memuat kursi untuk studio ini.');
      }
    }

    loadSeats();
    return () => { cancelled = true; };
  }, [studioId]);

  async function loadStudios() {
    setError(null);
    try {
      const resp = await api.getStudios();
      if (Array.isArray(resp)) setStudios(resp.map(x => x.id));
    } catch (e) {
      console.error('Failed fetch studios for cashier', e);
      setError('Gagal memuat studio.');
    }
  }

  function toggleSeat(seatId: number) {
    setSelected(prev => prev.includes(seatId) ? prev.filter(x => x !== seatId) : [...prev, seatId]);
  }

  function validateForm(): string | null {
    if (!customerName.trim()) return 'Nama pelanggan wajib diisi.';
    if (!customerEmail.trim()) return 'Email pelanggan wajib diisi.';
    // basic email check
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) return 'Format email tidak valid.';
    if (selected.length === 0) return 'Pilih setidaknya 1 kursi.';
    return null;
  }

  async function handleCreateOffline() {
    setError(null);
    const v = validateForm();
    if (v) {
      setError(v);
      return;
    }

    setLoading(true);
    try {
      const payload = {
        studioId: Number(studioId),
        seatIds: selected,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim()
      };
      const resp = await api.createOfflineBooking(payload);
      const qrCode = resp?.qrCode ?? resp?.booking?.qr_code ?? null;
      const bcode = resp?.booking?.booking_code ?? resp?.booking?.booking_code ?? null;

      if (qrCode) setQr(qrCode);
      if (bcode) setBookingCode(bcode);

      // mark seats as taken in store so UI updates
      bulkMarkSeatsTaken(studioId, selected);

      // clear local selection
      setSelected([]);
      // optionally clear customer data? keep it for receipts
      alert('Offline booking berhasil.');
    } catch (err: any) {
      console.error('Offline booking error', err);
      const msg = err?.message ?? String(err);
      setError('Gagal membuat booking: ' + msg);
    } finally {
      setLoading(false);
    }
  }

  function handleCopyBookingCode() {
    if (!bookingCode) return;
    try {
      navigator.clipboard.writeText(bookingCode);
      alert('Booking code disalin ke clipboard');
    } catch {
      // fallback
      prompt('Copy booking code:', bookingCode);
    }
  }

  return (
    <div className="w-full">
      <h2 className="text-2xl font-semibold mb-4">Cashier — Offline Booking</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div>
          <label className="block text-sm mb-1">Studio ID</label>
          <select className="select max-w-sm appearance-none" aria-label="select" onChange={e => setStudioId(Number(e.target.value))} defaultValue={"Pilih Studio"}>
            {studios.map(id => <option key={id} value={id}>{id}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm mb-1">Customer Name</label>
          <input type="text" value={customerName} onChange={e => setCustomerName(e.target.value)} className="input" />
        </div>

        <div>
          <label className="block text-sm mb-1">Customer Email</label>
          <input type="email" value={customerEmail} onChange={e => setCustomerEmail(e.target.value)} className="input" />
        </div>
      </div>

      <div className="mb-4">
        <div className="text-sm text-gray-600 mb-2">Pilih kursi (klik untuk pilih/lepaskan)</div>
        <CashierSeatGrid studioId={studioId} selected={selected} onToggle={toggleSeat} />
      </div>

      {error && <div className="mb-4 p-3 bg-red-50 text-red-700 border rounded">{error}</div>}

      <div className="flex gap-3 items-center">
        <button onClick={handleCreateOffline} disabled={loading} className="px-4 py-2 bg-indigo-600 text-white rounded disabled:opacity-60">
          {loading ? 'Processing...' : `Buat Booking Offline (${selected.length})`}
        </button>

        <button onClick={() => { setSelected([]); }} className="px-3 py-2 border rounded">Kosongkan Pilihan</button>
      </div>

      <div className="mt-6">
        {bookingCode ? (
          <div className="flex gap-6 items-start">
            <QRViewer base64Image={qr} />
            <div>
              {bookingCode && (
                <div className="mb-2">
                  <div className="text-sm text-gray-600">Booking Code</div>
                  <div className="font-mono text-lg">{bookingCode}</div>
                  <div className="mt-2 flex gap-2">
                    <button onClick={handleCopyBookingCode} className="px-3 py-1 border rounded text-sm">Copy code</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-sm text-gray-500">QR akan muncul di sini setelah booking berhasil.</div>
        )}
      </div>
    </div>
  );
}
