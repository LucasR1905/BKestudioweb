import { useRef } from 'react'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ProfileCard } from './ProfileCard'
import { BOOKING_BARBERS } from '../data/bookingData'
import { BK_SCROLL_SPRING } from '../styles/designSystem'

interface BarbersSectionProps {
  onBookWithBarber: (barberName: string) => void
}

const BARBERS = BOOKING_BARBERS

export function BarbersSection({ onBookWithBarber }: BarbersSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'center center'],
  })

  const smooth = useSpring(scrollYProgress, BK_SCROLL_SPRING)

  const headerOpacity = useTransform(smooth, [0.08, 0.55], [0, 1])
  const headerY = useTransform(smooth, [0.08, 0.55], [26, 0])

  const leftCardOpacity = useTransform(smooth, [0.18, 0.72], [0, 1])
  const leftCardX = useTransform(smooth, [0.18, 0.72], [-42, 0])
  const leftCardY = useTransform(smooth, [0.18, 0.72], [32, 0])

  const rightCardOpacity = useTransform(smooth, [0.24, 0.78], [0, 1])
  const rightCardX = useTransform(smooth, [0.24, 0.78], [42, 0])
  const rightCardY = useTransform(smooth, [0.24, 0.78], [32, 0])

  return (
    <section
      id="barberos"
      ref={sectionRef}
      className="relative w-full bg-bk-black text-bk-white pt-6 sm:pt-10 pb-20 sm:pb-32 overflow-hidden scroll-mt-[68px] sm:scroll-mt-[84px]"
      aria-label="Elegí tu barbero"
    >
      <div className="bk-container flex flex-col items-center">
        {/* Section Header */}
        <motion.div
          style={{ opacity: headerOpacity, y: headerY }}
          className="flex flex-col items-center text-center mb-12 sm:mb-14 will-change-transform"
        >
          <span className="bk-eyebrow text-[#7FA06D] mb-3">
            Elegí tu profesional
          </span>
          <h2 className="bk-heading-xl text-3xl sm:text-4xl md:text-[2.75rem] text-white">
            Elegí tu barbero
          </h2>
          <div
            className="mt-4 w-12 h-[1.5px] bg-gradient-to-r from-transparent via-[#5C804A] to-transparent"
            aria-hidden="true"
          />
        </motion.div>

        {/* Two Holographic 3D Barber Cards */}
        <div className="w-full flex flex-col md:flex-row items-center justify-center gap-8 sm:gap-10 lg:gap-16">
          <motion.div
            style={{
              opacity: leftCardOpacity,
              x: leftCardX,
              y: leftCardY,
            }}
            className="w-full max-w-[350px] flex justify-center will-change-transform"
          >
            <ProfileCard
              name={BARBERS[0].name}
              title={BARBERS[0].title}
              avatarUrl={BARBERS[0].avatarUrl}
              iconUrl="/bk-holo-pattern.png"
              contactText={BARBERS[0].contactText}
              holo={0.55}
              glare={0.4}
              tiltStrength={11}
              parallax={8}
              radius={16}
              enableTilt
              intro
              theme="dark"
              onContactClick={() => onBookWithBarber(BARBERS[0].name)}
            />
          </motion.div>

          <motion.div
            style={{
              opacity: rightCardOpacity,
              x: rightCardX,
              y: rightCardY,
            }}
            className="w-full max-w-[350px] flex justify-center will-change-transform"
          >
            <ProfileCard
              name={BARBERS[1].name}
              title={BARBERS[1].title}
              avatarUrl={BARBERS[1].avatarUrl}
              iconUrl="/bk-holo-pattern.png"
              contactText={BARBERS[1].contactText}
              holo={0.55}
              glare={0.4}
              tiltStrength={11}
              parallax={8}
              radius={16}
              enableTilt
              intro
              theme="dark"
              onContactClick={() => onBookWithBarber(BARBERS[1].name)}
            />
          </motion.div>
        </div>
      </div>
    </section>
  )
}
