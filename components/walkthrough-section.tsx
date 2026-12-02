"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import { Footprints, Hand, Loader2, Mouse, MoveUp, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { VIEWER } from "@/lib/constants"
import { createWalkthrough, type WalkthroughEngine } from "@/lib/walkthrough-engine"

const STICK_RADIUS = 48

function Joystick({ onMove }: { onMove: (x: number, y: number) => void }) {
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const origin = useRef<{ x: number; y: number } | null>(null)

  const update = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!origin.current) return
    let dx = e.clientX - origin.current.x
    let dy = e.clientY - origin.current.y
    const len = Math.hypot(dx, dy)
    if (len > STICK_RADIUS) {
      dx = (dx / len) * STICK_RADIUS
      dy = (dy / len) * STICK_RADIUS
    }
    setOffset({ x: dx, y: dy })
    onMove(dx / STICK_RADIUS, -dy / STICK_RADIUS)
  }

  const end = () => {
    origin.current = null
    setOffset({ x: 0, y: 0 })
    onMove(0, 0)
  }

  return (
    <div
      className="absolute bottom-8 left-6 size-32 touch-none select-none rounded-full border border-white/40 bg-black/25 backdrop-blur-sm"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        const rect = e.currentTarget.getBoundingClientRect()
        origin.current = {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        }
        update(e)
      }}
      onPointerMove={update}
      onPointerUp={end}
      onPointerCancel={end}
      aria-label="Joystick untuk berjalan"
    >
      <div
        className="absolute left-1/2 top-1/2 size-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/80 shadow-lg"
        style={{ transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))` }}
      />
    </div>
  )
}

function WalkthroughOverlay({ onClose }: { onClose: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<WalkthroughEngine | null>(null)
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [locked, setLocked] = useState(false)
  const [moved, setMoved] = useState(false)
  const [touch, setTouch] = useState(false)

  useEffect(() => {
    setTouch(window.matchMedia("(pointer: coarse)").matches)
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = ""
    }
  }, [])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    let cancelled = false

    createWalkthrough(container, {
      modelSrc: VIEWER.model,
      onProgress: setProgress,
      onReady: () => setReady(true),
      onError: () => setFailed(true),
      onLockChange: setLocked,
      onFirstMove: () => setMoved(true),
    })
      .then((engine) => {
        if (cancelled) engine.dispose()
        else engineRef.current = engine
      })
      .catch(() => setFailed(true))

    return () => {
      cancelled = true
      engineRef.current?.dispose()
      engineRef.current = null
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  const handleMove = useCallback((x: number, y: number) => {
    engineRef.current?.setMove(x, y)
  }, [])

  const showHint = ready && !moved

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Walkthrough booth"
      className="fixed inset-0 z-50 bg-[#dde5f0]"
    >
      <div ref={containerRef} className="absolute inset-0" />

      {!ready && !failed && (
        <div className="absolute inset-0 grid place-items-center">
          <div className="w-52 text-center">
            <p className="flex items-center justify-center gap-2 text-sm text-ink/70">
              <Loader2 className="size-4 animate-spin" />
              Menyiapkan booth… {Math.round(progress * 100)}%
            </p>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-black/10">
              <div
                className="h-full rounded-full bg-brand transition-[width] duration-200"
                style={{ width: `${Math.max(progress * 100, 4)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {failed && (
        <div className="absolute inset-0 grid place-items-center px-8 text-center text-sm text-ink/70">
          Walkthrough gagal dimuat. Coba muat ulang halaman atau gunakan perangkat lain.
        </div>
      )}

      {showHint && (
        <div className="pointer-events-none absolute inset-x-0 top-20 flex justify-center px-4">
          <div className="max-w-sm rounded-2xl bg-ink/85 px-5 py-4 text-center text-sm text-white shadow-xl backdrop-blur">
            {touch ? (
              <>
                <p className="flex items-center justify-center gap-2 font-medium">
                  <Hand className="size-4" /> Geser joystick untuk berjalan
                </p>
                <p className="mt-1 text-white/70">Geser layar untuk menoleh</p>
              </>
            ) : (
              <>
                <p className="flex items-center justify-center gap-2 font-medium">
                  <Mouse className="size-4" />
                  {locked ? "Gerakkan mouse untuk melihat" : "Klik layar untuk mulai"}
                </p>
                <p className="mt-1 text-white/70">
                  W A S D / panah untuk berjalan · Shift untuk berlari · Esc untuk melepas mouse
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {ready && touch && <Joystick onMove={handleMove} />}

      <Button
        type="button"
        size="icon"
        onClick={onClose}
        aria-label="Keluar dari walkthrough"
        className="absolute right-4 top-4 size-11 rounded-full bg-ink/80 text-white hover:bg-ink"
      >
        <X />
      </Button>
    </div>
  )
}

export function WalkthroughSection() {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])

  return (
    <section
      id="walkthrough"
      className="mx-auto max-w-6xl scroll-mt-14 px-5 py-20 md:py-28"
    >
      <div className="max-w-2xl">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand">
          Walkthrough
        </p>
        <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight md:text-4xl">
          Masuk dan Jelajahi Booth
        </h2>
        <p className="mt-4 leading-relaxed text-muted-foreground">
          Berjalan langsung di dalam booth dari sudut pandang pengunjung
          pameran sebelum satu panel pun diproduksi.
        </p>
      </div>

      <div className="relative mt-10 aspect-[4/3] overflow-hidden rounded-3xl border border-border bg-muted md:aspect-[21/9]">
        <Image
          src={VIEWER.poster}
          alt="Cuplikan interior booth pameran"
          fill
          sizes="(min-width: 1152px) 1152px, 100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-4 p-6 md:flex-row md:items-end md:justify-between md:p-10">
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-white/85">
            <li className="flex items-center gap-1.5">
              <Mouse className="size-4" /> WASD + mouse
            </li>
            <li className="flex items-center gap-1.5">
              <Hand className="size-4" /> Joystick di HP
            </li>
            <li className="flex items-center gap-1.5">
              <MoveUp className="size-4" /> Skala nyata 1:1
            </li>
          </ul>
          <Button
            type="button"
            size="lg"
            onClick={() => setOpen(true)}
            className="h-12 rounded-full bg-white px-6 text-sm text-ink hover:bg-white/90"
          >
            <Footprints /> Masuk ke Booth
          </Button>
        </div>
      </div>

      {open && <WalkthroughOverlay onClose={close} />}
    </section>
  )
}
