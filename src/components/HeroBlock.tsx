import { useRef } from 'react'
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import { Clock, MapPin, RotateCcw } from 'lucide-react'
import { BkLogoIntro } from './BkLogoIntro'
import { DarkGalleryCarousel } from './DarkGalleryCarousel'

interface HeroBlockProps {
  introDone: boolean
  replayKey: number
  onSignatureComplete: () => void
  onReplayIntro: () => void
  onBookAppointment: () => void
}

const EASE_LUXURY: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function HeroBlock({
  introDone,
  replayKey,
  onSignatureComplete,
  onReplayIntro,
  onBookAppointment,
}: HeroBlockProps) {
  const sceneRef = useRef<HTMLElement | null>(null)

  const { scrollYProgress } = useScroll({
    target: sceneRef,
    offset: ['start start', 'end start'],
  })

  // Buttery cinematic inertia on mouse-wheel scroll
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 26,
    mass: 0.35,
  })

  // Background smoothly transitions from solid BK green (#2C3B24) to pure deep black (#060809)
  const backgroundColor = useTransform(
    smoothProgress,
    [0, 0.16, 0.34],
    ['#2C3B24', '#131A10', '#060809'],
  )

  // Hero dissolves & blurs out as the user scrolls down
  const heroOpacity = useTransform(smoothProgress, [0, 0.16], [1, 0])
  const heroScale = useTransform(smoothProgress, [0, 0.18], [1, 0.93])
  const heroY = useTransform(smoothProgress, [0, 0.18], [0, -48])
  const heroFilter = useTransform(
    smoothProgress,
    [0, 0.16],
    ['blur(0px)', 'blur(14px)'],
  )
  const heroPointerEvents = useTransform(smoothProgress, (v) =>
    v < 0.12 ? 'auto' : 'none',
  )

  // Bottom scroll cue & "Ver firma" fade out quickly once scrolling begins
  const chromeOpacity = useTransform(smoothProgress, [0, 0.06], [1, 0])

  return (
    <section
      id="inicio"
      ref={sceneRef}
      className="relative h-[215vh] w-full bg-[#060809]"
    >
      {/* Sticky full-viewport stage holding both the Hero and the emerging Dark Carousel */}
      <motion.div
        style={{ backgroundColor }}
        className="sticky top-0 h-[100dvh] w-full overflow-hidden flex flex-col items-center justify-center px-4 sm:px-8"
      >
        {/* LAYER 1: Hero Content (dissolves smoothly on scroll) */}
        <motion.div
          style={{
            opacity: heroOpacity,
            scale: heroScale,
            y: heroY,
            filter: heroFilter,
            pointerEvents: heroPointerEvents,
          }}
          className="relative z-10 w-full max-w-4xl mx-auto flex flex-col items-center text-center pt-16 sm:pt-24 pb-8 sm:pb-10 will-change-transform"
        >
          {/* Official BK Estudio Signature Video -> Seamless HD Logo Handoff */}
          <motion.div
            animate={
              introDone
                ? { y: 0, scale: 1 }
                : { y: 54, scale: 1.05 }
            }
            transition={{
              duration: 1.05,
              ease: EASE_LUXURY,
            }}
            className="w-[min(84vw,330px)] sm:w-[440px] md:w-[540px] lg:w-[620px] select-none"
          >
            <BkLogoIntro
              replayKey={replayKey}
              onSignatureComplete={onSignatureComplete}
            />
          </motion.div>

          {/* Hero Editorial Details — understated, smaller, clean white typography */}
          <motion.div
            initial={false}
            animate={
              introDone
                ? { opacity: 1, y: 0, pointerEvents: 'auto' as const }
                : { opacity: 0, y: 22, pointerEvents: 'none' as const }
            }
            transition={{
              duration: 0.9,
              delay: introDone ? 0.12 : 0,
              ease: EASE_LUXURY,
            }}
            className="mt-2 sm:mt-3 flex flex-col items-center w-full"
          >
            {/* Location: "Cofico, Córdoba" */}
            <motion.div
              initial={false}
              animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.75, delay: introDone ? 0.18 : 0, ease: EASE_LUXURY }}
              className="inline-flex items-center gap-1.5 font-sans font-medium text-white/90 drop-shadow-[0_2px_10px_rgba(12,16,20,0.3)]"
            >
              <MapPin className="w-3 h-3 text-white/75 stroke-[1.9]" />
              <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.26em]">
                Cofico, Córdoba
              </span>
            </motion.div>

            {/* Subtle light hairline divider */}
            <motion.div
              initial={false}
              animate={introDone ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
              transition={{ duration: 0.8, delay: introDone ? 0.26 : 0, ease: EASE_LUXURY }}
              className="my-3 sm:my-3.5 w-10 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent origin-center"
            />

            {/* Tagline: "Especialistas en color / Formación profesional" */}
            <motion.p
              initial={false}
              animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.8, delay: introDone ? 0.3 : 0, ease: EASE_LUXURY }}
              className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 font-sans font-medium text-[11px] sm:text-xs md:text-[13px] tracking-[0.16em] uppercase text-white drop-shadow-[0_2px_12px_rgba(12,16,20,0.28)]"
            >
              <span>Especialistas en color</span>
              <span className="text-white/45 select-none" aria-hidden="true">
                /
              </span>
              <span>Formación profesional</span>
            </motion.p>

            {/* Opening Hours */}
            <motion.div
              initial={false}
              animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.8, delay: introDone ? 0.42 : 0, ease: EASE_LUXURY }}
              className="mt-2.5 sm:mt-3 flex flex-col sm:flex-row items-center gap-1 sm:gap-2.5 font-sans font-medium text-white/80 drop-shadow-[0_2px_10px_rgba(12,16,20,0.28)]"
            >
              <div className="inline-flex items-center gap-1.5">
                <Clock className="w-3 h-3 text-white/65 stroke-[1.9]" />
                <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.18em]">
                  Martes a Domingo
                </span>
              </div>

              <span
                className="hidden sm:inline-block w-[1px] h-2.5 bg-white/25"
                aria-hidden="true"
              />

              <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[10px] sm:text-[11px] tracking-[0.06em] tabular-nums">
                <span>10:00 a.m. – 1:30 p.m.</span>
                <span className="text-white/40">·</span>
                <span>3:00 p.m. – 9:00 p.m.</span>
              </div>
            </motion.div>

            {/* Primary CTA Button: "Agendar turno" — subtle breathing halo around border */}
            <motion.div
              initial={false}
              animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ duration: 0.85, delay: introDone ? 0.54 : 0, ease: EASE_LUXURY }}
              className="mt-7 sm:mt-8"
            >
              <motion.button
                type="button"
                onClick={onBookAppointment}
                whileHover={{ y: -2, scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.25, ease: EASE_LUXURY }}
                className="bk-cta-alive relative inline-flex items-center justify-center px-9 sm:px-14 py-3.5 sm:py-4 rounded-full bg-[#0C1014] text-white border border-white/18 transition-colors duration-400 hover:bg-white hover:text-[#0C1014] hover:border-white cursor-pointer"
              >
                <span className="font-sans text-xs sm:text-[13px] font-semibold uppercase tracking-[0.24em]">
                  Agendar turno
                </span>
              </motion.button>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* LAYER 2: Emerging Dark Horizontal Carousel (scroll-driven) */}
        <DarkGalleryCarousel progress={smoothProgress} />

        {/* Minimalist Preloader Hairline — runs strictly during the signing animation */}
        <AnimatePresence>
          {!introDone && (
            <motion.div
              key={`loader-${replayKey}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="fixed bottom-0 left-0 right-0 z-40 h-[2px] bg-white/10 overflow-hidden"
              aria-hidden="true"
            >
              <motion.div
                className="h-full bg-white/80 origin-left"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 2.35, ease: [0.35, 0.05, 0.25, 1] }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Discreet bottom-right button to replay the signature intro on demand */}
        <motion.div
          style={{ opacity: chromeOpacity }}
          className="hidden sm:block absolute bottom-8 right-12 z-30"
        >
          <motion.button
            type="button"
            onClick={onReplayIntro}
            initial={{ opacity: 0 }}
            animate={{ opacity: introDone ? 1 : 0 }}
            transition={{ duration: 0.6, delay: introDone ? 0.9 : 0 }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] uppercase tracking-[0.2em] text-white/40 hover:text-white/90 hover:bg-white/8 transition-all duration-300 cursor-pointer"
            title="Volver a ver animación de firma"
            aria-hidden={!introDone}
          >
            <RotateCcw className="w-3 h-3" />
            <span>Ver firma</span>
          </motion.button>
        </motion.div>

        {/* Subtle vertical scroll indicator */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: chromeOpacity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 pointer-events-none"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: introDone ? 0.6 : 0 }}
            transition={{ duration: 0.8, delay: introDone ? 0.95 : 0 }}
            className="flex flex-col items-center gap-2"
          >
            <motion.div
              animate={{ scaleY: [0.35, 1, 0.35], opacity: [0.35, 0.9, 0.35] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              className="w-[1px] h-7 bg-gradient-to-b from-white/0 via-white/80 to-white/0 origin-top"
            />
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  )
}
