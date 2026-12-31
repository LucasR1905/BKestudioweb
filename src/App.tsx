import { useCallback, useEffect, useState } from 'react'
import { Navbar, type NavSectionId } from './components/Navbar'
import { HeroBlock } from './components/HeroBlock'
import { AboutSection } from './components/AboutSection'
import { BarbersSection } from './components/BarbersSection'
import { IndumentariaSection } from './components/IndumentariaSection'
import { CursosSection } from './components/CursosSection'
import { Footer } from './components/Footer'
import { BookingModal } from './components/BookingModal'
import { SectionPreviewModal } from './components/SectionPreviewModal'

export function App() {
  const [introDone, setIntroDone] = useState(false)
  const [replayKey, setReplayKey] = useState(0)
  const [activeModal, setActiveModal] = useState<NavSectionId | null>(null)
  const [bookingOpen, setBookingOpen] = useState(false)
  const [bookingService, setBookingService] = useState<string | null>(null)
  const [bookingBarber, setBookingBarber] = useState<string | null>(null)

  // Keep page scroll locked strictly while the initial signature video plays
  useEffect(() => {
    document.body.style.overflow = introDone ? '' : 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [introDone])

  const handleSignatureComplete = useCallback(() => {
    setIntroDone(true)
  }, [])

  const handleReplayIntro = useCallback(() => {
    setActiveModal(null)
    setBookingOpen(false)
    setBookingService(null)
    setBookingBarber(null)
    window.scrollTo({ top: 0, behavior: 'instant' })
    setIntroDone(false)
    setReplayKey((k) => k + 1)
  }, [])

  const handleLogoClick = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const scrollToAnchor = useCallback((id: string) => {
    const target = document.getElementById(id)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' })
      return true
    }
    return false
  }, [])

  const handleSelectSection = useCallback(
    (section: NavSectionId) => {
      if (section === 'nosotros' && scrollToAnchor('nosotros')) return
      if (section === 'turnos' && scrollToAnchor('turnos')) return
      if (section === 'indumentaria' && scrollToAnchor('indumentaria')) return
      if (section === 'cursos' && scrollToAnchor('cursos')) return
      setActiveModal(section)
    },
    [scrollToAnchor],
  )

  const handleBookService = useCallback((serviceName?: string) => {
    setBookingBarber(null)
    setBookingService(serviceName ?? null)
    setBookingOpen(true)
  }, [])

  const handleBookWithBarber = useCallback((barberName: string) => {
    setBookingService(null)
    setBookingBarber(barberName)
    setBookingOpen(true)
  }, [])

  const handleCloseBooking = useCallback(() => {
    setBookingOpen(false)
    setBookingService(null)
    setBookingBarber(null)
  }, [])

  const handleCloseModal = useCallback(() => {
    setActiveModal(null)
  }, [])

  return (
    <div className="min-h-screen bg-bk-black text-bk-white selection:bg-bk-green selection:text-bk-white">
      {/* Fixed White Navigation Bar — smoothly reveals once signature completes */}
      <Navbar
        visible={introDone}
        activeSection={activeModal}
        onSelectSection={handleSelectSection}
        onLogoClick={handleLogoClick}
      />

      {/* Main Landing Flow */}
      <main>
        {/* Stage 1 + Stage 2: Signature Hero -> Dark Bento Photo Collage */}
        <HeroBlock
          introDone={introDone}
          replayKey={replayKey}
          onSignatureComplete={handleSignatureComplete}
          onReplayIntro={handleReplayIntro}
          onBookAppointment={() => scrollToAnchor('turnos')}
        />

        {/* Stage 3 + Stage 4: Sobre Nosotros -> In-place transition to Sacar Turno + 3D Services Carousel */}
        <AboutSection onBookService={handleBookService} />

        {/* Stage 5: Choose Your Barber (Pablo & Dylan holographic 3D cards) */}
        <BarbersSection onBookWithBarber={handleBookWithBarber} />

        {/* Stage 6: Indumentaria (Black -> White portal + PAWL-inspired physics rack + garment inspector) */}
        <IndumentariaSection />

        {/* Stage 7: Cursos (White -> Black portal + Formación por Dylan Puchetta) */}
        <CursosSection />
      </main>

      {/* Site Footer: Índice, Horarios, Redes Sociales y Marco Legal */}
      <Footer />

      {/* Interactive Booking System (Service, Barber, Date, 45-min Slots per Barber) */}
      <BookingModal
        open={bookingOpen}
        initialService={bookingService}
        initialBarber={bookingBarber}
        onClose={handleCloseBooking}
      />

      {/* Fallback Preview Modal (if ever triggered for a non-anchored section) */}
      <SectionPreviewModal
        section={activeModal}
        selectedService={bookingService}
        selectedBarber={bookingBarber}
        onClose={handleCloseModal}
      />
    </div>
  )
}

export default App
