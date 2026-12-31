import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { BK_EASE } from '../styles/designSystem'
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
  const sectionRef = useRef<HTMLElement | null>(null)
  const inView = useInView(sectionRef, { once: true, amount: 'some' })

  return (
    <>
      {/* ================================================================
          SOBRE NOSOTROS — Natural scroll flow (never traps or freezes scroll)
         ================================================================ */}
      <section
        id="nosotros"
        ref={sectionRef}
        className="relative w-full bg-bk-black text-bk-white py-20 sm:py-28 lg:py-36 overflow-hidden scroll-mt-[68px] sm:scroll-mt-[84px]"
        aria-label="Sobre Nosotros"
      >
        <div className="bk-container">
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-16 items-center">
            {/* Left Column: Clean Team & Studio Photo with curtain reveal + Ken Burns settle */}
            <motion.div
              initial={{
                opacity: 0,
                x: -36,
                scale: 0.95,
                clipPath: 'inset(10% 0% 10% 0% round 16px)',
              }}
              animate={
                inView
                  ? {
                      opacity: 1,
                      x: 0,
                      scale: 1,
                      clipPath: 'inset(0% 0% 0% 0% round 16px)',
                    }
                  : undefined
              }
              transition={{ duration: 0.85, ease: BK_EASE }}
              className="lg:col-span-5 will-change-transform"
            >
              <div className="relative overflow-hidden rounded-2xl bg-[#0C1014] shadow-[0_28px_80px_rgba(0,0,0,0.75)] ring-1 ring-white/10 aspect-[16/10] sm:aspect-[4/3] lg:aspect-[4/5] max-w-[440px] lg:max-w-none mx-auto">
                <motion.img
                  src="/about-team.jpg"
                  alt="Equipo de barberos y clientes compartiendo un buen momento en BK Estudio"
                  draggable={false}
                  initial={{ scale: 1.09 }}
                  animate={inView ? { scale: 1.01 } : undefined}
                  transition={{ duration: 1.1, ease: BK_EASE }}
                  className="w-full h-full object-cover object-[50%_26%] lg:object-center will-change-transform"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent"
                />
              </div>
            </motion.div>

            {/* Right Column: Masked Staggered Display Title + Editorial Copy */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="inline-flex items-center gap-3 mb-4 sm:mb-5">
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={inView ? { scaleX: 1 } : undefined}
                  transition={{ duration: 0.7, ease: BK_EASE }}
                  className="w-8 sm:w-9 h-[1.5px] bg-[#5C7A4D] origin-left"
                  aria-hidden="true"
                />
                <motion.span
                  initial={{ opacity: 0, x: -12 }}
                  animate={inView ? { opacity: 1, x: 0 } : undefined}
                  transition={{ duration: 0.65, delay: 0.06, ease: BK_EASE }}
                  className="bk-eyebrow text-[10px] sm:text-[11px] text-[#7FA06D]"
                >
                  Sobre Nosotros
                </motion.span>
              </div>

              <h2 className="bk-heading-xl text-2xl sm:text-4xl md:text-[2.7rem] lg:text-[3.15rem] text-bk-white mb-5 sm:mb-7">
                {TITLE_LINES.map((line, i) => (
                  <span key={line} className="block overflow-hidden pb-1">
                    <motion.span
                      initial={{ y: '105%', opacity: 0 }}
                      animate={inView ? { y: '0%', opacity: 1 } : undefined}
                      transition={{
                        duration: 0.78,
                        delay: 0.08 + i * 0.08,
                        ease: BK_EASE,
                      }}
                      className="block will-change-transform"
                    >
                      {line}
                    </motion.span>
                  </span>
                ))}
              </h2>

              <motion.p
                initial={{ opacity: 0, y: 18, filter: 'blur(4px)' }}
                animate={
                  inView
                    ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                    : undefined
                }
                transition={{ duration: 0.75, delay: 0.22, ease: BK_EASE }}
                className="bk-body text-sm sm:text-base lg:text-[17px] text-white/75 max-w-2xl will-change-transform"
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

              <div className="mt-7 sm:mt-9 pt-5 sm:pt-6 relative">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={inView ? { scaleX: 1 } : undefined}
                  transition={{ duration: 0.75, delay: 0.28, ease: BK_EASE }}
                  className="absolute top-0 left-0 right-0 h-[1px] bg-white/14 origin-left"
                  aria-hidden="true"
                />
                <div className="flex flex-wrap items-center gap-x-6 sm:gap-x-7 gap-y-3">
                  {PILLARS.map((pillar, i) => (
                    <motion.div
                      key={pillar}
                      initial={{ opacity: 0, y: 12 }}
                      animate={inView ? { opacity: 1, y: 0 } : undefined}
                      transition={{
                        duration: 0.55,
                        delay: 0.3 + i * 0.07,
                        ease: BK_EASE,
                      }}
                      className="inline-flex items-center gap-2.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-white/85 will-change-transform"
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
        </div>
      </section>

      {/* ================================================================
          SACAR TURNO + SERVICIOS 3D CAROUSEL — Flows naturally right below
         ================================================================ */}
      <ServicesBookingLayer onBookService={onBookService} />
    </>
  )
}
