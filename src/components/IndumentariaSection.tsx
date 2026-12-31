import { useCallback, useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  RotateCw,
  ShoppingBag,
  X,
} from 'lucide-react'
import {
  CLOTHING_CATALOG,
  CLOTHING_SIZES,
  type ClothingProduct,
  type ClothingSize,
} from '../data/clothingCatalog'
import { BK_EASE, BK_SCROLL_SPRING } from '../styles/designSystem'

interface CartEntry {
  productId: string
  name: string
  colorLabel: string
  size: ClothingSize
  qty: number
}

interface ImpulseEvent {
  sourceIndex: number
  velocity: number
  tick: number
}

interface RackGarmentItemProps {
  product: ClothingProduct
  variantIndex: number
  index: number
  total: number
  slotPitch: number
  isMobile: boolean
  hoveredIndex: number | null
  selectedIndex: number | null
  viewSide: 'front' | 'back'
  impulse: ImpulseEvent | null
  onHoverStart: (index: number, velocity: number) => void
  onHoverMove: (index: number, velocity: number) => void
  onHoverEnd: () => void
  onSelect: (index: number) => void
}

const GARMENT_SPRING = {
  type: 'spring' as const,
  stiffness: 92,
  damping: 22,
  mass: 1.15,
}

function RackGarmentItem({
  product,
  variantIndex,
  index,
  total,
  slotPitch,
  isMobile,
  hoveredIndex,
  selectedIndex,
  viewSide,
  impulse,
  onHoverStart,
  onHoverMove,
  onHoverEnd,
  onSelect,
}: RackGarmentItemProps) {
  const variant = product.variants[variantIndex] ?? product.variants[0]

  const isSelected = selectedIndex === index
  const hasSelection = selectedIndex !== null
  const isDimmed = hasSelection && !isSelected
  const isHovered = !hasSelection && hoveredIndex === index
  const showFace = isSelected || isHovered

  // True damped harmonic pendulum physics driven by requestAnimationFrame (pivoting strictly at the hook!)
  const angleMV = useMotionValue(0)
  const physRef = useRef({ theta: 0, omega: 0, raf: 0, last: 0 })

  const kickPendulum = useCallback(
    (deltaOmega: number) => {
      const p = physRef.current
      p.omega = Math.max(-95, Math.min(95, p.omega + deltaOmega))
      if (p.raf) return
      p.last = performance.now()
      const step = (now: number) => {
        const dt = Math.min(0.032, (now - p.last) / 1000 || 0.016)
        p.last = now
        // Sub-stepped Euler-Cromer for silk-smooth heavy-fabric pendulum motion
        const subSteps = 3
        const h = dt / subSteps
        const stiffness = 82
        const damping = 3.8
        for (let i = 0; i < subSteps; i++) {
          const alpha = -stiffness * p.theta - damping * p.omega
          p.omega += alpha * h
          p.theta += p.omega * h
        }
        angleMV.set(p.theta)
        if (Math.abs(p.theta) > 0.02 || Math.abs(p.omega) > 0.1) {
          p.raf = requestAnimationFrame(step)
        } else {
          p.theta = 0
          p.omega = 0
          angleMV.set(0)
          p.raf = 0
        }
      }
      p.raf = requestAnimationFrame(step)
    },
    [angleMV],
  )

  useEffect(() => {
    const p = physRef.current
    return () => {
      if (p.raf) cancelAnimationFrame(p.raf)
    }
  }, [])

  // Sympathetic chain-reaction swing when neighboring garments are brushed
  useEffect(() => {
    if (!impulse) return
    const delta = index - impulse.sourceIndex
    if (delta === 0) return
    const dist = Math.abs(delta)
    if (dist <= 2) {
      const sign = delta > 0 ? 1 : -1
      const falloff = dist === 1 ? 0.42 : 0.16
      const timer = window.setTimeout(() => {
        kickPendulum(sign * Math.max(24, Math.abs(impulse.velocity) * falloff))
      }, dist * 42)
      return () => window.clearTimeout(timer)
    }
  }, [impulse, index, kickPendulum])

  // Natural swing impulse whenever user flips Front <-> Back or changes colorway on the selected garment
  const prevFlipRef = useRef(viewSide)
  useEffect(() => {
    if (isSelected && prevFlipRef.current !== viewSide) {
      kickPendulum(viewSide === 'back' ? -72 : 72)
    }
    prevFlipRef.current = viewSide
  }, [isSelected, viewSide, kickPendulum])

  const prevVarRef = useRef(variantIndex)
  useEffect(() => {
    if (isSelected && prevVarRef.current !== variantIndex) {
      kickPendulum(48)
    }
    prevVarRef.current = variantIndex
  }, [isSelected, variantIndex, kickPendulum])

  // Compute pure GPU horizontal translation (zero layout thrash!):
  // - On hover: neighbors part cleanly around hovered garment
  // - On select: selected garment slides smoothly along the metallic rail to exact center; others part far out & blur!
  const centerIndex = (total - 1) / 2
  let shiftX = 0

  if (hasSelection && selectedIndex !== null) {
    if (isSelected) {
      // Slide right to the optical center of the rail
      shiftX = (centerIndex - index) * slotPitch
    } else {
      // Part wide to left & right sides so flanking info panels sit directly beside the selected garment
      const side = index < selectedIndex ? -1 : 1
      const rankFromSelected = Math.abs(index - selectedIndex)
      const basePush = 285
      shiftX = side * (basePush + (rankFromSelected - 1) * 14)
    }
  } else if (hoveredIndex !== null && hoveredIndex !== index) {
    const delta = index - hoveredIndex
    const dist = Math.abs(delta)
    const dir = delta > 0 ? 1 : -1
    shiftX = dist === 1 ? dir * 74 : dist === 2 ? dir * 46 : dir * 24
  }

  const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rawVel = e.movementX !== 0 ? e.movementX * 4.2 : 34
    const vel = Math.max(-68, Math.min(68, rawVel))
    kickPendulum(vel)
    if (!hasSelection) {
      onHoverStart(index, vel)
    }
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (Math.abs(e.movementX) > 3) {
      const vel = Math.max(-42, Math.min(42, e.movementX * 2.1))
      kickPendulum(vel)
      if (!hasSelection) {
        onHoverMove(index, vel)
      }
    }
  }

  const handleMouseLeave = () => {
    kickPendulum(-16)
    if (!hasSelection) {
      onHoverEnd()
    }
  }

  // Real 3D rotation angle:
  // - Resting on rack: side profile visible (front rotated away)
  // - Hovered: rotates cleanly to 0° (front view)
  // - Selected & Front: 0° | Selected & Back: 180° (flips smoothly on its real hook!)
  const faceRotateY = isSelected ? (viewSide === 'back' ? 180 : 0) : isHovered ? 0 : 76

  return (
    <motion.div
      animate={{
        x: shiftX,
        scale: isSelected
          ? isMobile
            ? 1.48
            : 1.15
          : isHovered
            ? 1.05
            : isDimmed
              ? 0.88
              : 1,
        opacity: isDimmed ? 0.34 : 1,
        filter: isDimmed ? 'blur(4.5px)' : 'blur(0px)',
        zIndex: isSelected ? 40 : isHovered ? 30 : 10 + index,
      }}
      transition={{
        x: GARMENT_SPRING,
        scale: GARMENT_SPRING,
        opacity: { duration: 0.42, ease: BK_EASE },
        filter: { duration: 0.45, ease: BK_EASE },
      }}
      style={{ width: slotPitch }}
      className="relative shrink-0 flex flex-col items-center select-none will-change-transform"
    >
      {/* Pendulum container pivoting at the exact top of the metal hook on the rail */}
      <motion.button
        type="button"
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={(e) => {
          e.stopPropagation()
          kickPendulum(38)
          onSelect(index)
        }}
        style={{
          rotate: angleMV,
          transformOrigin: '50% 10px',
          perspective: 1400,
        }}
        className="relative -mt-[11px] sm:-mt-[19px] md:-mt-[23px] w-[124px] sm:w-[245px] md:w-[305px] lg:w-[325px] h-[164px] sm:h-[320px] md:h-[400px] lg:h-[425px] flex items-start justify-center focus:outline-none cursor-pointer will-change-transform"
        aria-label={isSelected ? `${product.name} seleccionada` : `Ver ${product.name}`}
        aria-pressed={isSelected}
      >
        {/* 1. Side Profile (real transparent PNG with its own gray hanger & chrome hook!) */}
        <motion.img
          src={variant.side}
          alt={`${product.name} — perfil`}
          draggable={false}
          animate={{
            opacity: showFace ? 0 : 1,
            rotateY: showFace ? -78 : 0,
          }}
          transition={{
            rotateY: { duration: 0.48, ease: BK_EASE },
            opacity: { duration: 0.28, ease: 'easeOut' },
          }}
          style={{
            transformOrigin: '50% 0%',
            backfaceVisibility: 'hidden',
          }}
          className="pointer-events-none absolute inset-0 w-full h-full object-contain object-top drop-shadow-[0_18px_22px_rgba(12,16,20,0.2)]"
        />

        {/* 2. Interactive 3D Two-Sided Front / Back Garment (turns on its real hook!) */}
        <motion.div
          animate={{
            opacity: showFace ? 1 : 0,
            rotateY: faceRotateY,
          }}
          transition={{
            rotateY: {
              type: 'spring',
              stiffness: 85,
              damping: 18,
              mass: 1.08,
            },
            opacity: { duration: 0.36, ease: 'easeOut' },
          }}
          style={{
            transformOrigin: '50% 0%',
            transformStyle: 'preserve-3d',
          }}
          className="pointer-events-none absolute inset-0 w-full h-full"
        >
          {/* Front face (0deg) */}
          <img
            src={variant.front}
            alt={`${product.name} — ${variant.label} (frente)`}
            draggable={false}
            style={{ backfaceVisibility: 'hidden' }}
            className="absolute inset-0 w-full h-full object-contain object-top drop-shadow-[0_26px_34px_rgba(12,16,20,0.24)]"
          />

          {/* Back face (180deg) — smoothly revealed when user toggles "Dorso" right on the rack! */}
          <img
            src={variant.back}
            alt={`${product.name} — ${variant.label} (dorso)`}
            draggable={false}
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
            className="absolute inset-0 w-full h-full object-contain object-top drop-shadow-[0_26px_34px_rgba(12,16,20,0.24)]"
          />
        </motion.div>
      </motion.button>

      {/* Subtle hover pill ONLY when browsing (hidden once selected since flanking info shows the full name!) */}
      <motion.span
        animate={{
          opacity: isHovered ? 1 : 0,
          y: isHovered ? 6 : -4,
        }}
        transition={{ duration: 0.26, ease: BK_EASE }}
        className="pointer-events-none mt-1 px-3.5 py-1 rounded-full bg-[#2C3B24] text-white text-[10px] font-semibold uppercase tracking-[0.2em] whitespace-nowrap shadow-[0_8px_20px_rgba(44,59,36,0.24)]"
      >
        {product.name}
      </motion.span>
    </motion.div>
  )
}

export function IndumentariaSection() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const rackStageRef = useRef<HTMLDivElement | null>(null)

  const [slotPitch, setSlotPitch] = useState(142)
  const [isMobile, setIsMobile] = useState(false)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [impulse, setImpulse] = useState<ImpulseEvent | null>(null)

  const [colorByProduct, setColorByProduct] = useState<Record<string, number>>({})
  const [viewSide, setViewSide] = useState<'front' | 'back'>('front')
  const [selectedSize, setSelectedSize] = useState<ClothingSize>('M')
  const [cart, setCart] = useState<CartEntry[]>([])
  const [justAdded, setJustAdded] = useState(false)
  const [catalogOpen, setCatalogOpen] = useState(false)

  // Responsive slot pitch so all 6 garments stay airy and uncrowded on mobile, tablet, and desktop
  useEffect(() => {
    const updatePitch = () => {
      const w = window.innerWidth
      setIsMobile(w < 640)
      if (w >= 1280) setSlotPitch(148)
      else if (w >= 1024) setSlotPitch(126)
      else if (w >= 768) setSlotPitch(104)
      else if (w >= 640) setSlotPitch(86)
      else if (w >= 390) setSlotPitch(58)
      else setSlotPitch(50)
    }
    updatePitch()
    window.addEventListener('resize', updatePitch)
    return () => window.removeEventListener('resize', updatePitch)
  }, [])

  // Close catalog modal or garment selection on Escape
  useEffect(() => {
    if (selectedIndex === null && !catalogOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (catalogOpen) setCatalogOpen(false)
        else setSelectedIndex(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedIndex, catalogOpen])

  const selectedProduct =
    selectedIndex !== null ? CLOTHING_CATALOG[selectedIndex] : null
  const activeColorIdx = selectedProduct
    ? (colorByProduct[selectedProduct.id] ?? 0)
    : 0
  const activeVariant = selectedProduct
    ? (selectedProduct.variants[activeColorIdx] ?? selectedProduct.variants[0])
    : null

  // Dramatic Black (#060809) -> White (#F7F7F4) architectural portal expansion driven by scroll
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'start 16%'],
  })
  const smoothReveal = useSpring(scrollYProgress, BK_SCROLL_SPRING)

  const portalClip = useTransform(
    smoothReveal,
    [0.04, 0.86],
    [
      'inset(5% 6% 0% 6% round 46px 46px 0px 0px)',
      'inset(0% 0% 0% 0% round 0px 0px 0px 0px)',
    ],
  )
  const portalScale = useTransform(smoothReveal, [0.04, 0.86], [0.955, 1])
  const titleY = useTransform(smoothReveal, [0.2, 0.86], ['105%', '0%'])
  const titleOp = useTransform(smoothReveal, [0.2, 0.78], [0, 1])
  const watermarkY = useTransform(smoothReveal, [0, 1], [40, 0])

  const totalBagItems = cart.reduce((sum, item) => sum + item.qty, 0)

  const handleSelectGarment = useCallback((idx: number) => {
    setSelectedIndex((prev) => {
      if (prev === idx) return prev
      return idx
    })
    setHoveredIndex(null)
    setViewSide('front')
    setJustAdded(false)
  }, [])

  const handleStepGarment = useCallback((delta: number) => {
    setSelectedIndex((prev) => {
      const total = CLOTHING_CATALOG.length
      if (prev === null) {
        return delta > 0 ? 0 : total - 1
      }
      return (prev + delta + total) % total
    })
    setHoveredIndex(null)
    setViewSide('front')
    setJustAdded(false)
  }, [])

  const handleAddGarment = () => {
    if (!selectedProduct || !activeVariant) return
    setCart((prev) => {
      const idx = prev.findIndex(
        (c) =>
          c.productId === selectedProduct.id &&
          c.colorLabel === activeVariant.label &&
          c.size === selectedSize,
      )
      if (idx >= 0) {
        const copy = [...prev]
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + 1 }
        return copy
      }
      return [
        ...prev,
        {
          productId: selectedProduct.id,
          name: selectedProduct.name,
          colorLabel: activeVariant.label,
          size: selectedSize,
          qty: 1,
        },
      ]
    })
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 1800)
  }

  return (
    <section
      id="indumentaria"
      ref={sectionRef}
      className="relative w-full bg-bk-black pt-6 sm:pt-10 scroll-mt-[68px] sm:scroll-mt-[84px]"
      aria-label="Indumentaria BK Estudio"
    >
      {/* Dramatic expanding White Portal rising out of the Black section — clicking outside closes selected garment */}
      <motion.div
        style={{
          clipPath: portalClip,
          scale: portalScale,
        }}
        onClick={() => {
          if (selectedIndex !== null) setSelectedIndex(null)
        }}
        className="relative w-full min-h-[84vh] sm:min-h-[94vh] bg-[#F7F7F4] text-bk-ink pt-16 sm:pt-24 pb-20 sm:pb-32 overflow-hidden will-change-transform"
      >
        {/* Top subtle BK green accent bar marking the Black -> White threshold */}
        <div
          aria-hidden="true"
          className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-[3px] bg-[#2C3B24]/85 rounded-b-full"
        />

        {/* Header Row: Centered Bold BK Green "INDUMENTARIA" + Bag Indicator */}
        <div className="bk-container relative z-30 mb-12 sm:mb-16">
          <div className="flex flex-col items-center text-center">
            <div className="overflow-hidden pb-1">
              <motion.h2
                style={{ y: titleY, opacity: titleOp }}
                className="font-sans font-extrabold uppercase tracking-[0.16em] text-3xl sm:text-4xl md:text-[3rem] lg:text-[3.5rem] leading-[1.06] text-[#2C3B24] will-change-transform"
              >
                INDUMENTARIA
              </motion.h2>
            </div>

            <div
              className="mt-3 mb-3 w-14 h-[1.5px] bg-gradient-to-r from-transparent via-[#2C3B24]/60 to-transparent"
              aria-hidden="true"
            />

            <p className="bk-eyebrow text-[11px] sm:text-xs tracking-[0.28em] text-bk-ink/55">
              {selectedProduct
                ? 'Tocá otra prenda o volvé al perchero'
                : 'Pasá el cursor por el perchero · Tocá una prenda para elegir talle y color'}
            </p>
          </div>

          <AnimatePresence>
            {totalBagItems > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.92 }}
                className="flex justify-center sm:block sm:absolute sm:right-6 lg:right-12 sm:top-2 mt-4 sm:mt-0"
              >
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#2C3B24] text-white text-[11px] font-semibold uppercase tracking-[0.18em] shadow-[0_8px_24px_rgba(44,59,36,0.28)]">
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Bolsa ({totalBagItems})</span>
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ============================================================
            REALISTIC METALLIC BK ESTUDIO RACK + FLANKING GARMENT DETAILS
           ============================================================ */}
        <div
          ref={rackStageRef}
          className="relative w-full max-w-[1440px] mx-auto px-4 sm:px-10 pt-6 pb-8"
        >
          {/* Giant blurred transparent BK Estudio Logo watermark behind the rack */}
          <motion.div
            aria-hidden="true"
            style={{ y: watermarkY }}
            className="pointer-events-none absolute inset-x-0 top-[48%] -translate-y-1/2 flex items-center justify-center z-0 select-none overflow-hidden"
          >
            <img
              src="/logo-bk-green.png"
              alt=""
              draggable={false}
              className="w-[460px] sm:w-[700px] md:w-[920px] lg:w-[1060px] h-auto object-contain opacity-[0.11] blur-[2px]"
            />
          </motion.div>

          {/* Realistic Brushed Satin-Black Metallic Square Rack Frame (matching BK salon's real rack!) */}
          <div className="relative z-20 w-full select-none pointer-events-none">
            {/* Horizontal satin-black metallic square steel bar */}
            <div
              className="relative w-full h-[16px] rounded-[2px]"
              style={{
                background:
                  'linear-gradient(180deg, #4a504d 0%, #2a2e2c 16%, #181b19 46%, #0d0f0e 78%, #2e3330 94%, #111312 100%)',
                boxShadow:
                  '0 14px 28px -6px rgba(10, 14, 12, 0.36), 0 4px 10px -2px rgba(10, 14, 12, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.28)',
              }}
            >
              {/* Specular brushed-steel highlight streaking across the top bevel */}
              <div
                className="absolute inset-x-0 top-[1.5px] h-[2px] opacity-80"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.42) 22%, rgba(255,255,255,0.12) 48%, rgba(255,255,255,0.38) 76%, rgba(255,255,255,0.08) 100%)',
                }}
              />
              {/* Soft metallic underside reflection */}
              <div
                className="absolute inset-x-0 bottom-[1px] h-[1px]"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, rgba(255,255,255,0.16) 50%, transparent)',
                }}
              />
            </div>

            {/* Left & right vertical black-steel uprights (like BK salon's square rack frame) */}
            <div
              className="hidden sm:block absolute left-0 top-0 w-[16px] h-[440px]"
              style={{
                background:
                  'linear-gradient(90deg, #3b403d 0%, #1c1f1d 35%, #0d0f0e 72%, #292e2b 100%)',
                boxShadow: '6px 10px 22px rgba(10, 14, 12, 0.2)',
                WebkitMaskImage:
                  'linear-gradient(to bottom, #000 58%, transparent 100%)',
                maskImage:
                  'linear-gradient(to bottom, #000 58%, transparent 100%)',
              }}
            />
            <div
              className="hidden sm:block absolute right-0 top-0 w-[16px] h-[440px]"
              style={{
                background:
                  'linear-gradient(90deg, #292e2b 0%, #0d0f0e 28%, #1c1f1d 65%, #3b403d 100%)',
                boxShadow: '-6px 10px 22px rgba(10, 14, 12, 0.2)',
                WebkitMaskImage:
                  'linear-gradient(to bottom, #000 58%, transparent 100%)',
                maskImage:
                  'linear-gradient(to bottom, #000 58%, transparent 100%)',
              }}
            />

            {/* Subtle welded corner bolts */}
            <span className="hidden sm:block absolute left-[5px] top-[5px] w-[5px] h-[5px] rounded-full bg-white/20" />
            <span className="hidden sm:block absolute right-[5px] top-[5px] w-[5px] h-[5px] rounded-full bg-white/20" />
          </div>

          {/* Interactive Stage Holding the Hanging Garments + Left/Right Navigation Arrows + Flanking Details */}
          <div className="relative z-30 w-full min-h-[210px] sm:min-h-[385px] md:min-h-[490px] flex flex-col items-center">
            {/* Left & Right Side Navigation Buttons to step smoothly between garments */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                handleStepGarment(-1)
              }}
              aria-label="Prenda anterior"
              className="absolute left-0 sm:left-4 top-[62px] sm:top-[155px] md:top-[195px] z-[55] w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/90 border border-bk-ink/12 text-bk-ink/75 shadow-[0_10px_26px_rgba(12,16,20,0.1)] backdrop-blur-sm flex items-center justify-center transition-all duration-300 hover:bg-[#2C3B24] hover:text-white hover:border-[#2C3B24] hover:scale-105 active:scale-95 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                handleStepGarment(1)
              }}
              aria-label="Prenda siguiente"
              className="absolute right-0 sm:right-4 top-[62px] sm:top-[155px] md:top-[195px] z-[55] w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/90 border border-bk-ink/12 text-bk-ink/75 shadow-[0_10px_26px_rgba(12,16,20,0.1)] backdrop-blur-sm flex items-center justify-center transition-all duration-300 hover:bg-[#2C3B24] hover:text-white hover:border-[#2C3B24] hover:scale-105 active:scale-95 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Hanging Garments Row (hooks literally wrap over the metallic rail!) */}
            <div className="relative w-full flex items-start justify-center pt-0">
              {CLOTHING_CATALOG.map((product, index) => (
                <RackGarmentItem
                  key={product.id}
                  product={product}
                  variantIndex={colorByProduct[product.id] ?? 0}
                  index={index}
                  total={CLOTHING_CATALOG.length}
                  slotPitch={slotPitch}
                  isMobile={isMobile}
                  hoveredIndex={hoveredIndex}
                  selectedIndex={selectedIndex}
                  viewSide={viewSide}
                  impulse={impulse}
                  onHoverStart={(idx, vel) => {
                    setHoveredIndex(idx)
                    setImpulse({ sourceIndex: idx, velocity: vel, tick: Date.now() })
                  }}
                  onHoverMove={(idx, vel) => {
                    setImpulse({ sourceIndex: idx, velocity: vel, tick: Date.now() })
                  }}
                  onHoverEnd={() => setHoveredIndex(null)}
                  onSelect={handleSelectGarment}
                />
              ))}
            </div>

            {/* ============================================================
                FLANKING DETAILS DIRECTLY BESIDE THE SELECTED GARMENT ON THE RACK
                (NO SEPARATE CARD BELOW — emerges directly out from the garment's left & right!)
               ============================================================ */}
            <AnimatePresence>
              {selectedProduct && activeVariant && (
                <>
                  {/* LEFT FLANKING PANEL (Desktop): Back + Title + Description + Frente/Dorso Flip */}
                  <motion.div
                    key={`left-flank-${selectedProduct.id}`}
                    onClick={(e) => e.stopPropagation()}
                    initial={{ opacity: 0, x: 42 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 30 }}
                    transition={{ duration: 0.55, ease: BK_EASE }}
                    className="hidden lg:flex flex-col items-end text-right absolute left-10 xl:left-20 top-[56px] w-[235px] xl:w-[305px] z-50"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedIndex(null)}
                      className="group inline-flex items-center gap-2 mb-6 text-[11px] font-semibold uppercase tracking-[0.22em] text-bk-ink/55 hover:text-[#2C3B24] transition-colors cursor-pointer"
                    >
                      <span className="flex items-center justify-center w-7 h-7 rounded-full border border-bk-ink/15 bg-white/80 group-hover:border-[#2C3B24] group-hover:bg-[#2C3B24] group-hover:text-white transition-colors">
                        <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-translate-x-0.5" />
                      </span>
                      <span>Volver al perchero</span>
                    </button>

                    <span className="bk-eyebrow text-[#2C3B24] mb-2">
                      {selectedProduct.category}
                    </span>

                    <h3 className="bk-heading-xl text-3xl xl:text-[2.3rem] text-bk-ink mb-3">
                      {selectedProduct.name}
                    </h3>

                    <p className="bk-body text-sm text-bk-ink/72 mb-7">
                      {selectedProduct.description}
                    </p>

                    {/* Frente / Dorso Live 3D Flip Controls right on the hanging garment */}
                    <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/90 border border-bk-ink/12 shadow-[0_8px_24px_rgba(12,16,20,0.08)] backdrop-blur-sm">
                      <button
                        type="button"
                        onClick={() => setViewSide('front')}
                        className={`px-4 py-2 rounded-full text-[11px] font-semibold uppercase tracking-[0.18em] transition-all cursor-pointer ${
                          viewSide === 'front'
                            ? 'bg-[#0C1014] text-white shadow-sm'
                            : 'text-bk-ink/65 hover:text-bk-ink'
                        }`}
                      >
                        Frente
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewSide('back')}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-semibold uppercase tracking-[0.18em] transition-all cursor-pointer ${
                          viewSide === 'back'
                            ? 'bg-[#0C1014] text-white shadow-sm'
                            : 'text-bk-ink/65 hover:text-bk-ink'
                        }`}
                      >
                        <RotateCw className="w-3 h-3" />
                        <span>Dorso</span>
                      </button>
                    </div>
                  </motion.div>

                  {/* RIGHT FLANKING PANEL (Desktop): Colors + Sizes S–XXL + Agregar Prenda */}
                  <motion.div
                    key={`right-flank-${selectedProduct.id}`}
                    onClick={(e) => e.stopPropagation()}
                    initial={{ opacity: 0, x: -42 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30 }}
                    transition={{ duration: 0.55, ease: BK_EASE }}
                    className="hidden lg:flex flex-col items-start text-left absolute right-10 xl:right-20 top-[78px] w-[235px] xl:w-[305px] z-50"
                  >
                    {/* Color Selector (updates the hanging garment live!) */}
                    {selectedProduct.variants.length > 1 && (
                      <div className="mb-6 w-full">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bk-ink/55 mb-2.5">
                          Color:{' '}
                          <span className="text-bk-ink">{activeVariant.label}</span>
                        </p>
                        <div className="flex items-center gap-2.5">
                          {selectedProduct.variants.map((v, vIdx) => {
                            const isCurrent = vIdx === activeColorIdx
                            return (
                              <button
                                key={v.id}
                                type="button"
                                onClick={() => {
                                  setColorByProduct((prev) => ({
                                    ...prev,
                                    [selectedProduct.id]: vIdx,
                                  }))
                                  setJustAdded(false)
                                }}
                                title={v.label}
                                aria-label={`Color ${v.label}`}
                                className={`w-8 h-8 rounded-full p-0.5 bg-white transition-transform cursor-pointer ${
                                  isCurrent
                                    ? 'ring-2 ring-[#2C3B24] ring-offset-2 scale-105'
                                    : 'ring-1 ring-bk-ink/20 hover:scale-105'
                                }`}
                              >
                                <span
                                  className="block w-full h-full rounded-full border border-black/10"
                                  style={{ backgroundColor: v.hex }}
                                />
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    {/* Size Selector: S to XXL */}
                    <div className="mb-7 w-full">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bk-ink/55 mb-2.5">
                        Talle:{' '}
                        <span className="text-bk-ink">{selectedSize}</span>
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        {CLOTHING_SIZES.map((size) => {
                          const active = selectedSize === size
                          return (
                            <button
                              key={size}
                              type="button"
                              onClick={() => {
                                setSelectedSize(size)
                                setJustAdded(false)
                              }}
                              className={`min-w-[44px] h-10 px-3 rounded-full text-xs font-bold uppercase tracking-[0.12em] border transition-all cursor-pointer ${
                                active
                                  ? 'bg-[#0C1014] text-white border-[#0C1014] shadow-sm'
                                  : 'bg-white/80 text-bk-ink/80 border-bk-ink/18 hover:border-[#2C3B24] hover:text-[#2C3B24]'
                              }`}
                            >
                              {size}
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    {/* Primary Action: "Agregar prenda" */}
                    <motion.button
                      type="button"
                      onClick={handleAddGarment}
                      whileHover={{ y: -2, scale: 1.015 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.22, ease: BK_EASE }}
                      className={`inline-flex items-center justify-center gap-2.5 px-9 py-4 rounded-full text-xs font-bold uppercase tracking-[0.22em] transition-colors duration-300 cursor-pointer shadow-[0_14px_32px_rgba(44,59,36,0.24)] ${
                        justAdded
                          ? 'bg-[#0C1014] text-white'
                          : 'bg-[#2C3B24] text-white hover:bg-[#0C1014]'
                      }`}
                    >
                      {justAdded ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Prenda agregada</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-4 h-4" />
                          <span>Agregar prenda</span>
                        </>
                      )}
                    </motion.button>
                  </motion.div>

                  {/* COMPACT RESPONSIVE CONTROLS (Mobile/Tablet < lg only) */}
                  <motion.div
                    key={`mobile-flank-${selectedProduct.id}`}
                    onClick={(e) => e.stopPropagation()}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 14 }}
                    transition={{ duration: 0.45, ease: BK_EASE }}
                    className="lg:hidden relative z-50 mt-14 sm:mt-10 w-full max-w-md mx-auto flex flex-col items-center text-center px-4"
                  >
                    <div className="flex items-center justify-center gap-3 mb-4">
                      <button
                        type="button"
                        onClick={() => setSelectedIndex(null)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-bk-ink/15 bg-white text-[10px] font-semibold uppercase tracking-[0.18em] text-bk-ink/70 cursor-pointer"
                      >
                        <ArrowLeft className="w-3 h-3" />
                        <span>Volver</span>
                      </button>

                      <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-bk-ink/12">
                        <button
                          type="button"
                          onClick={() => setViewSide('front')}
                          className={`px-3.5 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-[0.16em] cursor-pointer ${
                            viewSide === 'front'
                              ? 'bg-[#0C1014] text-white'
                              : 'text-bk-ink/65'
                          }`}
                        >
                          Frente
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewSide('back')}
                          className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-[0.16em] cursor-pointer ${
                            viewSide === 'back'
                              ? 'bg-[#0C1014] text-white'
                              : 'text-bk-ink/65'
                          }`}
                        >
                          <RotateCw className="w-2.5 h-2.5" />
                          <span>Dorso</span>
                        </button>
                      </div>
                    </div>

                    <h3 className="bk-heading-xl text-2xl text-bk-ink mb-2">
                      {selectedProduct.name}
                    </h3>
                    <p className="bk-body text-xs sm:text-sm text-bk-ink/70 mb-5">
                      {selectedProduct.description}
                    </p>

                    {selectedProduct.variants.length > 1 && (
                      <div className="flex items-center justify-center gap-2.5 mb-5">
                        {selectedProduct.variants.map((v, vIdx) => (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() =>
                              setColorByProduct((prev) => ({
                                ...prev,
                                [selectedProduct.id]: vIdx,
                              }))
                            }
                            aria-label={`Color ${v.label}`}
                            className={`w-7 h-7 rounded-full p-0.5 bg-white cursor-pointer ${
                              vIdx === activeColorIdx
                                ? 'ring-2 ring-[#2C3B24] ring-offset-2'
                                : 'ring-1 ring-bk-ink/20'
                            }`}
                          >
                            <span
                              className="block w-full h-full rounded-full border border-black/10"
                              style={{ backgroundColor: v.hex }}
                            />
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
                      {CLOTHING_SIZES.map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`min-w-[42px] h-9 px-2.5 rounded-full text-xs font-bold uppercase border cursor-pointer ${
                            selectedSize === size
                              ? 'bg-[#0C1014] text-white border-[#0C1014]'
                              : 'bg-white text-bk-ink/80 border-bk-ink/18'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleAddGarment}
                      className="inline-flex items-center justify-center gap-2 px-9 py-3.5 rounded-full bg-[#2C3B24] text-white text-xs font-bold uppercase tracking-[0.22em] cursor-pointer"
                    >
                      {justAdded ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Prenda agregada</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-4 h-4" />
                          <span>Agregar prenda</span>
                        </>
                      )}
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* Primary Action Below Rack: "Ver todo el catálogo" (Unified BK button animation) */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-30 mt-8 sm:mt-10 flex justify-center"
          >
            <motion.button
              type="button"
              onClick={() => setCatalogOpen(true)}
              whileHover={{ y: -2, scale: 1.015 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.25, ease: BK_EASE }}
              className="bk-cta-alive group inline-flex items-center justify-center gap-2.5 px-10 sm:px-12 py-3.5 rounded-full bg-[#2C3B24] text-white border border-[#2C3B24] text-xs sm:text-[13px] font-semibold uppercase tracking-[0.22em] whitespace-nowrap transition-colors duration-300 hover:bg-[#0C1014] hover:border-[#0C1014] cursor-pointer"
            >
              <LayoutGrid className="w-4 h-4 shrink-0" />
              <span>Ver todo el catálogo</span>
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Full Clothing Catalog Modal */}
      <AnimatePresence>
        {catalogOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setCatalogOpen(false)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#060809]/80 backdrop-blur-md p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 14 }}
              transition={{ duration: 0.35, ease: BK_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl max-h-[90dvh] flex flex-col rounded-3xl bg-[#F7F7F4] text-bk-ink border border-bk-ink/10 shadow-[0_32px_90px_rgba(0,0,0,0.55)] overflow-hidden"
            >
              {/* Modal Header */}
              <div className="px-6 sm:px-8 py-5 border-b border-bk-ink/10 flex items-center justify-between gap-4 bg-white/80 backdrop-blur-sm">
                <div>
                  <p className="bk-eyebrow text-[#2C3B24] mb-1">
                    BK Estudio · Indumentaria
                  </p>
                  <h3 className="bk-heading-xl text-xl sm:text-2xl uppercase tracking-[0.06em] text-bk-ink">
                    Catálogo Completo
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setCatalogOpen(false)}
                  aria-label="Cerrar catálogo"
                  className="w-10 h-10 rounded-full border border-bk-ink/12 bg-white text-bk-ink/70 hover:bg-[#0C1014] hover:text-white hover:border-[#0C1014] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Grid of All Garments */}
              <div className="bk-scrollbar-light p-6 sm:p-8 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {CLOTHING_CATALOG.map((product, idx) => {
                  const varIdx = colorByProduct[product.id] ?? 0
                  const variant = product.variants[varIdx] ?? product.variants[0]
                  return (
                    <div
                      key={product.id}
                      className="group rounded-2xl bg-white border border-bk-ink/10 p-4 flex flex-col shadow-[0_12px_32px_rgba(12,16,20,0.06)] hover:border-[#2C3B24]/45 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setCatalogOpen(false)
                          handleSelectGarment(idx)
                        }}
                        className="relative w-full aspect-[4/4.5] rounded-xl bg-[#F2F3EE] overflow-hidden flex items-center justify-center mb-4 cursor-pointer"
                      >
                        <img
                          src={variant.front}
                          alt={`${product.name} — ${variant.label}`}
                          draggable={false}
                          className="w-[88%] h-[88%] object-contain transition-transform duration-500 group-hover:scale-105"
                        />
                      </button>

                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#2C3B24] mb-1">
                        {product.category}
                      </span>
                      <h4 className="font-sans font-extrabold text-lg text-bk-ink mb-1.5">
                        {product.name}
                      </h4>
                      <p className="font-sans text-xs leading-relaxed text-bk-ink/68 mb-4 flex-1">
                        {product.description}
                      </p>

                      {/* Color Swatches */}
                      {product.variants.length > 1 && (
                        <div className="flex items-center gap-2 mb-4">
                          {product.variants.map((v, vIdx) => (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() =>
                                setColorByProduct((prev) => ({
                                  ...prev,
                                  [product.id]: vIdx,
                                }))
                              }
                              title={v.label}
                              aria-label={`Color ${v.label}`}
                              className={`w-6 h-6 rounded-full p-0.5 bg-white cursor-pointer ${
                                vIdx === varIdx
                                  ? 'ring-2 ring-[#2C3B24] ring-offset-1'
                                  : 'ring-1 ring-bk-ink/20'
                              }`}
                            >
                              <span
                                className="block w-full h-full rounded-full border border-black/10"
                                style={{ backgroundColor: v.hex }}
                              />
                            </button>
                          ))}
                          <span className="text-[10px] uppercase tracking-[0.14em] text-bk-ink/55 ml-1">
                            {variant.label}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2 pt-3 border-t border-bk-ink/8">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-bk-ink/55">
                          Talles S – XXL
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setCatalogOpen(false)
                            handleSelectGarment(idx)
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0C1014] text-white text-[10px] font-semibold uppercase tracking-[0.18em] hover:bg-[#2C3B24] transition-colors cursor-pointer"
                        >
                          <span>Ver en perchero</span>
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Modal Footer CTA */}
              <div className="px-6 sm:px-8 py-4 border-t border-bk-ink/10 bg-white/90 flex flex-col sm:flex-row items-center justify-between gap-3">
                <span className="text-xs text-bk-ink/65">
                  ¿Consultas por stock, talles o envíos? Escribinos directo por WhatsApp.
                </span>
                <motion.a
                  href={`https://wa.me/5493516817420?text=${encodeURIComponent(
                    '¡Hola! Vi el catálogo de Indumentaria en la web de BK Estudio y quiero consultar por disponibilidad y talles.',
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ y: -2, scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.25, ease: BK_EASE }}
                  className="inline-flex items-center gap-2 px-7 py-2.5 rounded-full bg-[#2C3B24] text-white text-[11px] font-semibold uppercase tracking-[0.2em] hover:bg-[#0C1014] transition-colors cursor-pointer"
                >
                  <span>Consultar por WhatsApp</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </motion.a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
