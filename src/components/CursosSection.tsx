import { useRef, useState, type MouseEvent } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import { ArrowUpRight, Plus } from 'lucide-react'
import { BK_EASE, BK_SCROLL_SPRING } from '../styles/designSystem'

const COURSE_WHATSAPP_NUMBER = '5493516817420'

interface CourseOption {
  id: string
  num: string
  title: string
  hook: string
  modality: string
  summary: string
  image: string
  imageAlt: string
  imagePos: string
  whatsappText: string
}

const COURSE_OPTIONS: readonly CourseOption[] = [
  {
    id: 'barberia-inicial',
    num: '01',
    title: 'Curso de Barbería Inicial',
    hook: 'Los primeros pasos para hacer lo que te gusta.',
    modality: '4 clases intensivas 1-1 con Dylan.',
    summary:
      'Empezá desde cero con práctica real en salón: herramientas, degradés limpios y terminaciones con base profesional.',
    image: '/courses/curso-inicial.jpg',
    imageAlt: 'Curso de Barbería Inicial — 4 clases intensivas 1-1 con Dylan Puchetta',
    imagePos: 'object-[50%_20%]',
    whatsappText:
      '¡Hola Dylan! Vi el Curso de Barbería Inicial (4 clases intensivas 1-1) en la web de BK Estudio y quiero más información.',
  },
  {
    id: 'perfeccionamiento',
    num: '02',
    title: 'Curso de Perfeccionamiento',
    hook: 'La práctica hace al maestro.',
    modality: '4 clases intensivas de perfeccionamiento 1-1 con Dylan.',
    summary:
      'Pulí tu técnica mano a mano con Dylan: fades invisibles, control de tijera, precisión y acabados de estudio.',
    image: '/courses/curso-perfeccionamiento.jpg',
    imageAlt: 'Curso de Perfeccionamiento — 4 clases intensivas 1-1 con Dylan Puchetta',
    imagePos: 'object-[50%_25%]',
    whatsappText:
      '¡Hola Dylan! Vi el Curso de Perfeccionamiento (4 clases intensivas 1-1) en la web de BK Estudio y quiero más información.',
  },
  {
    id: 'colorimetria',
    num: '03',
    title: 'Seminario de Colorimetría',
    hook: 'Aprendé a hacer grandes cambios.',
    modality: 'Seminario intensivo con Dylan 1-1.',
    summary:
      'Dominá decoloraciones, reflejos y platinados limpios cuidando siempre la salud del cabello con método real de salón.',
    image: '/courses/seminario-colorimetria.jpg',
    imageAlt: 'Seminario de Colorimetría intensivo 1-1 con Dylan Puchetta',
    imagePos: 'object-[50%_18%]',
    whatsappText:
      '¡Hola Dylan! Vi el Seminario de Colorimetría intensivo 1-1 en la web de BK Estudio y quiero más información.',
  },
] as const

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

/**
 * Unified BK Estudio WhatsApp CTA button matching HeroBlock & ServicesBookingLayer animations.
 */
function CourseWhatsAppButton({
  href,
  label,
}: {
  href: string
  label: string
}) {
  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      whileHover={{ y: -2, scale: 1.015 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.25, ease: BK_EASE }}
      className="bk-cta-alive group inline-flex items-center justify-center gap-2.5 px-10 sm:px-12 py-3.5 rounded-full bg-[#2C3B24] text-white border border-[#5C804A]/60 text-xs sm:text-[13px] font-semibold uppercase tracking-[0.22em] whitespace-nowrap transition-colors duration-300 hover:bg-white hover:text-[#0C1014] hover:border-white cursor-pointer select-none"
    >
      <WhatsAppIcon className="w-4 h-4 shrink-0 text-[#A7DB8B] transition-colors duration-300 group-hover:text-[#2C3B24]" />
      <span>{label}</span>
      <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </motion.a>
  )
}

export function CursosSection() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)

  const [activeIdx, setActiveIdx] = useState<number | null>(null)

  const toggleCourse = (idx: number) => {
    setActiveIdx((prev) => (prev === idx ? null : idx))
  }

  // Scroll-driven portal rising cleanly from Indumentaria (#F7F7F4) into deep dark (#060809)
  const { scrollYProgress: portalScroll } = useScroll({
    target: sectionRef,
    offset: ['start end', 'start 16%'],
  })
  const smoothPortal = useSpring(portalScroll, BK_SCROLL_SPRING)

  const portalClip = useTransform(
    smoothPortal,
    [0.04, 0.84],
    [
      'inset(4% 5% 0% 5% round 46px 46px 0px 0px)',
      'inset(0% 0% 0% 0% round 0px 0px 0px 0px)',
    ],
  )
  const portalScale = useTransform(smoothPortal, [0.04, 0.84], [0.96, 1])

  // Unified depth parallax across the wide barbershop studio + bottom-right pop-out chair
  const { scrollYProgress: stageScroll } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  })
  const smoothStage = useSpring(stageScroll, BK_SCROLL_SPRING)

  const bgY = useTransform(smoothStage, [0, 1], ['-4%', '4%'])
  const bgScale = useTransform(smoothStage, [0, 1], [1.05, 1.0])
  const chairScrollY = useTransform(smoothStage, [0.1, 0.9], [46, -24])
  const chairScrollScale = useTransform(smoothStage, [0.1, 0.65, 1], [0.94, 1.03, 1.06])
  const chairScrollRotate = useTransform(smoothStage, [0.1, 0.9], [2, -1.2])

  // Reactive cursor depth parallax for the bottom-right barber chair
  const chairMouseRawX = useMotionValue(0)
  const chairMouseRawY = useMotionValue(0)
  const chairMouseX = useSpring(chairMouseRawX, { stiffness: 110, damping: 20 })
  const chairMouseY = useSpring(chairMouseRawY, { stiffness: 110, damping: 20 })

  const handleStageMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = stageRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    chairMouseRawX.set(nx * -28)
    chairMouseRawY.set(ny * -18)
  }

  const handleStageMouseLeave = () => {
    chairMouseRawX.set(0)
    chairMouseRawY.set(0)
  }

  const activeCourse = activeIdx !== null ? COURSE_OPTIONS[activeIdx] : null
  const whatsappMessage = activeCourse
    ? activeCourse.whatsappText
    : '¡Hola Dylan! Vi los cursos de formación en la web de BK Estudio y quiero más información.'
  const whatsappUrl = `https://wa.me/${COURSE_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    whatsappMessage,
  )}`

  return (
    <section
      id="cursos"
      ref={sectionRef}
      className="relative w-full bg-[#F7F7F4] pt-4 sm:pt-8 scroll-mt-[68px] sm:scroll-mt-[84px]"
      aria-label="Formación por Dylan Puchetta — Cursos de Barbería y Colorimetría"
    >
      {/* Expanding Dark Architectural Portal rising from Indumentaria */}
      <motion.div
        ref={stageRef}
        onMouseMove={handleStageMouseMove}
        onMouseLeave={handleStageMouseLeave}
        style={{
          clipPath: portalClip,
          scale: portalScale,
        }}
        className="relative w-full min-h-[78vh] lg:min-h-[88vh] bg-bk-black text-bk-white overflow-hidden will-change-transform"
      >
        {/* Top BK Green Accent Hairline */}
        <div
          aria-hidden="true"
          className="absolute top-0 left-1/2 -translate-x-1/2 z-30 w-24 h-[3px] bg-[#5C804A] rounded-b-full"
        />

        {/* ================================================================
            FULL-FRAME WIDE BARBERSHOP BACKGROUND:
            Left & Right stations (mirrors, clippers, softbox, shelves, towels)
            stay clearly exposed and unobstructed on both sides!
           ================================================================ */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
          <motion.img
            src="/courses/studio-bg-wide.jpg"
            alt=""
            draggable={false}
            style={{ y: bgY, scale: bgScale }}
            className="w-full h-[110%] -mt-[5%] object-cover object-center brightness-[0.58] contrast-[1.06] saturate-[0.92] will-change-transform select-none"
          />

          {/* Soft center-only vignette for effortless text contrast */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_40%_58%_at_50%_54%,rgba(6,8,9,0.74)_0%,rgba(6,8,9,0.36)_64%,transparent_100%)]" />
          {/* Gentle top/bottom vertical blend */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#060809]/72 via-transparent to-[#060809]/78" />
          {/* Smooth dynamic darkening whenever a course image is open so the photo & info pop cleanly */}
          <motion.div
            animate={{ opacity: activeCourse ? 0.5 : 0 }}
            transition={{ duration: 0.32, ease: BK_EASE }}
            className="absolute inset-0 bg-[#060809]"
          />
        </div>

        {/* ================================================================
            UNIFIED OPEN COMPOSITION (NO CARDS · NO TABS):
            TOP: Crisp "FORMACIÓN" + "por Dylan Puchetta"
            CENTER: Open 3-course interactive editorial runway floating on the center wall
            BOTTOM-RIGHT CORNER: Large animated pop-out barber chair
           ================================================================ */}
        <div className="bk-container relative z-10 pt-16 sm:pt-20 lg:pt-24 pb-8 sm:pb-12 lg:pb-20">
          {/* TOP: Monumental Bold "FORMACIÓN" + "por Dylan Puchetta" */}
          <header className="flex flex-col items-center text-center mb-10 sm:mb-12 lg:mb-14">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.85, ease: BK_EASE }}
              className="font-sans font-extrabold uppercase tracking-[-0.03em] text-[clamp(2.55rem,11.5vw,5.5rem)] leading-[0.9] text-white drop-shadow-[0_10px_32px_rgba(0,0,0,0.82)] select-none"
            >
              FORMACIÓN
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.75, delay: 0.12, ease: BK_EASE }}
              className="mt-2 sm:mt-2.5 font-sans font-light text-lg sm:text-2xl lg:text-[1.6rem] tracking-[0.03em] text-white/88 drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)]"
            >
              por{' '}
              <span className="font-semibold text-white">Dylan Puchetta</span>
            </motion.p>

            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.8, delay: 0.2, ease: BK_EASE }}
              className="mt-4 w-16 h-[1.5px] bg-gradient-to-r from-transparent via-[#7FA06D] to-transparent origin-center"
              aria-hidden="true"
            />
          </header>

          {/* CENTER: Pure Open Interactive Editorial Runway (fits cleanly between left & right barbershop mirrors!) */}
          <div className="relative z-20 w-full max-w-[500px] lg:max-w-[445px] xl:max-w-[520px] mx-auto">
            {/* LARGE FLOATING COURSE IMAGE — Fast 3D perspective angle pointing toward center (left edge closer/larger, right edge angled inward) */}
            <div
              style={{ perspective: '950px' }}
              className="hidden lg:block pointer-events-none absolute top-1/2 -translate-y-1/2 right-[calc(100%+1.5rem)] xl:right-[calc(100%+2.75rem)] lg:w-[225px] xl:w-[310px] 2xl:w-[355px] z-20"
            >
              <AnimatePresence mode="wait">
                {activeCourse && (
                  <motion.div
                    key={`left-photo-${activeCourse.id}`}
                    initial={{
                      opacity: 0,
                      x: 38,
                      scale: 0.92,
                      rotateY: 32,
                      clipPath: 'inset(6% 0% 6% 100% round 18px)',
                    }}
                    animate={{
                      opacity: 1,
                      x: 0,
                      scale: 1,
                      rotateY: 16,
                      clipPath: 'inset(0% 0% 0% 0% round 18px)',
                      transition: { duration: 0.34, ease: [0.16, 1, 0.3, 1] },
                    }}
                    exit={{
                      opacity: 0,
                      x: 30,
                      scale: 0.92,
                      rotateY: 28,
                      clipPath: 'inset(6% 0% 6% 100% round 18px)',
                      transition: { duration: 0.24, ease: [0.4, 0, 1, 1] },
                    }}
                    style={{
                      transformStyle: 'preserve-3d',
                      transformOrigin: 'right center',
                    }}
                    className="relative overflow-hidden rounded-[18px] bg-[#0C1014] ring-1 ring-white/20 shadow-[20px_32px_90px_rgba(0,0,0,0.92)] aspect-[3/4] will-change-transform"
                  >
                    <motion.img
                      src={activeCourse.image}
                      alt={activeCourse.imageAlt}
                      draggable={false}
                      initial={{ scale: 1.1 }}
                      animate={{ scale: 1.01 }}
                      exit={{ scale: 1.06 }}
                      transition={{ duration: 0.45, ease: BK_EASE }}
                      className={`w-full h-full object-cover ${activeCourse.imagePos} grayscale contrast-[1.1] brightness-[0.98] will-change-transform select-none`}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#060809]/45 via-transparent to-white/[0.06]"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="border-t border-white/18">
              {COURSE_OPTIONS.map((option, idx) => {
                const isOpen = idx === activeIdx
                return (
                  <div
                    key={option.id}
                    className="border-b border-white/18 transition-colors duration-300"
                  >
                    {/* Direct Clickable Course Row — Clicking active row / X smoothly closes it */}
                    <button
                      type="button"
                      onClick={() => toggleCourse(idx)}
                      aria-expanded={isOpen}
                      aria-label={
                        isOpen
                          ? `Cerrar ${option.title}`
                          : `Abrir ${option.title}`
                      }
                      className="group w-full py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer focus:outline-none"
                    >
                      <div className="flex items-baseline gap-3.5 sm:gap-4 min-w-0">
                        <span
                          className={`font-sans text-[11px] font-semibold tracking-[0.24em] transition-colors duration-300 ${
                            isOpen
                              ? 'text-[#8EB37B]'
                              : 'text-white/40 group-hover:text-[#8EB37B]/80'
                          }`}
                        >
                          {option.num}
                        </span>
                        <h3
                          className={`font-sans font-extrabold uppercase tracking-[-0.02em] text-lg sm:text-xl lg:text-[1.45rem] leading-tight transition-all duration-300 drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)] ${
                            isOpen
                              ? 'text-white translate-x-0'
                              : 'text-white/52 group-hover:text-white/90 group-hover:translate-x-1.5'
                          }`}
                        >
                          {option.title}
                        </h3>
                      </div>

                      <motion.span
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        whileHover={{ scale: 1.15 }}
                        transition={{ duration: 0.35, ease: BK_EASE }}
                        className={`shrink-0 p-1 transition-colors duration-300 ${
                          isOpen
                            ? 'text-[#8EB37B] group-hover:text-white'
                            : 'text-white/45 group-hover:text-white/85'
                        }`}
                        aria-hidden="true"
                      >
                        <Plus className="w-5 h-5 stroke-[1.75]" />
                      </motion.span>
                    </button>

                    {/* Smoothly Expanding Course Details */}
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          key={`content-${option.id}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.32, ease: BK_EASE }}
                          className="overflow-hidden"
                        >
                          <div className="pb-6 pt-1">
                            {/* Concise Fast-Reading Info */}
                            <motion.div
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -6 }}
                              transition={{
                                duration: 0.42,
                                delay: 0.05,
                                ease: BK_EASE,
                              }}
                              className="border-l-2 border-[#6E915C] pl-4 space-y-2 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]"
                            >
                              <p className="font-serif italic text-lg sm:text-xl leading-snug text-white">
                                {option.hook}
                              </p>
                              <p className="font-sans text-xs sm:text-[13px] font-semibold tracking-[0.02em] text-[#9BC487]">
                                {option.modality}
                              </p>
                              <p className="font-sans text-[13px] sm:text-sm leading-relaxed text-white/82">
                                {option.summary}
                              </p>
                            </motion.div>

                            {/* Mobile / Tablet (< lg) Larger Course Photo with Fast Open & Close Animation */}
                            <motion.div
                              initial={{
                                opacity: 0,
                                y: 14,
                                scale: 0.94,
                                clipPath: 'inset(0% 0% 100% 0% round 16px)',
                              }}
                              animate={{
                                opacity: 1,
                                y: 0,
                                scale: 1,
                                clipPath: 'inset(0% 0% 0% 0% round 16px)',
                              }}
                              exit={{
                                opacity: 0,
                                y: 10,
                                scale: 0.94,
                                clipPath: 'inset(0% 0% 100% 0% round 16px)',
                              }}
                              transition={{ duration: 0.34, ease: BK_EASE }}
                              className="lg:hidden mt-5 mx-auto w-full max-w-[260px] sm:max-w-[290px] aspect-[3/4] overflow-hidden rounded-2xl bg-[#0C1014] ring-1 ring-white/15 shadow-[0_22px_55px_rgba(0,0,0,0.82)]"
                            >
                              <img
                                src={option.image}
                                alt={option.imageAlt}
                                draggable={false}
                                className={`w-full h-full object-cover ${option.imagePos} grayscale contrast-[1.08] brightness-[0.95] select-none`}
                              />
                            </motion.div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>

            {/* ONLY CTA: Unified BK Estudio WhatsApp Button (positioned cleanly so the raised 3D chair subtly overlaps its right corner plane!) */}
            <div className="relative z-20 mt-8 sm:mt-9 flex justify-start sm:justify-center">
              <CourseWhatsAppButton
                href={whatsappUrl}
                label="Consultar por WhatsApp"
              />
            </div>
          </div>
        </div>

        {/* ================================================================
            BOTTOM-RIGHT CORNER: RAISED 3D POP-OUT BARBER CHAIR
            Pulled higher with subtle 3D overlap over the button plane & zero dead space below
           ================================================================ */}
        <motion.div
          style={{
            y: chairScrollY,
            scale: chairScrollScale,
            rotate: chairScrollRotate,
          }}
          className="relative lg:absolute lg:right-2 xl:right-8 lg:bottom-6 xl:bottom-8 z-30 -mt-20 sm:-mt-28 lg:mt-0 pb-2 lg:pb-0 -mr-2 sm:pr-4 lg:pr-0 w-[235px] sm:w-[305px] md:w-[345px] lg:w-[360px] xl:w-[470px] 2xl:w-[530px] ml-auto pointer-events-none select-none will-change-transform"
        >
          <motion.div
            style={{ x: chairMouseX, y: chairMouseY }}
            initial={{ opacity: 0, x: 52, y: 40, scale: 0.9 }}
            whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 1.0, delay: 0.1, ease: BK_EASE }}
            className="relative will-change-transform"
          >
            {/* Grounded dark studio shadow beneath the hydraulic base */}
            <div
              aria-hidden="true"
              className="absolute left-[16%] right-[8%] -bottom-2 h-11 rounded-full bg-black/90 blur-2xl"
            />

            <img
              src="/courses/barber-chair.png"
              alt="Silla de barbero profesional"
              draggable={false}
              className="relative z-10 w-full h-auto object-contain drop-shadow-[0_36px_64px_rgba(0,0,0,0.92)]"
            />
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  )
}
