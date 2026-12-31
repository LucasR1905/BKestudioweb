import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useTransform, type MotionValue } from 'framer-motion'
import { ArrowLeft, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { CircularCarousel } from './CircularCarousel'
import { BOOKING_SERVICES, type ServiceOption } from '../data/bookingData'
import { BK_EASE } from '../styles/designSystem'

export type ServiceItem = ServiceOption

interface ServicesBookingLayerProps {
  /** Smoothed 0..1 progress across the sticky About -> Services scene */
  progress: MotionValue<number>
  /** Opens booking action (optionally pre-selecting a service) */
  onBookService?: (serviceName?: string) => void
}

const SERVICE_ITEMS: ServiceItem[] = BOOKING_SERVICES

export function ServicesBookingLayer({
  progress,
  onBookService,
}: ServicesBookingLayerProps) {
  const [mountCarousel, setMountCarousel] = useState(false)
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null)
  const [focusRequest, setFocusRequest] = useState<{
    index: number
    tick: number
  } | null>(null)

  const selectedServiceIndex = selectedService
    ? SERVICE_ITEMS.findIndex((s) => s.title === selectedService.title)
    : -1

  const stepSelectedService = (delta: 1 | -1) => {
    const total = SERVICE_ITEMS.length
    const base = selectedServiceIndex >= 0 ? selectedServiceIndex : 0
    const nextIdx = (base + delta + total) % total
    setSelectedService(SERVICE_ITEMS[nextIdx])
    setFocusRequest({ index: nextIdx, tick: Date.now() })
  }

  // Mount the 3D CircularCarousel right as the section reveals so its "rise" intro plays live in front of the user
  useEffect(() => {
    const unsubscribe = progress.on('change', (v) => {
      if (v >= 0.56) {
        setMountCarousel(true)
      }
      if (v < 0.52) {
        setSelectedService(null)
      }
    })
    return unsubscribe
  }, [progress])

  // Close inline left panel with Escape key
  useEffect(() => {
    if (!selectedService) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedService(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedService])

  // Entire layer reveals in place right as Sobre Nosotros departs (0.58 -> 0.74)
  const layerOpacity = useTransform(progress, [0.58, 0.74], [0, 1])
  const layerPointerEvents = useTransform(progress, (v) =>
    v >= 0.64 ? 'auto' : 'none',
  )

  // "SACAR TURNO" uppercase bold BK green title — masked rise + gentle scale settle
  const titleY = useTransform(progress, [0.6, 0.76], ['105%', '0%'])
  const titleOp = useTransform(progress, [0.6, 0.74], [0, 1])
  const titleScale = useTransform(progress, [0.6, 0.76], [0.95, 1])

  // Accent divider + "Nuestros servicios" subtitle
  const dividerScaleX = useTransform(progress, [0.64, 0.79], [0, 1])
  const subOp = useTransform(progress, [0.65, 0.8], [0, 1])
  const subY = useTransform(progress, [0.65, 0.8], [16, 0])

  // 3D Carousel & bottom CTA container entrance
  const carouselOp = useTransform(progress, [0.67, 0.82], [0, 1])
  const carouselY = useTransform(progress, [0.67, 0.82], [30, 0])
  const carouselScale = useTransform(progress, [0.67, 0.82], [0.96, 1])

  const ctaOp = useTransform(progress, [0.7, 0.84], [0, 1])
  const ctaY = useTransform(progress, [0.7, 0.84], [18, 0])

  return (
    <motion.div
      style={{
        opacity: layerOpacity,
        pointerEvents: layerPointerEvents,
      }}
      className="absolute inset-0 z-20 flex flex-col items-center justify-center pt-[74px] sm:pt-[90px] pb-4 sm:pb-6 px-3 sm:px-6 overflow-hidden"
      aria-label="Sacar turno — Nuestros servicios"
    >
      {/* Centered Bold Uppercase BK Green Header */}
      <div className="w-full max-w-4xl mx-auto flex flex-col items-center text-center mb-1.5 sm:mb-3 shrink-0">
        <div className="overflow-hidden pb-0.5">
          <motion.h2
            style={{
              y: titleY,
              opacity: titleOp,
              scale: titleScale,
            }}
            className="font-sans font-extrabold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-2xl sm:text-4xl md:text-[2.85rem] lg:text-[3.35rem] leading-[1.06] text-[#5C804A] will-change-transform"
          >
            SACAR TURNO
          </motion.h2>
        </div>

        <motion.div
          style={{ scaleX: dividerScaleX }}
          className="mt-2 mb-2 w-12 sm:w-14 h-[1.5px] bg-gradient-to-r from-transparent via-[#5C804A] to-transparent origin-center"
          aria-hidden="true"
        />

        <motion.p
          style={{
            opacity: subOp,
            y: subY,
          }}
          className="bk-eyebrow text-[10px] sm:text-xs tracking-[0.26em] sm:tracking-[0.3em] text-white/80"
        >
          Nuestros servicios
        </motion.p>
      </div>

      {/* Stage: Live 3D Carousel stays visible on BOTH Desktop (shifts left) and Mobile (compacts neatly on top while details + prev/next arrows sit directly below) */}
      <motion.div
        style={{
          opacity: carouselOp,
          y: carouselY,
          scale: carouselScale,
        }}
        className={`relative w-full max-w-[1440px] flex flex-col lg:flex-row items-center justify-center will-change-transform ${
          selectedService
            ? 'h-auto lg:h-[430px] gap-2 lg:gap-0'
            : 'h-[min(48dvh,340px)] sm:h-[400px] md:h-[430px]'
        }`}
      >
        {/* Live 3D Cylinder Carousel — stays visible & interactive while panel is open on Mobile AND Desktop! */}
        <motion.div
          layout
          transition={{ duration: 0.48, ease: BK_EASE }}
          className={`relative w-full min-w-0 ${
            selectedService
              ? 'h-[168px] sm:h-[205px] lg:flex-1 lg:h-full'
              : 'flex-1 h-full'
          }`}
        >
          {mountCarousel && (
            <CircularCarousel
              items={SERVICE_ITEMS}
              initialIndex={1}
              focusRequest={focusRequest}
              preset="cylinder"
              intro="rise"
              cardWidth={244}
              aspectRatio={0.72}
              speed={10}
              captions={!selectedService}
              cardLabels={true}
              gap={48}
              tilt={-3}
              curve={0.88}
              perspective={2700}
              autoplay="drift"
              paused={Boolean(selectedService)}
              dragSensitivity={0.55}
              interval={3}
              direction="left"
              momentum={0.22}
              snap
              pauseOnHover
              focusOnClick
              draggable
              parallax={0.22}
              stretch={0.35}
              fadeColor="#060809"
              depthFade={0.26}
              innerShade={0.48}
              cornerRadius={14}
              onChange={(idx) => {
                // Keep open detail panel synced live when dragging the carousel
                setSelectedService((prev) => (prev ? SERVICE_ITEMS[idx] : null))
              }}
              onItemClick={(item, idx) => {
                const match = SERVICE_ITEMS.find((s) => s.title === item.title)
                if (match) {
                  setSelectedService(match)
                  setFocusRequest({ index: idx, tick: Date.now() })
                }
              }}
            />
          )}
        </motion.div>

        {/* Inline Right Info Panel (Desktop lg+) */}
        <AnimatePresence initial={false}>
          {selectedService && (
            <motion.aside
              key="service-info-panel-desktop"
              initial={{ opacity: 0, width: 0, x: 32 }}
              animate={{ opacity: 1, width: 'auto', x: 0 }}
              exit={{ opacity: 0, width: 0, x: 32 }}
              transition={{ duration: 0.48, ease: BK_EASE }}
              className="hidden lg:flex relative z-30 shrink-0 overflow-hidden items-center justify-start"
            >
              <div className="w-[380px] xl:w-[420px] pl-6 pr-8 py-4 flex flex-col items-start text-left">
                {/* Top row: Back button + Prev / Next service switcher */}
                <div className="w-full flex items-center justify-between gap-3 mb-5">
                  <button
                    type="button"
                    onClick={() => setSelectedService(null)}
                    className="group inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/60 hover:text-white transition-colors cursor-pointer"
                  >
                    <span className="flex items-center justify-center w-7 h-7 rounded-full border border-white/15 bg-white/5 group-hover:border-[#5C804A] group-hover:bg-[#2C3B24]/60 transition-colors">
                      <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-translate-x-0.5" />
                    </span>
                    <span>Volver</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-semibold tracking-[0.2em] text-white/45 tabular-nums mr-1">
                      {String(selectedServiceIndex + 1).padStart(2, '0')} /{' '}
                      {String(SERVICE_ITEMS.length).padStart(2, '0')}
                    </span>
                    <button
                      type="button"
                      onClick={() => stepSelectedService(-1)}
                      aria-label="Servicio anterior"
                      className="w-8 h-8 rounded-full border border-white/15 bg-white/5 text-white/75 hover:text-white hover:border-[#7FA06D] hover:bg-[#2C3B24]/50 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepSelectedService(1)}
                      aria-label="Servicio siguiente"
                      className="w-8 h-8 rounded-full border border-white/15 bg-white/5 text-white/75 hover:text-white hover:border-[#7FA06D] hover:bg-[#2C3B24]/50 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Animated swap when user switches service */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedService.title}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: BK_EASE }}
                    className="flex flex-col items-start"
                  >
                    {selectedService.featured && (
                      <span className="inline-block mb-3 px-3 py-1 rounded-full bg-[#2C3B24]/85 border border-[#5C804A]/50 text-[10px] font-bold uppercase tracking-[0.2em] text-[#DCEAD4]">
                        Servicio principal
                      </span>
                    )}

                    <h3 className="bk-heading-xl text-3xl lg:text-[2.2rem] text-white mb-3">
                      {selectedService.title}
                    </h3>

                    <p className="bk-body text-[15px] text-white/75 mb-7">
                      {selectedService.description}
                    </p>
                  </motion.div>
                </AnimatePresence>

                {/* Right panel "Agendar turno" CTA */}
                <motion.button
                  type="button"
                  onClick={() => onBookService?.(selectedService.title)}
                  initial={{ opacity: 0, x: -32, y: 14 }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  exit={{ opacity: 0, x: -24, y: 10 }}
                  whileHover={{ y: -2, scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.36, delay: 0.1, ease: BK_EASE }}
                  className="bk-cta-alive inline-flex items-center justify-center px-10 py-3.5 rounded-full bg-[#2C3B24] text-white border border-[#5C804A]/60 text-[13px] font-semibold uppercase tracking-[0.24em] whitespace-nowrap transition-colors duration-300 hover:bg-white hover:text-[#0C1014] hover:border-white cursor-pointer"
                >
                  Agendar turno
                </motion.button>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Mobile / Tablet (< lg) Inline Details directly BELOW the live 3D carousel + Left/Right Switcher */}
        <AnimatePresence>
          {selectedService && (
            <motion.aside
              key="service-info-panel-mobile"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 14 }}
              transition={{ duration: 0.34, ease: BK_EASE }}
              className="lg:hidden relative z-30 w-full max-w-md mx-auto rounded-2xl bg-[#0B0F0D]/92 backdrop-blur-md border border-white/12 px-4 py-3.5 sm:p-5 shadow-[0_20px_55px_rgba(0,0,0,0.85)] flex flex-col items-start text-left"
            >
              {/* Top Bar: Volver + Left / Right Service Switcher Buttons */}
              <div className="w-full flex items-center justify-between gap-2 mb-3">
                <button
                  type="button"
                  onClick={() => setSelectedService(null)}
                  className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/65 hover:text-white transition-colors cursor-pointer"
                >
                  <span className="flex items-center justify-center w-7 h-7 rounded-full border border-white/15 bg-white/5">
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </span>
                  <span>Volver</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => stepSelectedService(-1)}
                    aria-label="Servicio anterior"
                    className="w-8 h-8 rounded-full border border-white/18 bg-white/[0.06] text-white hover:border-[#7FA06D] hover:bg-[#2C3B24]/60 active:scale-95 flex items-center justify-center transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-[10px] font-semibold tracking-[0.18em] text-white/55 tabular-nums px-1">
                    {String(selectedServiceIndex + 1).padStart(2, '0')}/
                    {String(SERVICE_ITEMS.length).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepSelectedService(1)}
                    aria-label="Servicio siguiente"
                    className="w-8 h-8 rounded-full border border-white/18 bg-white/[0.06] text-white hover:border-[#7FA06D] hover:bg-[#2C3B24]/60 active:scale-95 flex items-center justify-center transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Animated Service Photo + Title + Description */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedService.title}
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -14 }}
                  transition={{ duration: 0.24, ease: BK_EASE }}
                  className="w-full"
                >
                  <div className="flex items-center gap-3 mb-2.5">
                    <img
                      src={selectedService.src}
                      alt={selectedService.title}
                      draggable={false}
                      style={{
                        objectPosition:
                          selectedService.objectPosition ?? '50% 30%',
                      }}
                      className="w-14 h-16 rounded-xl object-cover ring-1 ring-white/15 shrink-0"
                    />
                    <div className="min-w-0">
                      {selectedService.featured && (
                        <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-[#8EB37B] mb-0.5">
                          Servicio principal
                        </span>
                      )}
                      <h3 className="bk-heading-xl text-xl sm:text-2xl text-white leading-tight">
                        {selectedService.title}
                      </h3>
                    </div>
                  </div>

                  <p className="font-sans text-xs sm:text-[13px] leading-relaxed text-white/78 mb-4">
                    {selectedService.description}
                  </p>
                </motion.div>
              </AnimatePresence>

              <motion.button
                type="button"
                onClick={() => onBookService?.(selectedService.title)}
                whileHover={{ y: -2, scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.25, ease: BK_EASE }}
                className="bk-cta-alive w-full inline-flex items-center justify-center px-8 py-3 rounded-full bg-[#2C3B24] text-white border border-[#5C804A]/60 text-xs font-semibold uppercase tracking-[0.22em] hover:bg-white hover:text-[#0C1014] hover:border-white transition-colors cursor-pointer"
              >
                Agendar turno
              </motion.button>
            </motion.aside>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Bottom "Agendar turno" CTA — hidden on mobile when a service is expanded so the inline panel gets clean room */}
      <motion.div
        style={{
          opacity: ctaOp,
          y: ctaY,
        }}
        className={`mt-2 sm:mt-3 flex flex-col items-center gap-2 sm:gap-3 shrink-0 ${
          selectedService ? 'hidden lg:flex' : 'flex'
        }`}
      >
        <div className="min-h-[50px] flex items-center justify-center">
          <motion.button
            type="button"
            onClick={() => onBookService?.()}
            initial={false}
            animate={
              selectedService
                ? {
                    x: 150,
                    y: -18,
                    opacity: 0,
                    pointerEvents: 'none' as const,
                  }
                : {
                    x: 0,
                    y: 0,
                    opacity: 1,
                    pointerEvents: 'auto' as const,
                  }
            }
            whileHover={selectedService ? undefined : { y: -2, scale: 1.015 }}
            whileTap={selectedService ? undefined : { scale: 0.98 }}
            transition={{
              duration: selectedService ? 0.34 : 0.44,
              delay: selectedService ? 0 : 0.12,
              ease: BK_EASE,
            }}
            className="bk-cta-alive inline-flex items-center justify-center px-11 sm:px-14 py-3.5 rounded-full bg-[#2C3B24] text-white border border-[#5C804A]/55 text-xs sm:text-[13px] font-semibold uppercase tracking-[0.24em] whitespace-nowrap transition-colors duration-300 hover:bg-white hover:text-[#0C1014] hover:border-white cursor-pointer"
          >
            Agendar turno
          </motion.button>
        </div>

        {/* Visible peek cue letting visitors know they can scroll slightly more to pick their barber */}
        <button
          type="button"
          onClick={() => {
            document.getElementById('barberos')?.scrollIntoView({ behavior: 'smooth' })
          }}
          className="group inline-flex flex-col items-center gap-1 pt-1 text-white/55 hover:text-white transition-colors cursor-pointer"
        >
          <span className="text-[10px] font-semibold uppercase tracking-[0.28em]">
            Elegí tu barbero · Pablo o Dylan
          </span>
          <motion.span
            animate={{ y: [0, 4, 0] }}
            transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
            className="text-[#7FA06D]"
          >
            <ChevronDown className="w-4 h-4" />
          </motion.span>
        </button>
      </motion.div>
    </motion.div>
  )
}
