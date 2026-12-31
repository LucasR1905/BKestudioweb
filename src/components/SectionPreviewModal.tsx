import { motion, AnimatePresence } from 'framer-motion'
import { X, Calendar, Scissors, ShoppingBag, GraduationCap } from 'lucide-react'
import type { NavSectionId } from './Navbar'

interface SectionPreviewModalProps {
  section: NavSectionId | null
  selectedService?: string | null
  selectedBarber?: string | null
  onClose: () => void
}

const SECTION_META: Record<
  NavSectionId,
  {
    title: string
    eyebrow: string
    description: string
    icon: typeof Calendar
  }
> = {
  turnos: {
    eyebrow: 'Reservas Online',
    title: 'Agendar turno',
    description:
      'Aquí integraremos el sistema interactivo de turnos de BK Estudio: selección de servicio, barbero/especialista en color, fecha y horario disponible.',
    icon: Calendar,
  },
  nosotros: {
    eyebrow: 'BK Estudio · Cofico, Córdoba',
    title: 'Nosotros',
    description:
      'En los próximos bloques presentaremos la historia del estudio, el equipo de especialistas en color y la experiencia en salón.',
    icon: Scissors,
  },
  indumentaria: {
    eyebrow: 'Tienda Oficial',
    title: 'Indumentaria',
    description:
      'Aquí conectaremos la tienda de indumentaria de BK Estudio con catálogo, talles y compra online.',
    icon: ShoppingBag,
  },
  cursos: {
    eyebrow: 'Academia BK',
    title: 'Formación profesional',
    description:
      'En este módulo mostraremos los cursos y capacitaciones profesionales en barbería y colorimetría con inscripción directa.',
    icon: GraduationCap,
  },
}

export function SectionPreviewModal({
  section,
  selectedService,
  selectedBarber,
  onClose,
}: SectionPreviewModalProps) {
  const meta = section ? SECTION_META[section] : null
  const Icon = meta?.icon

  return (
    <AnimatePresence>
      {section && meta && Icon && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C1014]/70 backdrop-blur-sm p-5"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl bg-white text-[#0C1014] p-7 sm:p-8 shadow-[0_24px_80px_rgba(12,16,20,0.45)] border border-[#0C1014]/10"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute top-5 right-5 w-8 h-8 rounded-full flex items-center justify-center text-[#0C1014]/50 hover:text-[#0C1014] hover:bg-[#0C1014]/6 transition-colors cursor-pointer"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-11 h-11 rounded-full bg-[#2C3B24] text-white flex items-center justify-center mb-5">
              <Icon className="w-5 h-5" />
            </div>

            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#2C3B24]/80 mb-1.5">
              {meta.eyebrow}
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-[#0C1014] mb-3">
              {section === 'turnos' && selectedBarber
                ? `Agendar con ${selectedBarber}`
                : section === 'turnos' && selectedService
                  ? `Agendar: ${selectedService}`
                  : meta.title}
            </h2>
            <p className="text-sm leading-relaxed text-[#0C1014]/70 mb-6">
              {section === 'turnos' && selectedBarber
                ? `Aquí conectaremos la agenda directa de ${selectedBarber} para elegir servicio, día y horario disponible.`
                : section === 'turnos' && selectedService
                  ? `Aquí conectaremos la reserva directa para "${selectedService}" con selección de barbero, fecha y horario disponible.`
                  : meta.description}
            </p>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 rounded-full bg-[#0C1014] text-white text-xs font-semibold uppercase tracking-[0.22em] hover:bg-[#2C3B24] transition-colors duration-300 cursor-pointer"
            >
              Volver al inicio
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
