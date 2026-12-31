import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

interface BkLogoIntroProps {
  /** Fired right when the signature finishes writing in the video (~4.1s) */
  onSignatureComplete: () => void
  /** Incremented to replay the video intro on demand */
  replayKey: number
}

// In bk-signature-intro.mp4 (10s total), "Bk" finishes at ~2.5s and "estudio" settles at ~4.05s.
// Playing at 1.75x speed completes the full signature in ~2.35s cleanly with zero video re-encoding.
const VIDEO_PLAYBACK_RATE = 1.75
const TRANSITION_AT_SEC = 4.1
const FALLBACK_TIMEOUT_MS = 4500

export function BkLogoIntro({
  onSignatureComplete,
  replayKey,
}: BkLogoIntroProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const completedRef = useRef(false)
  const [videoHandedOff, setVideoHandedOff] = useState(false)

  useEffect(() => {
    completedRef.current = false
    setVideoHandedOff(false)

    const video = videoRef.current
    if (video) {
      video.currentTime = 0
      video.playbackRate = VIDEO_PLAYBACK_RATE
      const playPromise = video.play()
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // If browser autoplay policy blocks playback, gracefully show the HD logo & Hero
          if (!completedRef.current) {
            completedRef.current = true
            setVideoHandedOff(true)
            onSignatureComplete()
          }
        })
      }
    }

    // Safety fallback so the landing never stalls if video fails to load
    const fallbackTimer = window.setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true
        videoRef.current?.pause()
        setVideoHandedOff(true)
        onSignatureComplete()
      }
    }, FALLBACK_TIMEOUT_MS)

    return () => window.clearTimeout(fallbackTimer)
  }, [replayKey, onSignatureComplete])

  const triggerHandoff = () => {
    if (completedRef.current) return
    completedRef.current = true
    videoRef.current?.pause()
    setVideoHandedOff(true)
    onSignatureComplete()
  }

  const handleTimeUpdate = () => {
    const video = videoRef.current
    if (!video || completedRef.current) return
    if (video.currentTime >= TRANSITION_AT_SEC) {
      triggerHandoff()
    }
  }

  return (
    <div className="relative w-full aspect-[934/551] select-none">
      {/* Layer 1: Original MP4 signature animation, aligned 1:1 with the HD logo and edge-feathered into the green bg */}
      <motion.div
        initial={false}
        animate={{ opacity: videoHandedOff ? 0 : 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-0 overflow-visible"
        aria-hidden={videoHandedOff}
      >
        <video
          ref={videoRef}
          src="/bk-signature-intro.mp4"
          autoPlay
          muted
          playsInline
          preload="auto"
          onLoadedMetadata={() => {
            if (videoRef.current) videoRef.current.playbackRate = VIDEO_PLAYBACK_RATE
          }}
          onPlay={() => {
            if (videoRef.current) videoRef.current.playbackRate = VIDEO_PLAYBACK_RATE
          }}
          onTimeUpdate={handleTimeUpdate}
          onEnded={triggerHandoff}
          onError={triggerHandoff}
          className="absolute left-[48.5%] top-[50%] -translate-x-1/2 -translate-y-1/2 w-[208%] max-w-none aspect-video object-cover"
          style={{
            WebkitMaskImage:
              'radial-gradient(ellipse 64% 66% at 50% 50%, #000 54%, transparent 94%)',
            maskImage:
              'radial-gradient(ellipse 64% 66% at 50% 50%, #000 54%, transparent 94%)',
          }}
        />
      </motion.div>

      {/* Layer 2: Crystal-clear transparent HD original logo — seamless crossfade as video lands */}
      <motion.img
        src="/logo-bk-white.png"
        alt="BK Estudio"
        draggable={false}
        initial={false}
        animate={{ opacity: videoHandedOff ? 1 : 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full h-full object-contain drop-shadow-[0_14px_38px_rgba(12,16,20,0.3)]"
      />
    </div>
  )
}
