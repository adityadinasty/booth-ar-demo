"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Camera, Hand, Loader2, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { VIEWER } from "@/lib/constants"

type Phase = "starting" | "ready" | "denied" | "unavailable"

/**
 * "Mode Kamera": fallback untuk perangkat tanpa ARCore/ARKit.
 * Feed kamera belakang dipakai sebagai latar, model 3D transparan ditumpuk di atasnya.
 * Tidak ada deteksi permukaan: pengguna memutar, menggeser, dan men-zoom model dengan jari.
 */
function CameraOverlay({ onClose }: { onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [phase, setPhase] = useState<Phase>("starting")
  const [modelReady, setModelReady] = useState(false)
  const viewerRef = useRef<HTMLElement>(null)

  useEffect(() => {
    import("@google/model-viewer")
  }, [])

  useEffect(() => {
    const el = viewerRef.current
    if (!el) return
    const onLoad = () => setModelReady(true)
    el.addEventListener("load", onLoad)
    return () => el.removeEventListener("load", onLoad)
  }, [])

  useEffect(() => {
    let stream: MediaStream | undefined
    let cancelled = false

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setPhase("unavailable")
        return
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        })
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        const video = videoRef.current
        if (video) {
          video.srcObject = stream
          await video.play().catch(() => {})
        }
        setPhase("ready")
      } catch {
        if (!cancelled) setPhase("denied")
      }
    }

    start()
    return () => {
      cancelled = true
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [onClose])

  const failed = phase === "denied" || phase === "unavailable"

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mode Kamera"
      className="fixed inset-0 z-50 bg-black"
    >
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className="absolute inset-0 size-full object-cover"
      />

      {!failed && (
        <model-viewer
          ref={viewerRef as React.Ref<never>}
          src={VIEWER.model}
          alt="Model 3D booth pameran"
          loading="eager"
          camera-controls
          camera-orbit="-35deg 72deg auto"
          min-camera-orbit="auto auto 40%"
          max-camera-orbit="auto 95deg 300%"
          touch-action="none"
          environment-image="neutral"
          shadow-intensity="1"
          class="absolute inset-0 size-full bg-transparent"
          style={{ "--poster-color": "transparent" } as React.CSSProperties}
        />
      )}

      {!failed && (phase === "starting" || !modelReady) && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-white">
          <div className="flex items-center gap-2 rounded-full bg-black/60 px-4 py-2 text-sm">
            <Loader2 className="size-4 animate-spin" />
            {phase === "starting" ? "Membuka kamera…" : "Memuat model 3D…"}
          </div>
        </div>
      )}

      {failed && (
        <div className="absolute inset-0 grid place-items-center px-8 text-center text-white">
          <p className="max-w-xs text-sm leading-relaxed">
            {phase === "denied"
              ? "Akses kamera ditolak. Izinkan kamera di pengaturan browser, lalu coba lagi."
              : "Kamera tidak tersedia di perangkat atau browser ini."}
          </p>
        </div>
      )}

      <Button
        type="button"
        size="icon"
        onClick={onClose}
        aria-label="Tutup Mode Kamera"
        className="absolute right-4 top-4 size-11 rounded-full bg-black/60 text-white hover:bg-black/80"
      >
        <X />
      </Button>

      {phase === "ready" && modelReady && (
        <div className="pointer-events-none absolute inset-x-0 bottom-8 flex justify-center px-4">
          <p className="flex items-center gap-2 rounded-full bg-black/60 px-4 py-2 text-xs font-medium text-white backdrop-blur">
            <Hand className="size-4" />
            Geser untuk memutar · Cubit untuk zoom
          </p>
        </div>
      )}
    </div>
  )
}

/** Tombol pembuka Mode Kamera, dipakai saat AR native tidak tersedia. */
export function CameraModeButton({ className }: { className?: string }) {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])

  return (
    <>
      <Button
        type="button"
        onClick={() => setOpen(true)}
        className={
          className ??
          "h-10 rounded-full bg-ink px-4 text-sm text-white hover:bg-ink/85"
        }
      >
        <Camera /> Coba Mode Kamera
      </Button>
      {open && <CameraOverlay onClose={close} />}
    </>
  )
}
