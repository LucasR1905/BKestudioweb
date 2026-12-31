import { useEffect, useRef, useState } from 'react'
import { motion, useTransform, type MotionValue } from 'framer-motion'

interface DarkGalleryCarouselProps {
  /** Smoothed 0..1 scroll progress across ['start start', 'end start'] of the sticky scene */
  progress: MotionValue<number>
}

interface PhotoTile {
  id: string
  src: string
  alt: string
  objectPosClass: string
  flexClass?: string
}

interface BentoColumn {
  id: string
  widthClass: string
  tiles: PhotoTile[]
}

// Base 5-column Bento pattern (8 unique photos, uniform height, zero gaps)
const BASE_BENTO_COLUMNS: BentoColumn[] = [
  {
    id: 'col-1',
    widthClass: 'w-[175px] sm:w-[270px] md:w-[300px]',
    tiles: [
      {
        id: '02',
        src: '/gallery/bk-gallery-02.jpg',
        alt: 'BK Estudio — Lavado',
        objectPosClass: 'object-[50%_45%]',
        flexClass: 'flex-1',
      },
      {
        id: '07',
        src: '/gallery/bk-gallery-07.jpg',
        alt: 'BK Estudio — Vaporizador',
        objectPosClass: 'object-[50%_38%]',
        flexClass: 'flex-1',
      },
    ],
  },
  {
    id: 'col-2',
    widthClass: 'w-[215px] sm:w-[335px] md:w-[385px]',
    tiles: [
      {
        id: '04',
        src: '/gallery/bk-gallery-04.jpg',
        alt: 'BK Estudio — Salón',
        objectPosClass: 'object-[50%_52%]',
        flexClass: 'h-full',
      },
    ],
  },
  {
    id: 'col-3',
    widthClass: 'w-[255px] sm:w-[440px] md:w-[520px]',
    tiles: [
      {
        id: '03',
        src: '/gallery/bk-gallery-03.jpg',
        alt: 'BK Estudio — Corte',
        objectPosClass: 'object-[50%_26%]',
        flexClass: 'flex-[1.15]',
      },
      {
        id: '05',
        src: '/gallery/bk-gallery-05.jpg',
        alt: 'BK Estudio — Platinado',
        objectPosClass: 'object-[50%_24%]',
        flexClass: 'flex-1',
      },
    ],
  },
  {
    id: 'col-4',
    widthClass: 'w-[210px] sm:w-[330px] md:w-[380px]',
    tiles: [
      {
        id: '01',
        src: '/gallery/bk-gallery-01.jpg',
        alt: 'BK Estudio — Colorimetría',
        objectPosClass: 'object-[50%_30%]',
        flexClass: 'h-full',
      },
    ],
  },
  {
    id: 'col-5',
    widthClass: 'w-[190px] sm:w-[300px] md:w-[340px]',
    tiles: [
      {
        id: '06',
        src: '/gallery/bk-gallery-06.jpg',
        alt: 'BK Estudio — Fade & Textura',
        objectPosClass: 'object-[50%_26%]',
        flexClass: 'flex-1',
      },
      {
        id: '08',
        src: '/gallery/bk-gallery-08.jpg',
        alt: 'BK Estudio — Indumentaria',
        objectPosClass: 'object-[50%_40%]',
        flexClass: 'flex-[1.1]',
      },
    ],
  },
]

// Repeat the Bento pattern 3x so scrolling moves faster and shows all photos continuously without running out
const BENTO_COLUMNS: BentoColumn[] = [0, 1, 2].flatMap((cycle) =>
  BASE_BENTO_COLUMNS.map((col) => ({
    ...col,
    id: `${col.id}-c${cycle}`,
    tiles: col.tiles.map((tile) => ({
      ...tile,
      id: `${tile.id}-c${cycle}`,
    })),
  })),
)

export function DarkGalleryCarousel({ progress }: DarkGalleryCarouselProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const [maxTravel, setMaxTravel] = useState(3200)

  useEffect(() => {
    const measure = () => {
      if (!viewportRef.current || !trackRef.current) return
      const vw = viewportRef.current.clientWidth
      const tw = trackRef.current.scrollWidth
      setMaxTravel(Math.max(0, tw - vw))
    }

    measure()
    const ro = new ResizeObserver(measure)
    if (viewportRef.current) ro.observe(viewportRef.current)
    if (trackRef.current) ro.observe(trackRef.current)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  // Emerge smoothly as Hero blurs out (0.04 -> 0.22)
  const sectionOpacity = useTransform(progress, [0.04, 0.22], [0, 1])
  const sectionScale = useTransform(progress, [0.04, 0.24], [0.96, 1])
  const sectionY = useTransform(progress, [0.04, 0.22], [28, 0])

  // Brisk continuous horizontal glide toward the right across the repeated Bento track
  const trackX = useTransform(progress, [0.06, 1], [0, -maxTravel * 0.72])

  // Tighter dramatic exposure bell-curve: stays dark longer on entry, opens briefly in the sweet spot, darkens earlier before exit
  const moodVeilOpacity = useTransform(
    progress,
    [0.04, 0.26, 0.38, 0.46, 0.58, 0.74],
    [0.82, 0.72, 0.14, 0.12, 0.64, 0.86],
  )
  const edgeShadowOpacity = useTransform(progress, [0.06, 0.28], [0, 1])

  return (
    <motion.div
      ref={viewportRef}
      style={{
        opacity: sectionOpacity,
        scale: sectionScale,
        y: sectionY,
      }}
      className="pointer-events-none absolute inset-0 z-20 flex items-center overflow-hidden pt-[68px] sm:pt-[84px]"
      aria-label="Galería BK Estudio"
    >
      {/* Uniform-height Bento photo collage — non-interactive, fast horizontal scroll, zero gaps */}
      <div className="relative w-full flex items-center">
        <motion.div
          ref={trackRef}
          style={{ x: trackX }}
          className="flex items-stretch gap-2 sm:gap-3 h-[min(62dvh,390px)] sm:h-[490px] md:h-[550px] pl-3 pr-3 will-change-transform"
        >
          {BENTO_COLUMNS.map((col) => (
            <div
              key={col.id}
              className={`shrink-0 h-full flex flex-col gap-2.5 sm:gap-3 ${col.widthClass}`}
            >
              {col.tiles.map((tile) => (
                <div
                  key={tile.id}
                  className={`relative w-full min-h-0 overflow-hidden bg-[#050607] shadow-[0_20px_55px_rgba(0,0,0,0.78)] ${tile.flexClass ?? 'flex-1'}`}
                >
                  <img
                    src={tile.src}
                    alt={tile.alt}
                    loading="eager"
                    draggable={false}
                    className={`w-full h-full object-cover ${tile.objectPosClass} brightness-[0.88] contrast-[1.06] saturate-[1.02]`}
                  />

                  {/* Dynamic dark cinematic veil (dark on entry -> crisp in center -> dark on exit) */}
                  <motion.div
                    aria-hidden="true"
                    style={{ opacity: moodVeilOpacity }}
                    className="pointer-events-none absolute inset-0 bg-[#050708]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/18"
                  />
                </div>
              ))}
            </div>
          ))}
        </motion.div>

        {/* Deep left & right lateral shadows framing the dark collage */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: edgeShadowOpacity }}
          className="pointer-events-none absolute inset-y-0 left-0 z-20 w-12 sm:w-44 md:w-64 bg-gradient-to-r from-[#060809] via-[#060809]/85 to-transparent"
        />
        <motion.div
          aria-hidden="true"
          style={{ opacity: edgeShadowOpacity }}
          className="pointer-events-none absolute inset-y-0 right-0 z-20 w-12 sm:w-44 md:w-64 bg-gradient-to-l from-[#060809] via-[#060809]/85 to-transparent"
        />
      </div>
    </motion.div>
  )
}
