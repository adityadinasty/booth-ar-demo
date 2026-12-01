"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { ModelViewerElement } from "@google/model-viewer"
import {
  Hand,
  Mouse,
  Move3d,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
} from "lucide-react"

import { ArButton, BOOTH_VIEWER_ID } from "@/components/ar-button"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const DEFAULT_ORBIT = "-35deg 72deg auto"

export type BoothViewerProps = {
  /** Path file .glb, mis. "/models/booth.glb" */
  modelSrc: string
  /** Gambar fallback yang tampil sebelum model selesai dimuat */
  poster?: string
  /** File .usdz untuk iOS Quick Look (opsional; bila kosong dibuat otomatis dari GLB) */
  iosSrc?: string
  /** id elemen <model-viewer>, dipakai tombol AR eksternal */
  id?: string
  alt?: string
  autoRotate?: boolean
  /** Tampilkan tombol kontrol (putar otomatis, reset kamera, AR) di bawah viewer */
  showControls?: boolean
  className?: string
}

type Status = "idle" | "loading" | "ready" | "error"

const secondaryBtn =
  "h-10 rounded-full border-border bg-white px-4 text-sm hover:border-ink/30"

export function BoothViewer({
  modelSrc,
  poster,
  iosSrc,
  id = BOOTH_VIEWER_ID,
  alt = "Model 3D booth pameran",
  autoRotate = true,
  showControls = true,
  className,
}: BoothViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const viewerRef = useRef<ModelViewerElement>(null)
  const [status, setStatus] = useState<Status>("idle")
  const [progress, setProgress] = useState(0)
  const [rotating, setRotating] = useState(autoRotate)
  const [touched, setTouched] = useState(false)

  // Lazy loading: library (web component) baru diunduh saat viewer mendekati viewport.
  // `import()` dinamis di dalam effect menjaga kode ini hanya berjalan di browser (aman untuk SSR).
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        setStatus((s) => (s === "idle" ? "loading" : s))
        import("@google/model-viewer").catch(() => setStatus("error"))
      },
      { rootMargin: "300px" }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const el = viewerRef.current
    if (!el) return
    const onProgress = (e: Event) => {
      const p = (e as CustomEvent<{ totalProgress: number }>).detail.totalProgress
      setProgress(p)
      setStatus((s) => (s === "idle" ? "loading" : s))
    }
    const onLoad = () => setStatus("ready")
    const onError = () => setStatus("error")
    const onCameraChange = (e: Event) => {
      if ((e as CustomEvent<{ source: string }>).detail?.source === "user-interaction") {
        setTouched(true)
      }
    }
    el.addEventListener("progress", onProgress)
    el.addEventListener("load", onLoad)
    el.addEventListener("error", onError)
    el.addEventListener("camera-change", onCameraChange)
    return () => {
      el.removeEventListener("progress", onProgress)
      el.removeEventListener("load", onLoad)
      el.removeEventListener("error", onError)
      el.removeEventListener("camera-change", onCameraChange)
    }
  }, [])

  useEffect(() => {
    const el = viewerRef.current
    if (el) el.autoRotate = rotating
  }, [rotating, status])

  const resetCamera = useCallback(() => {
    const el = viewerRef.current
    if (!el) return
    el.cameraOrbit = DEFAULT_ORBIT
    el.cameraTarget = "auto auto auto"
    el.fieldOfView = "auto"
    el.jumpCameraToGoal()
  }, [])

  const ready = status === "ready"

  return (
    <div className={cn("w-full", className)}>
      <div
        ref={containerRef}
        className="relative h-[380px] w-full overflow-hidden rounded-3xl border border-border bg-[radial-gradient(ellipse_at_50%_85%,#e2e8f5_0%,#f5f6f8_55%,#fafafa_100%)] md:h-[560px]"
      >
        <model-viewer
          ref={viewerRef}
          id={id}
          src={modelSrc}
          // Poster menjadi fallback visual selama model diunduh.
          poster={poster}
          ios-src={iosSrc}
          alt={alt}
          loading="lazy"
          reveal="auto"
          camera-controls
          camera-orbit={DEFAULT_ORBIT}
          // Batas zoom relatif terhadap ukuran model (auto), bukan meter tetap,
          // sehingga model dengan skala berbeda tetap terlihat utuh.
          min-camera-orbit="auto auto 40%"
          max-camera-orbit="auto 88deg 300%"
          // pan-y: swipe vertikal tetap menggulir halaman di mobile.
          touch-action="pan-y"
          auto-rotate-delay="1500"
          environment-image="neutral"
          shadow-intensity="1.4"
          shadow-softness="0.9"
          interaction-prompt="none"
          // `ar` + `ar-modes` mengaktifkan AR. Urutan = prioritas:
          // scene-viewer (Android/ARCore, paling stabil di Chrome) → webxr → quick-look (iOS Safari).
          ar
          ar-modes="scene-viewer webxr quick-look"
          ar-scale="fixed"
          class="size-full cursor-grab bg-transparent active:cursor-grabbing"
          style={{ "--poster-color": "transparent" } as React.CSSProperties}
        />

        {!ready && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            {status === "error" ? (
              <p className="px-6 text-center text-sm text-muted-foreground">
                Model 3D gagal dimuat ({modelSrc})
              </p>
            ) : (
              <div className="w-48 text-center">
                <p className="text-sm text-muted-foreground">
                  Memuat model 3D… {Math.round(progress * 100)}%
                </p>
                <div
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progress * 100)}
                  className="mt-3 h-1 w-full overflow-hidden rounded-full bg-black/10"
                >
                  <div
                    className="h-full rounded-full bg-brand transition-[width] duration-200"
                    style={{ width: `${Math.max(progress * 100, 4)}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {ready && (
          <>
            <div className="pointer-events-none absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-border bg-white/90 px-3 py-1 text-[11px] font-medium text-muted-foreground backdrop-blur">
              <Move3d className="size-3.5 text-brand" /> Interaktif 3D
            </div>
            <div
              aria-hidden={touched}
              className={cn(
                "pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-4 transition-opacity duration-500",
                touched ? "opacity-0" : "opacity-100"
              )}
            >
              <ul className="flex items-center gap-4 rounded-full bg-ink/85 px-5 py-2.5 text-xs font-medium text-white shadow-lg backdrop-blur">
                <li className="flex items-center gap-1.5">
                  <Hand className="size-4 animate-pulse md:hidden" />
                  <Mouse className="hidden size-4 md:block" />
                  <span className="md:hidden">Geser untuk memutar</span>
                  <span className="hidden md:inline">Seret untuk memutar</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <ZoomIn className="size-4" />
                  <span className="md:hidden">Cubit untuk zoom</span>
                  <span className="hidden md:inline">Scroll untuk zoom</span>
                </li>
              </ul>
            </div>
          </>
        )}
      </div>

      {showControls && (
        <div
          className="mt-4 flex flex-wrap gap-2"
          role="group"
          aria-label="Kontrol viewer 3D"
        >
          <Button
            type="button"
            variant="outline"
            aria-pressed={rotating}
            disabled={!ready}
            onClick={() => setRotating((v) => !v)}
            className={cn(
              secondaryBtn,
              rotating && "border-brand bg-brand-soft text-brand hover:border-brand"
            )}
          >
            {rotating ? <Pause /> : <Play />} Putar Otomatis
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!ready}
            onClick={resetCamera}
            className={secondaryBtn}
          >
            <RotateCcw /> Reset Kamera
          </Button>
          <ArButton
            viewerId={id}
            className="h-10 rounded-full bg-ink px-4 text-sm text-white hover:bg-ink/85"
          >
            Lihat dalam AR
          </ArButton>
        </div>
      )}
    </div>
  )
}
