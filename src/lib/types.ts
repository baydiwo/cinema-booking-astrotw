// src/lib/types.ts
export interface User {
  id: number
  email: string
  name: string
  role?: string
}

export interface Studio {
  id: number
  name: string
  total_seats: number
}

export interface Seat {
  id: number
  studio_id: number
  seat_number: string
  is_available: boolean
  studio_name?: string
}

export type BookingStatus = "active" | "used"
export type BookingType = "online" | "offline"

export interface Booking {
  id: number
  booking_code: string
  user_id?: number | null
  user_name?: string
  user_email?: string
  studio_id: number
  seat_ids: number[]
  qr_code?: string | null // base64 data:image/png...
  booking_type?: BookingType
  status?: BookingStatus
  created_at?: string
}

export interface AuthResponse {
  user: User
  token: string
}
