// src/lib/api.ts
import type { Studio, Seat, Booking, AuthResponse } from "./types"

const BASE =
  (import.meta.env.PUBLIC_API_BASE as string) || "http://localhost:3000"

async function request<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const url = `${BASE}${path}`
  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(opts.headers || {}),
    },
    ...opts,
  })
  if (!res.ok) {
    const text = await res.text()
    const err: any = new Error(`API ${res.status}: ${text}`)
    err.status = res.status
    throw err
  }
  const ct = res.headers.get("content-type") || ""
  if (ct.includes("application/json")) {
    return res.json() as Promise<T>
  }
  // fallback: return text as any
  const txt = await res.text()
  return txt as unknown as T
}

export const api = {
  // Auth
  register: (payload: { name: string; email: string; password: string }) =>
    request<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Cinema
  getStudios: () => request<Studio[]>("/api/cinema/studios", { method: "GET" }),
  getStudioSeats: (id: number) =>
    request<Seat[]>(`/api/cinema/studios/${id}/seats`, { method: "GET" }),

  // Booking
  createOnlineBooking: (
    payload: { studioId: number; seatIds: number[] },
    token?: string
  ) =>
    request<{ booking?: Booking; qrCode?: string }>("/api/booking/online", {
      method: "POST",
      headers: { Authorization: token ? `Bearer ${token}` : "" },
      body: JSON.stringify(payload),
    }),

  createOfflineBooking: (payload: {
    studioId: number
    seatIds: number[]
    customerName: string
    customerEmail: string
  }) =>
    request<{ booking?: Booking; qrCode?: string }>("/api/booking/offline", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getMyBookings: (token?: string) =>
    request<Booking[]>("/api/booking/my-bookings", {
      method: "GET",
      headers: { Authorization: token ? `Bearer ${token}` : "" },
    }),
}
