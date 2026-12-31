import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUp,
  ArrowUpRight,
  Clock,
  ExternalLink,
  MapPin,
  ShieldCheck,
  X,
} from 'lucide-react'
import { BK_EASE } from '../styles/designSystem'

const BK_INSTAGRAM_URL = 'https://www.instagram.com/bkestudio.oficial/'
const BK_WHATSAPP_NUMBER = '5493516817420'
const BK_WHATSAPP_URL = `https://wa.me/${BK_WHATSAPP_NUMBER}?text=${encodeURIComponent(
  '¡Hola BK Estudio! Quiero hacer una consulta.',
)}`
const DEFENSA_CONSUMIDOR_URL =
  'https://www.argentina.gob.ar/produccion/defensadelconsumidor/formulario'

type LegalDocId = 'terminos' | 'privacidad' | 'cambios' | 'arrepentimiento'

const PAGE_INDEX = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'nosotros', label: 'Sobre Nosotros' },
  { id: 'turnos', label: 'Servicios & Turnos' },
  { id: 'barberos', label: 'Barberos' },
  { id: 'indumentaria', label: 'Indumentaria' },
  { id: 'cursos', label: 'Cursos & Formación' },
] as const

const LEGAL_DOCS: Record<
  LegalDocId,
  {
    title: string
    eyebrow: string
    paragraphs: readonly string[]
    actionUrl?: string
    actionLabel?: string
  }
> = {
  terminos: {
    eyebrow: 'Marco Legal · BK Estudio',
    title: 'Términos y Condiciones',
    paragraphs: [
      'El acceso y navegación en el sitio web oficial de BK Estudio implica la aceptación plena de estos Términos y Condiciones.',
      'Servicios en salón y turnos: los turnos solicitados están sujetos a disponibilidad del profesional elegido (Pablo o Dylan) y confirmación del estudio. Solicitamos avisar cualquier cancelación o reprogramación con anticipación para respetar el tiempo de otros clientes.',
      'Formación profesional: los cursos de Barbería Inicial, Perfeccionamiento y el Seminario de Colorimetría se dictan en modalidad intensiva 1 a 1 presencial. La reserva de cupo, fechas y aranceles se coordina directamente por los canales oficiales de BK Estudio.',
      'Propiedad intelectual: todas las fotografías, videos, logotipos, diseños de indumentaria y textos publicados en este sitio pertenecen a BK Estudio. Queda prohibida su reproducción comercial sin autorización previa por escrito.',
    ],
  },
  privacidad: {
    eyebrow: 'Ley N.º 25.326 · República Argentina',
    title: 'Política de Privacidad',
    paragraphs: [
      'En BK Estudio respetamos y protegemos la privacidad de quienes nos visitan y se comunican con nosotros, en cumplimiento de la Ley N.º 25.326 de Protección de Datos Personales de la República Argentina.',
      'Los datos que nos brindes voluntariamente al consultar por turnos, cursos o indumentaria (como tu nombre, teléfono o preferencias de servicio) se utilizan exclusivamente para responder tu consulta, gestionar reservas y brindar atención personalizada.',
      'BK Estudio no vende, alquila ni cede datos personales a terceros con fines comerciales. Podés ejercer en cualquier momento tus derechos de acceso, rectificación, actualización o supresión de datos comunicándote directamente por nuestro WhatsApp oficial.',
      'La Agencia de Acceso a la Información Pública (AAIP), en su carácter de Órgano de Control de la Ley N.º 25.326, tiene la atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos.',
    ],
  },
  cambios: {
    eyebrow: 'Indumentaria & Atención',
    title: 'Cambios y Devoluciones',
    paragraphs: [
      'Las prendas de la línea de indumentaria de BK Estudio pueden cambiarse por talle o modelo sujeto a disponibilidad de stock dentro de los 15 días corridos desde la compra o recepción.',
      'Para realizar un cambio, la prenda debe encontrarse sin uso, sin lavar, en perfectas condiciones y conservando sus etiquetas originales.',
      'Para coordinar un cambio de talle o consultar disponibilidad de stock en salón, comunicate directamente con nosotros a través de nuestro WhatsApp oficial.',
    ],
    actionUrl: `https://wa.me/${BK_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      '¡Hola BK Estudio! Quiero consultar por un cambio o talle de indumentaria.',
    )}`,
    actionLabel: 'Gestionar por WhatsApp',
  },
  arrepentimiento: {
    eyebrow: 'Art. 34 Ley N.º 24.240 · Res. 424/2020',
    title: 'Botón de Arrepentimiento',
    paragraphs: [
      'Conforme al Artículo 34 de la Ley de Defensa del Consumidor N.º 24.240 y la Resolución 424/2020 de la Secretaría de Comercio Interior, tenés derecho a revocar compras de productos o contrataciones a distancia dentro de los 10 días corridos contados a partir de la entrega del bien o celebración del contrato, sin responsabilidad alguna.',
      'Para ejercer tu derecho de arrepentimiento de forma directa y gratuita, enviá tu solicitud mediante el siguiente enlace de contacto oficial indicando tu nombre, fecha y detalle de la operación.',
    ],
    actionUrl: `https://wa.me/${BK_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      'Hola BK Estudio, solicito ejercer mi derecho de arrepentimiento (Art. 34 Ley 24.240).',
    )}`,
    actionLabel: 'Solicitar arrepentimiento por WhatsApp',
  },
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  )
}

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

export function Footer() {
  const [activeLegal, setActiveLegal] = useState<LegalDocId | null>(null)
  const currentYear = new Date().getFullYear()

  useEffect(() => {
    if (!activeLegal) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveLegal(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeLegal])

  const scrollToSection = (id: string) => {
    if (id === 'inicio') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  const legalDoc = activeLegal ? LEGAL_DOCS[activeLegal] : null

  return (
    <footer
      className="relative w-full bg-[#060809] text-white border-t border-white/10 overflow-hidden"
      aria-label="Pie de página — BK Estudio"
    >
      {/* Subtle architectural BK green glow along bottom edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/2 -translate-x-1/2 w-[720px] h-[260px] rounded-full bg-[#2C3B24]/22 blur-[120px]"
      />

      <div className="bk-container relative z-10 pt-14 sm:pt-20 pb-8 sm:pb-12">
        {/* Main 4-Column Architectural Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-8 pb-12 sm:pb-14 border-b border-white/10">
          {/* Column 1: Brand Identity + Direct Social Links */}
          <div className="lg:col-span-4 flex flex-col items-start">
            <button
              type="button"
              onClick={() => scrollToSection('inicio')}
              aria-label="BK Estudio — Volver al inicio"
              className="mb-5 focus:outline-none cursor-pointer group"
            >
              <img
                src="/logo-bk-white.png"
                alt="BK Estudio"
                draggable={false}
                className="w-[104px] h-auto object-contain transition-opacity duration-300 group-hover:opacity-80"
              />
            </button>

            <p className="font-sans text-sm leading-relaxed text-white/62 max-w-xs mb-6">
              Especialistas en color, barbería de precisión, formación
              profesional 1 a 1 e indumentaria urbana.
            </p>

            {/* Social Media Buttons: Instagram & WhatsApp */}
            <div className="flex flex-wrap items-center gap-2.5">
              <motion.a
                href={BK_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -2, scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.25, ease: BK_EASE }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.04] border border-white/12 text-xs font-medium text-white/85 hover:bg-white hover:text-[#0C1014] hover:border-white transition-colors duration-300 cursor-pointer"
                aria-label="Instagram oficial de BK Estudio"
              >
                <InstagramIcon className="w-3.5 h-3.5 shrink-0" />
                <span>@bkestudio.oficial</span>
              </motion.a>

              <motion.a
                href={BK_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -2, scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.25, ease: BK_EASE }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#2C3B24]/80 border border-[#5C804A]/55 text-xs font-medium text-white hover:bg-white hover:text-[#0C1014] hover:border-white transition-colors duration-300 cursor-pointer"
                aria-label="WhatsApp oficial de BK Estudio"
              >
                <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                <span>351 681-7420</span>
              </motion.a>
            </div>
          </div>

          {/* Column 2: Índice de Página */}
          <nav
            className="lg:col-span-2 flex flex-col items-start"
            aria-label="Índice de página"
          >
            <h3 className="bk-eyebrow text-[#7FA06D] mb-5">Índice</h3>
            <ul className="space-y-3">
              {PAGE_INDEX.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className="font-sans text-sm text-white/68 hover:text-white transition-colors duration-250 cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 3: Horarios & Contacto */}
          <div className="lg:col-span-3 flex flex-col items-start">
            <h3 className="bk-eyebrow text-[#7FA06D] mb-5">Estudio</h3>

            <div className="space-y-4 text-sm text-white/70">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#7FA06D] shrink-0 mt-0.5" />
                <span>Cofico, Córdoba, Argentina</span>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#7FA06D] shrink-0 mt-0.5" />
                <div className="space-y-0.5 tabular-nums">
                  <p className="font-medium text-white/88">Martes a Domingo</p>
                  <p className="text-xs text-white/62">10:00 a.m. – 1:30 p.m.</p>
                  <p className="text-xs text-white/62">3:00 p.m. – 9:00 p.m.</p>
                  <p className="text-xs text-white/42 pt-0.5">Lunes · Cerrado</p>
                </div>
              </div>
            </div>
          </div>

          {/* Column 4: Legal & Defensa del Consumidor */}
          <div className="lg:col-span-3 flex flex-col items-start">
            <h3 className="bk-eyebrow text-[#7FA06D] mb-5">Información Legal</h3>

            <ul className="space-y-3 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => setActiveLegal('terminos')}
                  className="text-white/68 hover:text-white transition-colors duration-250 cursor-pointer text-left"
                >
                  Términos y Condiciones
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveLegal('privacidad')}
                  className="text-white/68 hover:text-white transition-colors duration-250 cursor-pointer text-left"
                >
                  Política de Privacidad
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveLegal('cambios')}
                  className="text-white/68 hover:text-white transition-colors duration-250 cursor-pointer text-left"
                >
                  Cambios y Devoluciones
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveLegal('arrepentimiento')}
                  className="text-white/68 hover:text-white transition-colors duration-250 cursor-pointer text-left underline decoration-white/25 underline-offset-4 hover:decoration-[#7FA06D]"
                >
                  Botón de Arrepentimiento
                </button>
              </li>
              <li className="pt-1">
                <a
                  href={DEFENSA_CONSUMIDOR_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-white/55 hover:text-[#95BA82] transition-colors duration-250"
                >
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-[#7FA06D]" />
                  <span>Defensa de las y los Consumidores</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright + Back to Top Bar */}
        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/45">
          <p className="text-center sm:text-left">
            © {currentYear} BK Estudio. Todos los derechos reservados.
          </p>

          <button
            type="button"
            onClick={() => scrollToSection('inicio')}
            className="group inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/55 hover:text-white transition-colors cursor-pointer"
          >
            <span>Volver arriba</span>
            <span className="w-7 h-7 rounded-full border border-white/15 flex items-center justify-center group-hover:border-[#7FA06D] group-hover:bg-[#2C3B24]/50 transition-colors">
              <ArrowUp className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
            </span>
          </button>
        </div>
      </div>

      {/* Interactive Legal Information Modal */}
      <AnimatePresence>
        {activeLegal && legalDoc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setActiveLegal(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#060809]/80 backdrop-blur-sm p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.3, ease: BK_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="bk-scrollbar relative w-full max-w-lg max-h-[88dvh] overflow-y-auto rounded-2xl bg-[#0C1014] text-white border border-white/12 p-5 sm:p-8 shadow-[0_28px_80px_rgba(0,0,0,0.85)]"
            >
              <button
                type="button"
                onClick={() => setActiveLegal(null)}
                aria-label="Cerrar"
                className="absolute top-5 right-5 w-9 h-9 rounded-full border border-white/12 text-white/60 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <p className="bk-eyebrow text-[#7FA06D] mb-2">
                {legalDoc.eyebrow}
              </p>
              <h3 className="bk-heading-xl text-2xl text-white mb-5 pr-8">
                {legalDoc.title}
              </h3>

              <div className="space-y-3.5 text-sm leading-relaxed text-white/74 mb-7">
                {legalDoc.paragraphs.map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {legalDoc.actionUrl && legalDoc.actionLabel && (
                  <motion.a
                    href={legalDoc.actionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ y: -2, scale: 1.015 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.25, ease: BK_EASE }}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#2C3B24] text-white border border-[#5C804A]/60 text-[11px] font-semibold uppercase tracking-[0.2em] hover:bg-white hover:text-[#0C1014] hover:border-white transition-colors duration-300 cursor-pointer"
                  >
                    <span>{legalDoc.actionLabel}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </motion.a>
                )}

                <button
                  type="button"
                  onClick={() => setActiveLegal(null)}
                  className="px-6 py-3 rounded-full border border-white/15 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/75 hover:text-white hover:border-white/40 transition-colors cursor-pointer"
                >
                  Cerrar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </footer>
  )
}
