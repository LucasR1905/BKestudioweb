import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUpRight,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Scissors,
  User,
  X,
} from 'lucide-react'
import {
  AFTERNOON_SLOTS,
  ALL_TIME_SLOTS,
  BK_WHATSAPP_NUMBER,
  BOOKING_BARBERS,
  BOOKING_SERVICES,
  MORNING_SLOTS,
  SLOT_DURATION_MIN,
  addMinutesToTime,
  formatDateISO,
  formatMonthYearES,
  formatReadableDateES,
  isBarberSlotTaken,
  isClosedWeekday,
  isSlotInPast,
  loadStoredBookings,
  saveStoredBooking,
  type BarberOption,
  type StoredBooking,
} from '../data/bookingData'
import { BK_EASE } from '../styles/designSystem'

interface BookingModalProps {
  open: boolean
  initialService?: string | null
  initialBarber?: string | null
  onClose: () => void
}

const WEEKDAY_HEADERS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'] as const

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.95L0 24l6.33-1.66a11.85 11.85 0 0 0 5.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42ZM12.06 21.8h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.22-3.76.99 1-3.66-.24-.38a9.86 9.86 0 0 1-1.52-5.25c0-5.46 4.44-9.9 9.91-9.9 2.65 0 5.14 1.03 7.01 2.9a9.84 9.84 0 0 1 2.9 7.01c0 5.46-4.45 9.89-9.89 9.89Zm5.43-7.41c-.3-.15-1.76-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  )
}

function findMatchingService(name?: string | null): string | null {
  if (!name) return null
  const normalized = name.trim().toLowerCase()
  const match = BOOKING_SERVICES.find(
    (s) => s.title.toLowerCase() === normalized || s.id === normalized,
  )
  return match ? match.title : null
}

function findMatchingBarber(name?: string | null): BarberOption['id'] | null {
  if (!name) return null
  const normalized = name.trim().toLowerCase()
  const match = BOOKING_BARBERS.find(
    (b) => b.name.toLowerCase() === normalized || b.id === normalized,
  )
  return match ? match.id : null
}

export function BookingModal({
  open,
  initialService,
  initialBarber,
  onClose,
}: BookingModalProps) {
  const [bookings, setBookings] = useState<StoredBooking[]>([])
  const [selectedService, setSelectedService] = useState<string | null>(null)
  const [selectedBarberId, setSelectedBarberId] = useState<
    BarberOption['id'] | null
  >(null)
  const [selectedDateISO, setSelectedDateISO] = useState<string | null>(null)
  const [selectedTime, setSelectedTime] = useState<string | null>(null)

  const [serviceExpanded, setServiceExpanded] = useState(true)
  const [barberExpanded, setBarberExpanded] = useState(true)

  const [clientName, setClientName] = useState('')
  const [clientPhone, setClientPhone] = useState('')
  const [confirmedBooking, setConfirmedBooking] =
    useState<StoredBooking | null>(null)
  const [slotError, setSlotError] = useState<string | null>(null)

  const today = useMemo(() => new Date(), [])
  const todayISO = useMemo(() => formatDateISO(today), [today])

  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())

  // Initialize state cleanly every time the modal opens, preserving pre-selected service or barber
  useEffect(() => {
    if (!open) return
    const loaded = loadStoredBookings()
    setBookings(loaded)

    const matchedService = findMatchingService(initialService)
    const matchedBarber = findMatchingBarber(initialBarber)

    setSelectedService(matchedService)
    setServiceExpanded(!matchedService)

    setSelectedBarberId(matchedBarber)
    setBarberExpanded(!matchedBarber)

    setSelectedDateISO(null)
    setSelectedTime(null)
    setConfirmedBooking(null)
    setSlotError(null)

    const now = new Date()
    setViewYear(now.getFullYear())
    setViewMonth(now.getMonth())
  }, [open, initialService, initialBarber])

  // Lock page scroll while booking modal is open & allow Escape to close
  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  // Clear time selection automatically if changing barber or date makes that slot unavailable
  useEffect(() => {
    if (!selectedTime || !selectedBarberId || !selectedDateISO) return
    const unavailable =
      isSlotInPast(selectedDateISO, selectedTime) ||
      isBarberSlotTaken(bookings, selectedBarberId, selectedDateISO, selectedTime)
    if (unavailable) {
      setSelectedTime(null)
    }
  }, [selectedBarberId, selectedDateISO, selectedTime, bookings])

  const selectedServiceObj = useMemo(
    () => BOOKING_SERVICES.find((s) => s.title === selectedService) ?? null,
    [selectedService],
  )

  const selectedBarberObj = useMemo(
    () => BOOKING_BARBERS.find((b) => b.id === selectedBarberId) ?? null,
    [selectedBarberId],
  )

  // Calendar grid cells (Monday-first so Lunes sits cleanly in column 1)
  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1)
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
    // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
    const startOffset = (firstDay.getDay() + 6) % 7
    const cells: (Date | null)[] = []
    for (let i = 0; i < startOffset; i++) cells.push(null)
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(new Date(viewYear, viewMonth, d))
    }
    return cells
  }, [viewYear, viewMonth])

  const canGoPrevMonth =
    viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth > today.getMonth())

  const maxFutureDate = useMemo(
    () => new Date(today.getFullYear(), today.getMonth() + 3, 1),
    [today],
  )
  const canGoNextMonth =
    viewYear < maxFutureDate.getFullYear() ||
    (viewYear === maxFutureDate.getFullYear() &&
      viewMonth < maxFutureDate.getMonth())

  const stepMonth = (delta: 1 | -1) => {
    const next = new Date(viewYear, viewMonth + delta, 1)
    setViewYear(next.getFullYear())
    setViewMonth(next.getMonth())
  }

  const availableSlotsCount = useMemo(() => {
    if (!selectedBarberId || !selectedDateISO) return 0
    return ALL_TIME_SLOTS.filter(
      (time) =>
        !isSlotInPast(selectedDateISO, time) &&
        !isBarberSlotTaken(bookings, selectedBarberId, selectedDateISO, time),
    ).length
  }, [selectedBarberId, selectedDateISO, bookings])

  const completedCoreCount = [
    selectedService,
    selectedBarberId,
    selectedDateISO,
    selectedTime,
  ].filter(Boolean).length

  const isReadyToConfirm = Boolean(
    selectedService &&
      selectedBarberObj &&
      selectedDateISO &&
      selectedTime &&
      clientName.trim().length >= 2,
  )

  const handleConfirm = (e: FormEvent) => {
    e.preventDefault()
    setSlotError(null)
    if (
      !selectedService ||
      !selectedBarberObj ||
      !selectedDateISO ||
      !selectedTime ||
      clientName.trim().length < 2
    ) {
      return
    }

    const latest = loadStoredBookings()
    if (
      isSlotInPast(selectedDateISO, selectedTime) ||
      isBarberSlotTaken(
        latest,
        selectedBarberObj.id,
        selectedDateISO,
        selectedTime,
      )
    ) {
      setBookings(latest)
      setSelectedTime(null)
      setSlotError(
        'Ese horario acaba de quedar ocupado. Por favor elegí otro horario disponible.',
      )
      return
    }

    const code = `BK-${Math.floor(1000 + Math.random() * 9000)}`
    const newBooking: StoredBooking = {
      id: code,
      barberId: selectedBarberObj.id,
      barberName: selectedBarberObj.name,
      serviceName: selectedService,
      dateISO: selectedDateISO,
      time: selectedTime,
      endTime: addMinutesToTime(selectedTime, SLOT_DURATION_MIN),
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim(),
      createdAt: new Date().toISOString(),
    }

    const updated = saveStoredBooking(newBooking)
    setBookings(updated)
    setConfirmedBooking(newBooking)
  }

  const handleResetForNew = () => {
    setConfirmedBooking(null)
    setSelectedTime(null)
    setSlotError(null)
    const matchedService = findMatchingService(initialService)
    const matchedBarber = findMatchingBarber(initialBarber)
    setSelectedService(matchedService)
    setServiceExpanded(!matchedService)
    setSelectedBarberId(matchedBarber)
    setBarberExpanded(!matchedBarber)
  }

  const confirmationWhatsAppUrl = useMemo(() => {
    if (!confirmedBooking) return '#'
    const lines = [
      `¡Hola BK Estudio! Confirmé mi turno desde la web (${confirmedBooking.id}):`,
      `• Servicio: ${confirmedBooking.serviceName}`,
      `• Barbero: ${confirmedBooking.barberName}`,
      `• Fecha: ${formatReadableDateES(confirmedBooking.dateISO)}`,
      `• Horario: ${confirmedBooking.time} a ${confirmedBooking.endTime} hs`,
      `• Cliente: ${confirmedBooking.clientName}${
        confirmedBooking.clientPhone ? ` (${confirmedBooking.clientPhone})` : ''
      }`,
    ]
    return `https://wa.me/${BK_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      lines.join('\n'),
    )}`
  }, [confirmedBooking])

  const renderSlotGroup = (label: string, range: string, slots: readonly string[]) => {
    if (!selectedBarberId || !selectedDateISO) return null
    return (
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">
            {label}
          </span>
          <span className="text-[11px] text-white/40 tabular-nums">{range}</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {slots.map((time) => {
            const past = isSlotInPast(selectedDateISO, time)
            const taken = isBarberSlotTaken(
              bookings,
              selectedBarberId,
              selectedDateISO,
              time,
            )
            const disabled = past || taken
            const active = selectedTime === time
            return (
              <button
                key={time}
                type="button"
                disabled={disabled}
                onClick={() => {
                  setSlotError(null)
                  setSelectedTime(time)
                }}
                className={`relative py-2.5 px-3 rounded-xl border text-center transition-all duration-250 tabular-nums ${
                  active
                    ? 'bg-[#2C3B24] border-[#8EB37B] text-white shadow-[0_8px_22px_rgba(44,59,36,0.45)] cursor-pointer'
                    : disabled
                      ? 'bg-white/[0.02] border-white/6 text-white/22 cursor-not-allowed'
                      : 'bg-white/[0.03] border-white/12 text-white/85 hover:border-[#7FA06D] hover:bg-[#2C3B24]/35 hover:text-white cursor-pointer'
                }`}
              >
                <span
                  className={`block text-sm font-bold ${
                    taken ? 'line-through' : ''
                  }`}
                >
                  {time}
                </span>
                <span className="block text-[9px] uppercase tracking-[0.14em] mt-0.5 text-white/45">
                  {taken ? 'Ocupado' : past ? 'Pasado' : `${addMinutesToTime(time, SLOT_DURATION_MIN)}`}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-[75] flex items-center justify-center bg-[#060809]/84 backdrop-blur-md p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Reservar turno en BK Estudio"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: 0.35, ease: BK_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl max-h-[92dvh] flex flex-col rounded-2xl sm:rounded-3xl bg-[#0B0F0D] text-white border border-white/12 shadow-[0_32px_100px_rgba(0,0,0,0.88)] overflow-hidden"
          >
            {/* Top Accent Hairline */}
            <div
              aria-hidden="true"
              className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-[3px] bg-[#5C804A] rounded-b-full z-20"
            />

            {/* Modal Header */}
            <div className="px-5 sm:px-8 py-4 sm:py-5 border-b border-white/10 bg-[#070A08]/95 flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src="/logo-bk-white.png"
                  alt="BK Estudio"
                  draggable={false}
                  className="hidden sm:block w-14 h-auto opacity-85 shrink-0"
                />
                <span
                  aria-hidden="true"
                  className="hidden sm:inline-block w-[1px] h-7 bg-white/12"
                />
                <div className="min-w-0">
                  <h2 className="bk-heading-xl text-lg sm:text-2xl text-white truncate">
                    {confirmedBooking ? 'Turno confirmado' : 'Agendar turno'}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar reservas"
                className="w-10 h-10 rounded-full border border-white/12 bg-white/[0.04] text-white/70 hover:bg-white hover:text-[#0C1014] hover:border-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body: Interactive Booking Form OR Confirmed Ticket */}
            <AnimatePresence mode="wait">
              {confirmedBooking ? (
                <motion.div
                  key="booking-confirmed"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4, ease: BK_EASE }}
                  className="bk-scrollbar p-6 sm:p-10 overflow-y-auto flex flex-col items-center text-center"
                >
                  <motion.div
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                      type: 'spring',
                      stiffness: 260,
                      damping: 18,
                      delay: 0.08,
                    }}
                    className="w-16 h-16 rounded-full bg-[#2C3B24] border border-[#7FA06D]/70 text-[#DCEAD4] flex items-center justify-center mb-5 shadow-[0_14px_40px_rgba(44,59,36,0.5)]"
                  >
                    <Check className="w-8 h-8 stroke-[2.2]" />
                  </motion.div>

                  <span className="bk-eyebrow text-[#7FA06D] mb-2">
                    Reserva registrada · #{confirmedBooking.id}
                  </span>
                  <h3 className="bk-heading-xl text-2xl sm:text-3xl text-white mb-2">
                    ¡Te esperamos, {confirmedBooking.clientName}!
                  </h3>
                  <p className="text-sm text-white/65 max-w-md mb-7">
                    Tu horario quedó reservado con {confirmedBooking.barberName}.
                    Enviá el comprobante por WhatsApp para dejarlo confirmado
                    directo con el estudio.
                  </p>

                  {/* Ticket Card */}
                  <div className="w-full max-w-md rounded-2xl bg-white/[0.03] border border-white/12 p-5 sm:p-6 text-left space-y-3.5 mb-8">
                    <div className="flex items-center justify-between text-sm pb-3 border-b border-white/10">
                      <span className="text-white/50">Servicio</span>
                      <span className="font-bold text-white">
                        {confirmedBooking.serviceName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm pb-3 border-b border-white/10">
                      <span className="text-white/50">Barbero</span>
                      <span className="font-bold text-white">
                        {confirmedBooking.barberName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm pb-3 border-b border-white/10">
                      <span className="text-white/50">Fecha</span>
                      <span className="font-bold text-white capitalize">
                        {formatReadableDateES(confirmedBooking.dateISO)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-white/50">Horario</span>
                      <span className="font-bold text-[#9BC487] tabular-nums">
                        {confirmedBooking.time} – {confirmedBooking.endTime} hs
                      </span>
                    </div>
                  </div>

                  {/* Confirmation CTAs */}
                  <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-md justify-center">
                    <motion.a
                      href={confirmationWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ y: -2, scale: 1.015 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.25, ease: BK_EASE }}
                      className="bk-cta-alive w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-[#2C3B24] text-white border border-[#5C804A]/65 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-white hover:text-[#0C1014] hover:border-white transition-colors duration-300 cursor-pointer"
                    >
                      <WhatsAppIcon className="w-4 h-4 shrink-0" />
                      <span>Enviar por WhatsApp</span>
                      <ArrowUpRight className="w-4 h-4 shrink-0" />
                    </motion.a>

                    <button
                      type="button"
                      onClick={handleResetForNew}
                      className="w-full sm:w-auto px-6 py-3.5 rounded-full border border-white/15 text-xs font-semibold uppercase tracking-[0.2em] text-white/75 hover:text-white hover:border-white/40 transition-colors cursor-pointer"
                    >
                      Agendar otro turno
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="booking-form"
                  onSubmit={handleConfirm}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 overflow-hidden"
                >
                  {/* LEFT SCROLLABLE SELECTORS (full flex-1 scroll on mobile, 8 cols on desktop) */}
                  <div className="bk-scrollbar flex-1 min-h-0 lg:col-span-8 p-4 sm:p-7 overflow-y-auto space-y-6 sm:space-y-7 border-b lg:border-b-0 lg:border-r border-white/10">
                    {/* ======================================================
                        1. TIPO DE SERVICIO (Pre-filled if opened from Services)
                       ====================================================== */}
                    <section aria-label="Seleccionar tipo de servicio">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center border ${
                              selectedService
                                ? 'bg-[#2C3B24] border-[#7FA06D] text-[#DCEAD4]'
                                : 'bg-white/[0.04] border-white/18 text-white/65'
                            }`}
                          >
                            {selectedService ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              '1'
                            )}
                          </span>
                          <h3 className="font-sans text-xs sm:text-[13px] font-bold uppercase tracking-[0.18em] text-white">
                            Tipo de servicio
                          </h3>
                        </div>

                        {selectedService && !serviceExpanded && (
                          <button
                            type="button"
                            onClick={() => setServiceExpanded(true)}
                            className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8EB37B] hover:text-white transition-colors cursor-pointer"
                          >
                            Cambiar
                          </button>
                        )}
                      </div>

                      {selectedServiceObj && !serviceExpanded ? (
                        <div className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-[#2C3B24]/25 border border-[#5C804A]/55">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <img
                              src={selectedServiceObj.src}
                              alt={selectedServiceObj.title}
                              draggable={false}
                              className="w-12 h-12 rounded-xl object-cover ring-1 ring-white/15 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8EB37B]">
                                Seleccionado
                              </p>
                              <p className="font-sans font-bold text-base text-white truncate">
                                {selectedServiceObj.title}
                              </p>
                              <p className="text-xs text-white/55 truncate">
                                {selectedServiceObj.subtitle} · 45 min
                              </p>
                            </div>
                          </div>
                          <Check className="w-5 h-5 text-[#8EB37B] shrink-0 mr-1" />
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          {BOOKING_SERVICES.map((service) => {
                            const active = selectedService === service.title
                            return (
                              <button
                                key={service.id}
                                type="button"
                                onClick={() => {
                                  setSelectedService(service.title)
                                  setServiceExpanded(false)
                                }}
                                className={`group relative overflow-hidden rounded-2xl p-2.5 text-left border transition-all duration-250 cursor-pointer ${
                                  active
                                    ? 'bg-[#2C3B24]/55 border-[#8EB37B] shadow-[0_8px_24px_rgba(44,59,36,0.35)]'
                                    : 'bg-white/[0.03] border-white/10 hover:border-[#5C804A]/65 hover:bg-white/[0.05]'
                                }`}
                              >
                                <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-black/50 mb-2">
                                  <img
                                    src={service.src}
                                    alt={service.title}
                                    draggable={false}
                                    style={{
                                      objectPosition:
                                        service.objectPosition ?? '50% 30%',
                                    }}
                                    className="w-full h-full object-cover transition-transform duration-400 group-hover:scale-105"
                                  />
                                  {active && (
                                    <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#2C3B24] border border-[#8EB37B] text-white flex items-center justify-center">
                                      <Check className="w-3 h-3" />
                                    </span>
                                  )}
                                </div>
                                <p className="font-sans text-xs font-bold text-white leading-tight truncate">
                                  {service.title}
                                </p>
                                <p className="text-[10px] text-white/48 truncate mt-0.5">
                                  {service.featured
                                    ? 'Principal'
                                    : '45 min'}
                                </p>
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </section>

                    {/* ======================================================
                        2. BARBERO (Pre-filled if opened from BarbersSection)
                       ====================================================== */}
                    <section aria-label="Seleccionar barbero">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center border ${
                              selectedBarberId
                                ? 'bg-[#2C3B24] border-[#7FA06D] text-[#DCEAD4]'
                                : 'bg-white/[0.04] border-white/18 text-white/65'
                            }`}
                          >
                            {selectedBarberId ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              '2'
                            )}
                          </span>
                          <h3 className="font-sans text-xs sm:text-[13px] font-bold uppercase tracking-[0.18em] text-white">
                            Barbero
                          </h3>
                        </div>

                        {selectedBarberObj && !barberExpanded && (
                          <button
                            type="button"
                            onClick={() => setBarberExpanded(true)}
                            className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8EB37B] hover:text-white transition-colors cursor-pointer"
                          >
                            Cambiar
                          </button>
                        )}
                      </div>

                      {selectedBarberObj && !barberExpanded ? (
                        <div className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-[#2C3B24]/25 border border-[#5C804A]/55">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <img
                              src={selectedBarberObj.avatarUrl}
                              alt={selectedBarberObj.name}
                              draggable={false}
                              className="w-12 h-12 rounded-full object-cover object-top ring-2 ring-[#7FA06D]/70 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8EB37B]">
                                Profesional seleccionado
                              </p>
                              <p className="font-sans font-bold text-base text-white">
                                {selectedBarberObj.name}
                              </p>
                              <p className="text-xs text-white/55 truncate">
                                {selectedBarberObj.title}
                              </p>
                            </div>
                          </div>
                          <Check className="w-5 h-5 text-[#8EB37B] shrink-0 mr-1" />
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {BOOKING_BARBERS.map((barber) => {
                            const active = selectedBarberId === barber.id
                            return (
                              <button
                                key={barber.id}
                                type="button"
                                onClick={() => {
                                  setSelectedBarberId(barber.id)
                                  setBarberExpanded(false)
                                  setSlotError(null)
                                }}
                                className={`flex items-center gap-3.5 p-3.5 rounded-2xl border text-left transition-all duration-250 cursor-pointer ${
                                  active
                                    ? 'bg-[#2C3B24]/55 border-[#8EB37B] shadow-[0_8px_24px_rgba(44,59,36,0.35)]'
                                    : 'bg-white/[0.03] border-white/10 hover:border-[#5C804A]/65 hover:bg-white/[0.05]'
                                }`}
                              >
                                <img
                                  src={barber.avatarUrl}
                                  alt={barber.name}
                                  draggable={false}
                                  className="w-14 h-14 rounded-full object-cover object-top ring-2 ring-white/15 shrink-0"
                                />
                                <div className="flex-1 min-w-0">
                                  <p className="font-sans font-bold text-base text-white">
                                    {barber.name}
                                  </p>
                                  <p className="text-xs text-white/55 truncate">
                                    {barber.title}
                                  </p>
                                </div>
                                {active && (
                                  <span className="w-6 h-6 rounded-full bg-[#2C3B24] border border-[#8EB37B] text-white flex items-center justify-center shrink-0">
                                    <Check className="w-3.5 h-3.5" />
                                  </span>
                                )}
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </section>

                    {/* ======================================================
                        3. FECHA (Calendario interactivo · Martes a Domingo)
                       ====================================================== */}
                    <section aria-label="Seleccionar fecha">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center border ${
                              selectedDateISO
                                ? 'bg-[#2C3B24] border-[#7FA06D] text-[#DCEAD4]'
                                : 'bg-white/[0.04] border-white/18 text-white/65'
                            }`}
                          >
                            {selectedDateISO ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              '3'
                            )}
                          </span>
                          <h3 className="font-sans text-xs sm:text-[13px] font-bold uppercase tracking-[0.18em] text-white">
                            Fecha
                          </h3>
                        </div>

                        <span className="text-[11px] text-white/45">
                          Martes a Domingo · Lunes cerrado
                        </span>
                      </div>

                      <div className="rounded-2xl bg-white/[0.025] border border-white/10 p-4">
                        {/* Month Navigation */}
                        <div className="flex items-center justify-between mb-4">
                          <button
                            type="button"
                            disabled={!canGoPrevMonth}
                            onClick={() => stepMonth(-1)}
                            aria-label="Mes anterior"
                            className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
                              canGoPrevMonth
                                ? 'border-white/14 text-white/80 hover:border-[#7FA06D] hover:bg-[#2C3B24]/45 cursor-pointer'
                                : 'border-white/6 text-white/20 cursor-not-allowed'
                            }`}
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>

                          <span className="font-sans text-sm font-bold tracking-[0.04em] text-white">
                            {formatMonthYearES(viewYear, viewMonth)}
                          </span>

                          <button
                            type="button"
                            disabled={!canGoNextMonth}
                            onClick={() => stepMonth(1)}
                            aria-label="Mes siguiente"
                            className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
                              canGoNextMonth
                                ? 'border-white/14 text-white/80 hover:border-[#7FA06D] hover:bg-[#2C3B24]/45 cursor-pointer'
                                : 'border-white/6 text-white/20 cursor-not-allowed'
                            }`}
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Weekday Headers (L..D) */}
                        <div className="grid grid-cols-7 gap-1 sm:gap-1.5 mb-2 text-center">
                          {WEEKDAY_HEADERS.map((wd, i) => (
                            <span
                              key={wd}
                              className={`text-[10px] font-semibold uppercase tracking-[0.16em] py-1 ${
                                i === 0 ? 'text-white/25' : 'text-white/50'
                              }`}
                            >
                              {wd}
                            </span>
                          ))}
                        </div>

                        {/* Calendar Day Buttons */}
                        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
                          {calendarCells.map((cell, idx) => {
                            if (!cell) {
                              return <div key={`empty-${idx}`} />
                            }
                            const iso = formatDateISO(cell)
                            const isPast = iso < todayISO
                            const isMonday = isClosedWeekday(cell)
                            const isToday = iso === todayISO
                            const allSlotsUnavailable =
                              !isPast &&
                              !isMonday &&
                              selectedBarberId !== null &&
                              ALL_TIME_SLOTS.every(
                                (t) =>
                                  isSlotInPast(iso, t) ||
                                  isBarberSlotTaken(
                                    bookings,
                                    selectedBarberId,
                                    iso,
                                    t,
                                  ),
                              )
                            const disabled =
                              isPast || isMonday || allSlotsUnavailable
                            const active = selectedDateISO === iso

                            return (
                              <button
                                key={iso}
                                type="button"
                                disabled={disabled}
                                title={
                                  isMonday
                                    ? 'Lunes cerrado'
                                    : allSlotsUnavailable
                                      ? 'Sin horarios disponibles'
                                      : formatReadableDateES(iso)
                                }
                                onClick={() => {
                                  setSlotError(null)
                                  setSelectedDateISO(iso)
                                }}
                                className={`relative h-9 sm:h-10 rounded-xl text-xs sm:text-sm font-semibold tabular-nums transition-all duration-200 ${
                                  active
                                    ? 'bg-[#2C3B24] text-white ring-1 ring-[#8EB37B] shadow-[0_6px_18px_rgba(44,59,36,0.5)] cursor-pointer'
                                    : disabled
                                      ? 'text-white/20 cursor-not-allowed'
                                      : 'bg-white/[0.03] text-white/85 hover:bg-[#2C3B24]/40 hover:text-white cursor-pointer'
                                } ${isMonday && !isPast ? 'line-through decoration-white/20' : ''}`}
                              >
                                {cell.getDate()}
                                {isToday && (
                                  <span
                                    aria-hidden="true"
                                    className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#8EB37B]"
                                  />
                                )}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    </section>

                    {/* ======================================================
                        4. HORARIO (Turnos cada 45 min por cada barbero)
                       ====================================================== */}
                    <section aria-label="Seleccionar horario">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center border ${
                              selectedTime
                                ? 'bg-[#2C3B24] border-[#7FA06D] text-[#DCEAD4]'
                                : 'bg-white/[0.04] border-white/18 text-white/65'
                            }`}
                          >
                            {selectedTime ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              '4'
                            )}
                          </span>
                          <h3 className="font-sans text-xs sm:text-[13px] font-bold uppercase tracking-[0.18em] text-white">
                            Horario
                          </h3>
                        </div>

                        {selectedBarberObj && selectedDateISO && (
                          <span className="text-[11px] text-[#8EB37B]">
                            {availableSlotsCount} disponibles con{' '}
                            {selectedBarberObj.name}
                          </span>
                        )}
                      </div>

                      {!selectedBarberId || !selectedDateISO ? (
                        <div className="rounded-2xl border border-dashed border-white/14 bg-white/[0.015] px-4 py-6 text-center text-xs sm:text-sm text-white/50">
                          {!selectedBarberId && !selectedDateISO
                            ? 'Elegí un barbero y una fecha para ver los horarios disponibles cada 45 minutos.'
                            : !selectedBarberId
                              ? 'Elegí un barbero para ver su agenda disponible.'
                              : 'Elegí una fecha en el calendario para ver los horarios disponibles.'}
                        </div>
                      ) : (
                        <div className="rounded-2xl bg-white/[0.025] border border-white/10 p-4 space-y-5">
                          {renderSlotGroup(
                            'Mañana',
                            '10:00 – 13:30',
                            MORNING_SLOTS,
                          )}
                          <div className="h-[1px] bg-white/8" />
                          {renderSlotGroup(
                            'Tarde',
                            '15:00 – 21:00',
                            AFTERNOON_SLOTS,
                          )}
                        </div>
                      )}

                      {slotError && (
                        <p className="mt-2.5 text-xs text-red-300">
                          {slotError}
                        </p>
                      )}
                    </section>

                    {/* ======================================================
                        5. TUS DATOS (Nombre y WhatsApp del cliente)
                       ====================================================== */}
                    <section aria-label="Tus datos">
                      <div className="flex items-center gap-2.5 mb-3">
                        <span
                          className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center border ${
                            clientName.trim().length >= 2
                              ? 'bg-[#2C3B24] border-[#7FA06D] text-[#DCEAD4]'
                              : 'bg-white/[0.04] border-white/18 text-white/65'
                          }`}
                        >
                          {clientName.trim().length >= 2 ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            '5'
                          )}
                        </span>
                        <h3 className="font-sans text-xs sm:text-[13px] font-bold uppercase tracking-[0.18em] text-white">
                          Tus datos
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="bk-client-name"
                            className="block text-[11px] uppercase tracking-[0.18em] text-white/55 mb-1.5"
                          >
                            Nombre y apellido *
                          </label>
                          <input
                            id="bk-client-name"
                            type="text"
                            required
                            value={clientName}
                            onChange={(e) => setClientName(e.target.value)}
                            placeholder="Ej. Lucas Gómez"
                            className="w-full rounded-xl bg-white/[0.04] border border-white/14 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#7FA06D] transition-colors"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="bk-client-phone"
                            className="block text-[11px] uppercase tracking-[0.18em] text-white/55 mb-1.5"
                          >
                            Teléfono / WhatsApp
                          </label>
                          <input
                            id="bk-client-phone"
                            type="tel"
                            value={clientPhone}
                            onChange={(e) => setClientPhone(e.target.value)}
                            placeholder="Ej. 351 600-0000"
                            className="w-full rounded-xl bg-white/[0.04] border border-white/14 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#7FA06D] transition-colors"
                          />
                        </div>
                      </div>
                    </section>
                  </div>

                  {/* RIGHT LIVE SUMMARY (Desktop lg+) + COMPACT STICKY ACTION BAR (Mobile/Tablet < lg) */}
                  <aside className="lg:col-span-4 px-4 py-3.5 sm:px-6 sm:py-5 lg:p-6 bg-[#070A08]/95 flex flex-col justify-between gap-3 lg:gap-6 shrink-0">
                    {/* Compact 1-line live summary strip on Mobile/Tablet so scrolling options stays spacious */}
                    <div className="lg:hidden flex items-center justify-between gap-2 text-xs text-white/75">
                      <span className="truncate">
                        {[
                          selectedService,
                          selectedBarberObj?.name,
                          selectedDateISO
                            ? formatReadableDateES(selectedDateISO)
                            : null,
                          selectedTime ? `${selectedTime} hs` : null,
                        ]
                          .filter(Boolean)
                          .join(' · ') || 'Completá tus datos para reservar'}
                      </span>
                      <span className="shrink-0 font-semibold text-[#8EB37B] tabular-nums">
                        {completedCoreCount}/4
                      </span>
                    </div>

                    {/* Full 4-Card Summary Ticket on Desktop (lg+) */}
                    <div className="hidden lg:block">
                      <div className="flex items-center justify-between mb-5">
                        <p className="bk-eyebrow text-[10px] text-[#7FA06D]">
                          Resumen de tu turno
                        </p>
                        <span className="text-[11px] font-semibold text-white/45 tabular-nums">
                          {completedCoreCount}/4
                        </span>
                      </div>

                      <div className="space-y-3.5">
                        <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/8">
                          <Scissors className="w-4 h-4 text-[#7FA06D] shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <p className="text-[10px] uppercase tracking-[0.18em] text-white/45">
                              Servicio
                            </p>
                            <p className="text-sm font-semibold text-white truncate">
                              {selectedService ?? 'Por seleccionar'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/8">
                          <User className="w-4 h-4 text-[#7FA06D] shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <p className="text-[10px] uppercase tracking-[0.18em] text-white/45">
                              Barbero
                            </p>
                            <p className="text-sm font-semibold text-white truncate">
                              {selectedBarberObj
                                ? selectedBarberObj.name
                                : 'Por seleccionar'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/8">
                          <Calendar className="w-4 h-4 text-[#7FA06D] shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <p className="text-[10px] uppercase tracking-[0.18em] text-white/45">
                              Fecha
                            </p>
                            <p className="text-sm font-semibold text-white capitalize truncate">
                              {selectedDateISO
                                ? formatReadableDateES(selectedDateISO)
                                : 'Por seleccionar'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/8">
                          <Clock className="w-4 h-4 text-[#7FA06D] shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <p className="text-[10px] uppercase tracking-[0.18em] text-white/45">
                              Horario · 45 min
                            </p>
                            <p className="text-sm font-semibold text-white tabular-nums truncate">
                              {selectedTime
                                ? `${selectedTime} – ${addMinutesToTime(
                                    selectedTime,
                                    SLOT_DURATION_MIN,
                                  )} hs`
                                : 'Por seleccionar'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 lg:space-y-3">
                      <motion.button
                        type="submit"
                        disabled={!isReadyToConfirm}
                        whileHover={
                          isReadyToConfirm
                            ? { y: -2, scale: 1.015 }
                            : undefined
                        }
                        whileTap={
                          isReadyToConfirm ? { scale: 0.98 } : undefined
                        }
                        transition={{ duration: 0.25, ease: BK_EASE }}
                        className={`w-full py-3 sm:py-3.5 px-6 rounded-full text-xs font-semibold uppercase tracking-[0.22em] transition-colors duration-300 ${
                          isReadyToConfirm
                            ? 'bk-cta-alive bg-[#2C3B24] text-white border border-[#5C804A]/65 hover:bg-white hover:text-[#0C1014] hover:border-white cursor-pointer'
                            : 'bg-white/[0.06] text-white/35 border border-white/10 cursor-not-allowed'
                        }`}
                      >
                        Confirmar turno
                      </motion.button>

                      {!isReadyToConfirm && (
                        <p className="hidden lg:block text-[11px] text-center text-white/42">
                          Completá servicio, barbero, fecha, horario y tu nombre
                          para confirmar.
                        </p>
                      )}
                    </div>
                  </aside>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
