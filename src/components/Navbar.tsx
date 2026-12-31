import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Calendar } from 'lucide-react'

export type NavSectionId = 'nosotros' | 'turnos' | 'indumentaria' | 'cursos'

interface NavbarProps {
  visible: boolean
  activeSection: NavSectionId | null
  onSelectSection: (section: NavSectionId) => void
  onLogoClick: () => void
}

const NAV_ITEMS: { id: NavSectionId; label: string; isPrimary?: boolean }[] = [
  { id: 'nosotros', label: 'Nosotros' },
  { id: 'turnos', label: 'Agendar turno', isPrimary: true },
  { id: 'indumentaria', label: 'Indumentaria' },
  { id: 'cursos', label: 'Cursos' },
]

export function Navbar({
  visible,
  activeSection,
  onSelectSection,
  onLogoClick,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleNavClick = (id: NavSectionId) => {
    setMobileOpen(false)
    onSelectSection(id)
  }

  return (
    <motion.header
      initial={{ y: -96, opacity: 0 }}
      animate={visible ? { y: 0, opacity: 1 } : { y: -96, opacity: 0 }}
      transition={{
        duration: 0.85,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="fixed top-0 left-0 right-0 z-50 bg-white/97 backdrop-blur-md border-b border-[#0C1014]/8 shadow-[0_4px_30px_rgba(12,16,20,0.08)]"
      aria-hidden={!visible}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 h-[68px] sm:h-[84px] flex items-center justify-between">
        {/* Brand Logo (Left) — Official HD Logo */}
        <motion.button
          type="button"
          onClick={onLogoClick}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center justify-start focus:outline-none cursor-pointer group"
          aria-label="BK Estudio — Inicio"
        >
          <img
            src="/logo-bk-green.png"
            alt="BK Estudio"
            draggable={false}
            className="w-[78px] sm:w-[98px] h-auto object-contain transition-opacity duration-300 group-hover:opacity-80"
          />
        </motion.button>

        {/* Desktop Navigation Links — Right-aligned with rounded buttons and strong presence */}
        <nav
          className="hidden md:flex items-center justify-end gap-3 lg:gap-6"
          aria-label="Navegación principal"
        >
          {NAV_ITEMS.map((item, idx) =>
            item.isPrimary ? (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, y: -8 }}
                animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
                transition={{
                  delay: visible ? 0.18 + idx * 0.06 : 0,
                  duration: 0.55,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onClick={() => handleNavClick(item.id)}
                className="group relative inline-flex items-center gap-2.5 px-7 py-3 rounded-full bg-[#0C1014] text-white text-[12px] lg:text-[13px] font-semibold uppercase tracking-[0.18em] transition-all duration-300 hover:bg-[#2C3B24] hover:shadow-[0_6px_20px_rgba(44,59,36,0.28)] cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-white/85 transition-transform duration-300 group-hover:scale-110" />
                <span>{item.label}</span>
              </motion.button>
            ) : (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, y: -8 }}
                animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
                transition={{
                  delay: visible ? 0.18 + idx * 0.06 : 0,
                  duration: 0.55,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onClick={() => handleNavClick(item.id)}
                data-active={activeSection === item.id}
                className="nav-link-line px-4 lg:px-5 py-2.5 text-[12px] lg:text-[13px] font-semibold uppercase tracking-[0.18em] text-[#0C1014]/85 hover:text-[#0C1014] hover:bg-[#2C3B24]/[0.05] rounded-full transition-colors duration-250 cursor-pointer"
              >
                {item.label}
              </motion.button>
            ),
          )}
        </nav>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full text-[#0C1014] hover:bg-[#0C1014]/5 transition-colors cursor-pointer"
          aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown Navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden overflow-hidden bg-white border-t border-[#0C1014]/8"
          >
            <nav className="flex flex-col px-5 py-4 gap-2">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={
                    item.isPrimary
                      ? 'mt-1.5 mb-1.5 w-full min-h-[46px] inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#0C1014] text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#2C3B24] transition-colors cursor-pointer'
                      : 'w-full min-h-[44px] text-left py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#0C1014]/85 hover:text-[#2C3B24] border-b border-[#0C1014]/6 last:border-b-0 transition-colors cursor-pointer'
                  }
                >
                  {item.isPrimary && <Calendar className="w-3.5 h-3.5" />}
                  {item.label}
                </button>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
