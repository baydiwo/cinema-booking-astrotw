// src/lib/stores.ts
import { atom } from 'nanostores';
import type { Seat } from './types';

// --- stores ---
export const tokenStore = atom<string | null>(null);
export const seatsStore = atom<Record<number, Seat[]>>({});
export const selectedSeatsStore = atom<number[]>([]);
export const qrStore = atom<string | null>(null);
export const loadingStore = atom<boolean>(false);

// persistence keys
const KEY_TOKEN = 'cinema:token';
const KEY_SELECTED = 'cinema:selectedSeats';
const KEY_QR = 'cinema:qr';
const KEY_STUDIO_PREFIX = 'cinema:studio:';
const STUDIO_TTL = 5 * 60 * 1000;

// safety helpers
const hasLocal = typeof window !== 'undefined' && !!window.localStorage;
const hasSession = typeof window !== 'undefined' && !!window.sessionStorage;

function persistToken(token: string | null) {
  if (!hasLocal) return;
  if (!token) localStorage.removeItem(KEY_TOKEN);
  else localStorage.setItem(KEY_TOKEN, token);
}

function persistSelected(arr: number[]) {
  if (!hasSession) return;
  if (!arr || arr.length === 0) sessionStorage.removeItem(KEY_SELECTED);
  else sessionStorage.setItem(KEY_SELECTED, JSON.stringify(arr));
}

function persistQr(qr: string | null) {
  if (!hasSession) return;
  if (!qr) sessionStorage.removeItem(KEY_QR);
  else sessionStorage.setItem(KEY_QR, qr);
}

function persistStudioCache(studioId: number, seats: Seat[]) {
  if (!hasLocal) return;
  const key = KEY_STUDIO_PREFIX + studioId;
  try {
    localStorage.setItem(key, JSON.stringify({ ts: Date.now(), seats }));
  } catch (e) {}
}

function readStudioCache(studioId: number): Seat[] | null {
  if (!hasLocal) return null;
  const key = KEY_STUDIO_PREFIX + studioId;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { ts: number; seats: Seat[] } | null;
    if (!parsed) return null;
    if (Date.now() - parsed.ts > STUDIO_TTL) {
      localStorage.removeItem(key);
      return null;
    }
    return parsed.seats;
  } catch (e) {
    return null;
  }
}

// exported helpers
export function setToken(token: string | null) {
  tokenStore.set(token);
  persistToken(token);
}
export function clearToken() {
  tokenStore.set(null);
  persistToken(null);
}

export function setSeatsForStudio(studioId: number, seats: Seat[], opts: { persistCache?: boolean } = {}) {
  const cur = seatsStore.get();
  seatsStore.set({ ...cur, [studioId]: seats });
  if (opts.persistCache ?? true) persistStudioCache(studioId, seats);
}

export function bulkMarkSeatsTaken(studioId: number, seatIds: number[]) {
  const cur = seatsStore.get();
  const updated = (cur[studioId] || []).map(s => (seatIds.includes(s.id) ? { ...s, is_available: false } : s));
  seatsStore.set({ ...cur, [studioId]: updated });
  persistStudioCache(studioId, updated);
}

export function toggleSelectSeat(id: number) {
  const cur = selectedSeatsStore.get();
  if (cur.includes(id)) selectedSeatsStore.set(cur.filter(x => x !== id));
  else selectedSeatsStore.set([...cur, id]);
  persistSelected(selectedSeatsStore.get());
}

export function clearSelection() {
  selectedSeatsStore.set([]);
  persistSelected([]);
}

export function setQr(img: string | null) {
  qrStore.set(img);
  persistQr(img);
}
export function setLoading(v: boolean) {
  loadingStore.set(v);
}

// init from storage (client only)
export function initStoresFromStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    const t = localStorage.getItem(KEY_TOKEN);
    if (t) tokenStore.set(t);
  } catch {}
  try {
    const s = sessionStorage.getItem(KEY_SELECTED);
    if (s) {
      const parsed = JSON.parse(s) as number[] | null;
      if (Array.isArray(parsed)) selectedSeatsStore.set(parsed);
    }
  } catch {}
  try {
    const q = sessionStorage.getItem(KEY_QR);
    if (q) qrStore.set(q);
  } catch {}
}

// read cache helper
export function tryLoadSeatsFromCache(studioId: number): Seat[] | null {
  return readStudioCache(studioId);
}

export function clearAllPersistence(): void {
  try {
    if (hasLocal) {
      localStorage.removeItem(KEY_TOKEN);
      Object.keys(localStorage).forEach(k => {
        if (k.startsWith(KEY_STUDIO_PREFIX)) localStorage.removeItem(k);
      });
    }
    if (hasSession) {
      sessionStorage.removeItem(KEY_SELECTED);
      sessionStorage.removeItem(KEY_QR);
    }
  } catch {}
  tokenStore.set(null);
  seatsStore.set({});
  selectedSeatsStore.set([]);
  qrStore.set(null);
  loadingStore.set(false);
}
