import type { CircularCarouselItem } from '../components/CircularCarousel'

export interface ServiceOption extends CircularCarouselItem {
  id: string
  description: string
  durationMin: number
}

export interface BarberOption {
  id: 'pablo' | 'dylan'
  name: string
  title: string
  avatarUrl: string
  contactText: string
}

export interface StoredBooking {
  id: string
  barberId: BarberOption['id']
  barberName: string
  serviceName: string
  dateISO: string // YYYY-MM-DD
  time: string // HH:mm
  endTime: string // HH:mm
  clientName: string
  clientPhone: string
  createdAt: string
}

export const BK_WHATSAPP_NUMBER = '5493516817420'

export const SLOT_DURATION_MIN = 45

/**
 * Turnos cada 45 minutos por cada barbero (Martes a Domingo):
 * - Mañana: 10:00 a 13:30 -> 10:00, 10:45, 11:30, 12:15
 * - Tarde:  15:00 a 21:00 -> 15:00, 15:45, 16:30, 17:15, 18:00, 18:45, 19:30, 20:15
 */
export const MORNING_SLOTS = ['10:00', '10:45', '11:30', '12:15'] as const
export const AFTERNOON_SLOTS = [
  '15:00',
  '15:45',
  '16:30',
  '17:15',
  '18:00',
  '18:45',
  '19:30',
  '20:15',
] as const

export const ALL_TIME_SLOTS = [...MORNING_SLOTS, ...AFTERNOON_SLOTS] as const

export const BOOKING_BARBERS: readonly BarberOption[] = [
  {
    id: 'pablo',
    name: 'Pablo',
    title: 'Barbero · Especialista en color',
    avatarUrl: '/barbers/pablo.jpg',
    contactText: 'Agendar turno con Pablo',
  },
  {
    id: 'dylan',
    name: 'Dylan',
    title: 'Barbero · Especialista en color',
    avatarUrl: '/barbers/dylan.jpg',
    contactText: 'Agendar turno con Dylan',
  },
] as const

export const BOOKING_SERVICES: ServiceOption[] = [
  {
    id: 'corte',
    src: '/services/corte.jpg',
    alt: 'Corte de precisión en BK Estudio',
    title: 'Corte',
    subtitle: 'Servicio principal',
    featured: true,
    objectPosition: '50% 35%',
    durationMin: 45,
    description:
      'Asesoramiento personalizado según tus facciones y estilo. Precisión en degradés, tijera y terminaciones limpias para un look actual y fácil de mantener.',
  },
  {
    id: 'reflejos',
    src: '/services/reflejos.jpg',
    alt: 'Reflejos y colorimetría en BK Estudio',
    title: 'Reflejos',
    subtitle: 'Servicio principal · Colorimetría',
    featured: true,
    objectPosition: '50% 24%',
    durationMin: 45,
    description:
      'Iluminación y contraste con técnica profesional de colorimetría. Trabajamos tonos platinados, cenizas o naturales cuidando al máximo la salud de tu cabello.',
  },
  {
    id: 'completo',
    src: '/services/completo.jpg',
    alt: 'Color completo y diseño en BK Estudio',
    title: 'Completo',
    subtitle: 'Servicio principal · Color global',
    featured: true,
    objectPosition: '50% 22%',
    durationMin: 45,
    description:
      'Decoloración global, platinado puro o color fantasía a medida. Nuestra especialidad en salón: máxima uniformidad, protección capilar y acabado de alto impacto.',
  },
  {
    id: 'permanente',
    src: '/services/permanente.jpg',
    alt: 'Permanente y rulos definidos en BK Estudio',
    title: 'Permanente',
    subtitle: 'Textura & Ondulación',
    objectPosition: '50% 42%',
    durationMin: 45,
    description:
      'Creación de ondas y rulos definidos con movimiento natural. Adaptamos el diámetro del rizo a tu largo y tipo de cabello para un resultado duradero y moderno.',
  },
  {
    id: 'corte-y-barba',
    src: '/services/corte-y-barba.jpg',
    alt: 'Corte y barba completa en BK Estudio',
    title: 'Corte y barba',
    subtitle: 'Combo integral',
    objectPosition: '50% 30%',
    durationMin: 45,
    description:
      'Experiencia completa de imagen: corte a medida combinado con diseño, rebaje y perfilado de barba para lograr armonía total en todo tu rostro.',
  },
  {
    id: 'afeitado-barba',
    src: '/services/afeitado-barba.jpg',
    alt: 'Afeitado y perfilado de barba en BK Estudio',
    title: 'Afeitado de barba',
    subtitle: 'Contorno & Ritual',
    objectPosition: '50% 28%',
    durationMin: 45,
    description:
      'Perfilado exacto a navaja, emparejado de volumen y preparación de la piel para un acabado prolijo, suave y sin irritaciones.',
  },
  {
    id: 'perfilado-ceja',
    src: '/services/perfilado-ceja.jpg',
    alt: 'Perfilado de ceja de precisión en BK Estudio',
    title: 'Perfilado de ceja',
    subtitle: 'Diseño facial',
    objectPosition: '50% 26%',
    durationMin: 45,
    description:
      'Limpieza y definición de cejas respetando la forma natural de tu mirada, con opción de líneas o detalles sutiles de precisión.',
  },
  {
    id: 'lavado-cabello',
    src: '/services/lavado-cabello.jpg',
    alt: 'Lavado de cabello relajante en BK Estudio',
    title: 'Lavado de cabello',
    subtitle: 'Cuidado capilar',
    objectPosition: '50% 44%',
    durationMin: 45,
    description:
      'Lavado profundo y relajante en bacha con productos profesionales para limpiar, hidratar y dejar el cabello listo para el peinado.',
  },
]

const STORAGE_KEY = 'bk-estudio-bookings-v1'

export function addMinutesToTime(time: string, minutesToAdd: number): string {
  const [hStr, mStr] = time.split(':')
  const total = Number(hStr) * 60 + Number(mStr) + minutesToAdd
  const hh = Math.floor(total / 60) % 24
  const mm = total % 60
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
}

export function formatDateISO(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseDateISO(dateISO: string): Date {
  const [y, m, d] = dateISO.split('-').map(Number)
  return new Date(y, m - 1, d)
}

const WEEKDAYS_ES = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
] as const

const MONTHS_ES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
] as const

export function formatReadableDateES(dateISO: string): string {
  const d = parseDateISO(dateISO)
  return `${WEEKDAYS_ES[d.getDay()]} ${d.getDate()} de ${MONTHS_ES[d.getMonth()]}`
}

export function formatMonthYearES(year: number, monthIndex: number): string {
  const name = MONTHS_ES[monthIndex] ?? ''
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${year}`
}

export function isClosedWeekday(date: Date): boolean {
  // Lunes (1) cerrado; Martes (2) a Domingo (0) abierto
  return date.getDay() === 1
}

export function isSlotInPast(dateISO: string, time: string): boolean {
  const now = new Date()
  const todayISO = formatDateISO(now)
  if (dateISO < todayISO) return true
  if (dateISO > todayISO) return false

  const [hStr, mStr] = time.split(':')
  const slotMinutes = Number(hStr) * 60 + Number(mStr)
  const currentMinutes = now.getHours() * 60 + now.getMinutes() + 15
  return slotMinutes <= currentMinutes
}

export function loadStoredBookings(): StoredBooking[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as StoredBooking[]) : []
  } catch {
    return []
  }
}

export function saveStoredBooking(booking: StoredBooking): StoredBooking[] {
  const current = loadStoredBookings()
  const updated = [...current, booking]
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  } catch {
    // Ignore storage quota issues gracefully
  }
  return updated
}

export function isBarberSlotTaken(
  bookings: readonly StoredBooking[],
  barberId: BarberOption['id'],
  dateISO: string,
  time: string,
): boolean {
  return bookings.some(
    (b) => b.barberId === barberId && b.dateISO === dateISO && b.time === time,
  )
}
