"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { ModelViewerElement } from "@google/model-viewer"
import { Info, Loader2, ScanLine } from "lucide-react"

import { Button } from "@/components/ui/button"
import { CameraModeButton } from "@/components/camera-mode"
import { useArSupport } from "@/lib/use-ar-support"

/** id default elemen <model-viewer> yang dirender oleh <BoothViewer />. */
export const BOOTH_VIEWER_ID = "booth-viewer"

const UNSUPPORTED_MESSAGE = "Perangkat ini belum mendukung Augmented Reality"
const LOAD_TIMEOUT_MS = 15_000

type LaunchResult = "launched" | "unsupported" | "missing"

function getViewer(id: string) {
  return document.getElementById(id) as ModelViewerElement | null
}

/** Muat library + paksa model dimuat (dipanggil saat hover/touch agar klik terasa instan). */
export async function preloadViewer(id = BOOTH_VIEWER_ID) {
  await import("@google/model-viewer")
  const el = getViewer(id)
  if (el && el.loading !== "eager") el.loading = "eager"
}

/**
 * Memicu AR pada <model-viewer> melalui activateAR().
 *
 * activateAR() membuka pengalaman AR native sesuai platform (urutan mengikuti `ar-modes`):
 * - Android: WebXR bila tersedia, jika tidak Scene Viewer (ARCore) lewat intent Google.
 * - iPhone/iPad (Safari): AR Quick Look. Model-viewer otomatis mengonversi GLB ke USDZ,
 *   atau memakai `ios-src` bila disediakan.
 * - Desktop / perangkat tanpa ARCore/ARKit: `canActivateAR` bernilai false → fallback.
 *
 * Catatan: harus dipanggil dari gesture pengguna (klik/tap) agar browser mengizinkan AR.
 */
export async function launchAR(id = BOOTH_VIEWER_ID): Promise<LaunchResult> {
  const el = getViewer(id)
  if (!el) return "missing"

  await preloadViewer(id)
  await customElements.whenDefined("model-viewer")

  if (!el.loaded) {
    await new Promise<void>((resolve) => {
      const done = () => {
        clearTimeout(timer)
        el.removeEventListener("load", done)
        resolve()
      }
      const timer = setTimeout(done, LOAD_TIMEOUT_MS)
      el.addEventListener("load", done)
    })
  }

  // Fallback: ARCore/ARKit/WebXR tidak tersedia pada perangkat ini.
  if (!el.canActivateAR) return "unsupported"

  await el.activateAR()
  return "launched"
}

type ArButtonProps = Omit<React.ComponentProps<typeof Button>, "onClick"> & {
  viewerId?: string
}

/** Tombol eksternal pemicu AR; dapat diletakkan di mana saja pada halaman. */
export function ArButton({
  viewerId = BOOTH_VIEWER_ID,
  children = "Lihat dalam AR",
  disabled,
  ...props
}: ArButtonProps) {
  const support = useArSupport()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const notify = useCallback((text: string) => {
    setMessage(text)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setMessage(null), 4500)
  }, [])

  const handleClick = async () => {
    setBusy(true)
    try {
      const result = await launchAR(viewerId)
      if (result === "unsupported") notify(UNSUPPORTED_MESSAGE)
      if (result === "missing") notify("Viewer 3D belum tersedia di halaman ini")
    } catch {
      notify(UNSUPPORTED_MESSAGE)
    } finally {
      setBusy(false)
    }
  }

  const preload = () => void preloadViewer(viewerId).catch(() => {})

  if (support === "checking") return null

  // AR tidak tersedia: sembunyikan tombol, tampilkan badge.
  if (support === "unsupported") {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-muted px-4 text-sm font-medium text-muted-foreground">
          <Info className="size-4" />
          Perangkat ini belum mendukung AR
        </span>
        <CameraModeButton />
      </div>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        type="button"
        disabled={disabled || busy}
        onClick={handleClick}
        onPointerEnter={preload}
        onTouchStart={preload}
        onFocus={preload}
        {...props}
      >
        {busy ? <Loader2 className="animate-spin" /> : <ScanLine />}
        {children}
      </Button>

      {/* Deteksi AR di Android tidak 100% akurat (Chrome bisa melapor "didukung"
          walau ARCore gagal), jadi Mode Kamera selalu tersedia sebagai cadangan. */}
      <CameraModeButton className="h-10 rounded-full border border-border bg-white px-4 text-sm text-ink hover:bg-muted" />

      {message && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-x-4 bottom-6 z-50 mx-auto flex max-w-sm items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-sm text-white shadow-2xl"
        >
          <Info className="size-5 shrink-0 text-blue-400" />
          {message}
        </div>
      )}
    </div>
  )
}
