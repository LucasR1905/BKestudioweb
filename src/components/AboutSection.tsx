import { useEffect, useRef } from 'react'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { BK_SCROLL_SPRING } from '../styles/designSystem'
import { ServicesBookingLayer } from './ServicesBookingLayer'

interface AboutSectionProps {
  onBookService?: (serviceName?: string) => void
}

const PILLARS = [
  'Especialistas en color',
  'Indumentaria urbana',
  'Cursos de barbería',
] as const

const TITLE_LINES = [
  'Más que un corte,',
  'una experiencia',
  'con estilo propio',
] as const

export function AboutSection({ onBookService }: AboutSectionProps) {
  const sceneRef = useRef<HTMLElement | null>(null)

  // Continuous sticky scene (h-[270vh]):
  // 0.06 -> 0.25: Sobre Nosotros rapidly focuses & settles crisp BEFORE the section even docks at top
  // 0.25 -> 0.54: Sobre Nosotros rests 100% crisp and readable in the viewport
  // 0.54 -> 0.66: Sobre Nosotros exits gracefully IN PLACE
  // 0.60 -> 0.80: Sacar Turno + Servicios + 3D CircularCarousel emerge IN PLACE
  // 0.80 -> 1.00: Sacar Turno stays active and interactive
  const { scrollYProgress } = useScroll({
    target: sceneRef,
    offset: ['start end', 'end end'],
  })

  const smooth = useSpring(scrollYProgress, BK_SCROLL_SPRING)

  // Gentle auto-settle: if the visitor arrives at Sobre Nosotros and pauses slightly before it docks,
  // smoothly glide it right into the crisp reading position without fighting manual scroll.
  useEffect(() => {
    let settleTimer = 0
    let lastScrollY = window.scrollY
    let autoSettled = false
    let isScrollingDown = true

    const onScroll = () => {
      const currentY = window.scrollY
      isScrollingDown = currentY >= lastScrollY
      lastScrollY = currentY
      window.clearTimeout(settleTimer)

      const el = sceneRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight || 1

      // Reset settle flag once user leaves the top zone of Sobre Nosotros
      if (rect.top > vh * 0.85 || rect.top < -vh * 0.25) {
        autoSettled = false
        return
      }

      // If scrolling downward and section is mostly in view (between 8% and 62% from top), gently dock to top
      if (isScrollingDown && !autoSettled && rect.top > vh * 0.05 && rect.top < vh * 0.62) {
        settleTimer = window.setTimeout(() => {
          const fresh = sceneRef.current?.getBoundingClientRect()
          if (!fresh) return
          if (fresh.top > vh * 0.04 && fresh.top < vh * 0.62) {
            autoSettled = true
            window.scrollTo({
              top: window.scrollY + fresh.top,
              behavior: 'smooth',
            })
          }
        }, 220)
      }
    }

    const cancelPending = () => {
      window.clearTimeout(settleTimer)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('touchstart', cancelPending, { passive: true })
    window.addEventListener('wheel', cancelPending, { passive: true })
    return () => {
      window.clearTimeout(settleTimer)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('touchstart', cancelPending)
      window.removeEventListener('wheel', cancelPending)
    }
  }, [])

  // --- SOBRE NOSOTROS ANIMATIONS (fast focus 0.06..0.25, crisp rest 0.25..0.54, exit in-place 0.54..0.66) ---
  const aboutPointerEvents = useTransform(smooth, (v) =>
    v >= 0.08 && v <= 0.6 ? 'auto' : 'none',
  )

  const imgOpacity = useTransform(smooth, [0.06, 0.21, 0.54, 0.66], [0, 1, 1, 0])
  const imgX = useTransform(smooth, [0.06, 0.22, 0.54, 0.66], [-40, 0, 0, -48])
  const imgScale = useTransform(smooth, [0.06, 0.22, 0.54, 0.66], [0.94, 1, 1, 0.93])
  const imgClip = useTransform(
    smooth,
    [0.06, 0.22, 0.54, 0.67],
    [
      'inset(10% 0% 10% 0% round 16px)',
      'inset(0% 0% 0% 0% round 16px)',
      'inset(0% 0% 0% 0% round 16px)',
      'inset(14% 0% 14% 0% round 16px)',
    ],
  )
  const imgInnerScale = useTransform(smooth, [0.06, 0.24, 0.54, 0.67], [1.1, 1.01, 1.01, 1.12])
  const imgInnerY = useTransform(smooth, [0.06, 0.68], ['-2%', '2%'])

  const eyebrowLineScaleX = useTransform(smooth, [0.07, 0.2, 0.54, 0.64], [0, 1, 1, 0])
  const eyebrowOpacity = useTransform(smooth, [0.08, 0.2, 0.54, 0.64], [0, 1, 1, 0])
  const eyebrowX = useTransform(smooth, [0.08, 0.2, 0.54, 0.64], [-14, 0, 0, -16])

  const line0Y = useTransform(smooth, [0.09, 0.21, 0.54, 0.64], ['100%', '0%', '0%', '-90%'])
  const line0Op = useTransform(smooth, [0.09, 0.2, 0.54, 0.64], [0, 1, 1, 0])

  const line1Y = useTransform(smooth, [0.11, 0.23, 0.54, 0.65], ['100%', '0%', '0%', '-90%'])
  const line1Op = useTransform(smooth, [0.11, 0.22, 0.54, 0.65], [0, 1, 1, 0])

  const line2Y = useTransform(smooth, [0.13, 0.24, 0.55, 0.66], ['100%', '0%', '0%', '-90%'])
  const line2Op = useTransform(smooth, [0.13, 0.23, 0.55, 0.66], [0, 1, 1, 0])

  const lineTransforms = [
    { y: line0Y, opacity: line0Op },
    { y: line1Y, opacity: line1Op },
    { y: line2Y, opacity: line2Op },
  ]

  const bodyOpacity = useTransform(smooth, [0.12, 0.24, 0.54, 0.65], [0, 1, 1, 0])
  const bodyY = useTransform(smooth, [0.12, 0.24, 0.54, 0.65], [22, 0, 0, -28])
  const bodyFilter = useTransform(
    smooth,
    [0.12, 0.23, 0.54, 0.65],
    ['blur(4px)', 'blur(0px)', 'blur(0px)', 'blur(8px)'],
  )

  const dividerScaleX = useTransform(smooth, [0.15, 0.25, 0.54, 0.64], [0, 1, 1, 0])
  const p0Op = useTransform(smooth, [0.16, 0.25, 0.54, 0.63], [0, 1, 1, 0])
  const p0Y = useTransform(smooth, [0.16, 0.25, 0.54, 0.63], [12, 0, 0, -16])
  const p1Op = useTransform(smooth, [0.18, 0.27, 0.54, 0.64], [0, 1, 1, 0])
  const p1Y = useTransform(smooth, [0.18, 0.27, 0.54, 0.64], [12, 0, 0, -16])
  const p2Op = useTransform(smooth, [0.19, 0.28, 0.55, 0.65], [0, 1, 1, 0])
  const p2Y = useTransform(smooth, [0.19, 0.28, 0.55, 0.65], [12, 0, 0, -16])

  const pillarTransforms = [
    { opacity: p0Op, y: p0Y },
    { opacity: p1Op, y: p1Y },
    { opacity: p2Op, y: p2Y },
  ]

  return (
    <section
      id="nosotros"
      ref={sceneRef}
      className="relative h-[270vh] w-full bg-bk-black text-bk-white"
    >
      {/* Anchor positioned at the exact scroll offset where Sacar Turno is fully revealed */}
      <div
        id="turnos"
        aria-hidden="true"
        className="pointer-events-none absolute left-0 right-0 top-[63%] h-px"
      />

      {/* Sticky full-viewport stage holding both Sobre Nosotros and the in-place transition to Sacar Turno */}
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden flex items-center justify-center">
        {/* LAYER 1: Sobre Nosotros */}
        <motion.div
          style={{ pointerEvents: aboutPointerEvents }}
          className="relative z-10 w-full bk-container pt-[72px] sm:pt-[84px] pb-4 sm:pb-8"
        >
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-7 lg:gap-16 items-center">
            {/* Left Column: Clean Team & Studio Photo with curtain reveal + Ken Burns zoom */}
            <motion.div
              style={{
                opacity: imgOpacity,
                x: imgX,
                scale: imgScale,
                clipPath: imgClip,
              }}
              className="lg:col-span-5 will-change-transform"
            >
              <div className="relative overflow-hidden rounded-2xl bg-[#0C1014] shadow-[0_28px_80px_rgba(0,0,0,0.75)] ring-1 ring-white/10 aspect-[16/9] sm:aspect-[16/10] lg:aspect-[4/5] max-w-[360px] sm:max-w-[440px] lg:max-w-none mx-auto">
                <motion.img
                  src="/about-team.jpg"
                  alt="Equipo de barberos y clientes compartiendo un buen momento en BK Estudio"
                  draggable={false}
                  style={{ scale: imgInnerScale, y: imgInnerY }}
                  className="w-full h-[108%] -mt-[4%] object-cover object-[50%_28%] lg:object-center will-change-transform"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent"
                />
              </div>
            </motion.div>

            {/* Right Column: Masked Staggered Display Title + Editorial Copy */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="inline-flex items-center gap-3 mb-2.5 sm:mb-4 lg:mb-5">
                <motion.span
                  style={{ scaleX: eyebrowLineScaleX }}
                  className="w-7 sm:w-9 h-[1.5px] bg-[#5C7A4D] origin-left"
                  aria-hidden="true"
                />
                <motion.span
                  style={{ opacity: eyebrowOpacity, x: eyebrowX }}
                  className="bk-eyebrow text-[10px] sm:text-[11px] text-[#7FA06D]"
                >
                  Sobre Nosotros
                </motion.span>
              </div>

              <h2 className="bk-heading-xl text-[1.45rem] sm:text-3xl md:text-[2.5rem] lg:text-[3.15rem] text-bk-white mb-3 sm:mb-5 lg:mb-7">
                {TITLE_LINES.map((line, i) => (
                  <span key={line} className="block overflow-hidden pb-0.5 sm:pb-1">
                    <motion.span
                      style={lineTransforms[i]}
                      className="block will-change-transform"
                    >
                      {line}
                    </motion.span>
                  </span>
                ))}
              </h2>

              <motion.p
                style={{
                  opacity: bodyOpacity,
                  y: bodyY,
                  filter: bodyFilter,
                }}
                className="bk-body text-[13px] leading-[1.6] sm:text-[15px] sm:leading-[1.72] lg:text-[17px] lg:leading-[1.8] text-white/75 max-w-2xl will-change-transform"
              >
                Somos un espacio pensado para quienes buscan algo más que pasar
                por la silla: queremos que cada visita sea un buen momento.
                Especialistas en color y con un servicio de primer nivel,
                combinamos técnica, buena energía y esa cercanía que hace que
                nuestros barberos se sientan como amigos. Además, impulsamos la
                cultura urbana con nuestra propia línea de indumentaria y formamos
                a la próxima generación de profesionales a través de nuestros
                cursos de barbería. Vení a renovar tu imagen, compartir una charla
                y ser parte de nuestra comunidad.
              </motion.p>

              <div className="mt-4 sm:mt-7 lg:mt-9 pt-3.5 sm:pt-5 lg:pt-6 relative">
                <motion.div
                  style={{ scaleX: dividerScaleX }}
                  className="absolute top-0 left-0 right-0 h-[1px] bg-white/14 origin-left"
                  aria-hidden="true"
                />
                <div className="flex flex-wrap items-center gap-x-5 sm:gap-x-7 gap-y-2 sm:gap-y-3">
                  {PILLARS.map((pillar, i) => (
                    <motion.div
                      key={pillar}
                      style={pillarTransforms[i]}
                      className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.16em] sm:tracking-[0.18em] text-white/85 will-change-transform"
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#6E915C]"
                        aria-hidden="true"
                      />
                      <span>{pillar}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* LAYER 2: Sacar Turno + Servicios + 3D Circular Carousel (replaces Sobre Nosotros in place) */}
        <ServicesBookingLayer
          progress={smooth}
          onBookService={onBookService}
        />
      </div>
    </section>
  )
}
