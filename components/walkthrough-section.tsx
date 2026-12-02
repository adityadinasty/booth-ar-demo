"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Footprints, MapPin, Move, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { PROPOSAL_URL, VIEWER, WALKTHROUGH_POIS } from "@/lib/constants"
import {
  createWalkthrough,
  type FrameState,
  type WalkthroughEngine,
  type WalkthroughInfo,
} from "@/lib/walkthrough-engine"

const MAP_SIZE = 100
const MAP_PAD = 6

export function WalkthroughSection() {
  const [open, setOpen] = useState(false)

  return (
    <section
      id="walkthrough"
      className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-20 md:pt-28"
    >
      <div className="relative overflow-hidden rounded-3xl bg-ink p-8 text-white md:p-14">
        <div className="absolute -right-24 -top-24 size-72 rounded-full bg-brand/30 blur-3xl" />
        <div className="relative max-w-xl">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-blue-300">
            Virtual Walkthrough
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight md:text-4xl">
            Masuk dan Jelajahi Booth
          </h2>
          <p className="mt-4 leading-relaxed text-white/70">
            Berjalan langsung di dalam booth dari sudut pandang pengunjung.
            Gunakan keyboard (WASD) atau joystick di ponsel, lalu lompat ke
            titik minat lewat denah mini.
          </p>
          <div className="mt-8">
            <Button
              size="lg"
              className="h-12 rounded-full bg-white px-6 text-ink hover:bg-white/90"
              onClick={() => setOpen(true)}
            >
              <Footprints className="size-4" />
              Masuk ke Booth
            </Button>
          </div>
        </div>
      </div>
      {open && <WalkthroughOverlay onClose={() => setOpen(false)} />}
    </section>
  )
}

function WalkthroughOverlay({ onClose }: { onClose: () => void }) {
  const canvasRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<WalkthroughEngine | null>(null)
  const markerRefs = useRef<(HTMLButtonElement | null)[]>([])
  const dotRef = useRef<SVGGElement>(null)
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState(false)
  const [bounds, setBounds] = useState<WalkthroughInfo["bounds"] | null>(null)
  const [showHint, setShowHint] = useState(true)
  const [activePoi, setActivePoi] = useState<number | null>(null)
  const [coarse, setCoarse] = useState(false)
  const boundsRef = useRef<WalkthroughInfo["bounds"] | null>(null)

  const goTo = useCallback((index: number) => {
    const poi = WALKTHROUGH_POIS[index]
    if (!poi) return
    engineRef.current?.teleport(
      poi.stand[0],
      poi.stand[1],
      poi.marker[0],
      poi.marker[2]
    )
    setActivePoi(index)
    setShowHint(false)
  }, [])

  useEffect(() => {
    setCoarse(window.matchMedia("(pointer: coarse)").matches)
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      const n = Number(e.key)
      if (n >= 1 && n <= WALKTHROUGH_POIS.length) goTo(n - 1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose, goTo])

  useEffect(() => {
    const container = canvasRef.current
    if (!container) return
    let disposed = false

    const project = (x: number, z: number) => {
      const b = boundsRef.current
      if (!b) return null
      const w = b[2] - b[0]
      const d = b[3] - b[1]
      const scale = (MAP_SIZE - MAP_PAD * 2) / Math.max(w, d)
      return [
        MAP_SIZE / 2 + (x - (b[0] + b[2]) / 2) * scale,
        MAP_SIZE / 2 + (z - (b[1] + b[3]) / 2) * scale,
      ] as const
    }

    const onFrame = (s: FrameState) => {
      s.markers.forEach((m, i) => {
        const el = markerRefs.current[i]
        if (!el) return
        if (!m.visible) {
          el.style.opacity = "0"
          el.style.pointerEvents = "none"
          return
        }
        const scale = Math.min(1, Math.max(0.6, 5 / Math.max(m.distance, 1)))
        el.style.opacity = "1"
        el.style.pointerEvents = "auto"
        el.style.transform = `translate(${m.x}px, ${m.y}px) translate(-50%, -50%) scale(${scale})`
      })
      const p = project(s.x, s.z)
      if (p && dotRef.current) {
        dotRef.current.setAttribute(
          "transform",
          `translate(${p[0]} ${p[1]}) rotate(${(-s.yaw * 180) / Math.PI})`
        )
      }
    }

    createWalkthrough(container, {
      modelSrc: VIEWER.model,
      markerPoints: WALKTHROUGH_POIS.map((p) => p.marker),
      onFrame,
      onProgress: setProgress,
      onReady: (info) => {
        boundsRef.current = info.bounds
        setBounds(info.bounds)
        setReady(true)
      },
      onError: () => setError(true),
      onFirstMove: () => setShowHint(false),
    })
      .then((engine) => {
        if (disposed) engine.dispose()
        else engineRef.current = engine
      })
      .catch(() => setError(true))

    return () => {
      disposed = true
      engineRef.current?.dispose()
      engineRef.current = null
    }
  }, [])

  const mapPoint = (x: number, z: number) => {
    if (!bounds) return [0, 0] as const
    const w = bounds[2] - bounds[0]
    const d = bounds[3] - bounds[1]
    const scale = (MAP_SIZE - MAP_PAD * 2) / Math.max(w, d)
    return [
      MAP_SIZE / 2 + (x - (bounds[0] + bounds[2]) / 2) * scale,
      MAP_SIZE / 2 + (z - (bounds[1] + bounds[3]) / 2) * scale,
    ] as const
  }

  const poi = activePoi !== null ? WALKTHROUGH_POIS[activePoi] : null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Virtual walkthrough booth"
      className="fixed inset-0 z-[100] bg-[#c3cfe0]"
    >
      <div ref={canvasRef} className="absolute inset-0 touch-none" />

      {ready &&
        WALKTHROUGH_POIS.map((p, i) => (
          <button
            key={p.id}
            ref={(el) => {
              markerRefs.current[i] = el
            }}
            type="button"
            onClick={() => goTo(i)}
            style={{ opacity: 0, left: 0, top: 0 }}
            className="absolute z-10 flex items-center gap-2 rounded-full bg-white/95 py-1 pl-1 pr-3 text-xs font-medium shadow-lg transition-opacity"
          >
            <span className="grid size-6 place-items-center rounded-full bg-brand text-white">
              {i + 1}
            </span>
            {p.title}
          </button>
        ))}

      {!ready && !error && (
        <div className="absolute inset-0 z-20 grid place-items-center bg-ink text-white">
          <div className="w-60 text-center">
            <p className="text-sm">Memuat booth…</p>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full bg-white transition-[width]"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
          </div>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 z-20 grid place-items-center bg-ink px-6 text-center text-white">
          Walkthrough tidak dapat dimuat di perangkat ini.
        </div>
      )}

      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup walkthrough"
        className="absolute right-4 top-4 z-30 grid size-10 place-items-center rounded-full bg-white/90 shadow-lg"
      >
        <X className="size-5" />
      </button>

      {ready && showHint && (
        <div className="pointer-events-none absolute left-1/2 top-5 z-20 w-[min(92vw,26rem)] -translate-x-1/2 rounded-2xl bg-ink/85 px-4 py-3 text-center text-sm text-white backdrop-blur">
          {coarse
            ? "Geser layar untuk menoleh, gunakan joystick untuk berjalan"
            : "Klik untuk mengunci mouse · WASD berjalan · Shift lari · 1–4 pindah titik · Esc keluar"}
        </div>
      )}

      {ready && bounds && (
        <div className="absolute left-4 top-4 z-20 rounded-2xl bg-white/90 p-2 shadow-lg backdrop-blur">
          <svg
            viewBox={`0 0 ${MAP_SIZE} ${MAP_SIZE}`}
            className="size-28 md:size-36"
            aria-label="Denah mini"
          >
            {(() => {
              const [x1, y1] = mapPoint(bounds[0], bounds[1])
              const [x2, y2] = mapPoint(bounds[2], bounds[3])
              return (
                <rect
                  x={x1}
                  y={y1}
                  width={x2 - x1}
                  height={y2 - y1}
                  rx={2}
                  className="fill-slate-100 stroke-slate-300"
                />
              )
            })()}
            {WALKTHROUGH_POIS.map((p, i) => {
              const [cx, cy] = mapPoint(p.marker[0], p.marker[2])
              return (
                <g
                  key={p.id}
                  onClick={() => goTo(i)}
                  className="cursor-pointer"
                >
                  <circle cx={cx} cy={cy} r={6} className="fill-brand" />
                  <text
                    x={cx}
                    y={cy + 2.6}
                    textAnchor="middle"
                    className="fill-white text-[7px] font-semibold"
                  >
                    {i + 1}
                  </text>
                </g>
              )
            })}
            <g ref={dotRef}>
              <path d="M0 0 L-9 -16 A18 18 0 0 1 9 -16 Z" className="fill-ink/25" />
              <circle r={3.2} className="fill-ink stroke-white" strokeWidth={1} />
            </g>
          </svg>
        </div>
      )}

      {ready && poi && (
        <div className="absolute bottom-28 left-1/2 z-20 w-[min(92vw,24rem)] -translate-x-1/2 rounded-2xl bg-white p-4 shadow-xl md:bottom-24">
          <div className="flex items-start gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-white">
              <MapPin className="size-4" />
            </span>
            <div className="flex-1">
              <p className="font-semibold">{poi.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {poi.description}
              </p>
            </div>
            <button
              type="button"
              aria-label="Tutup info"
              onClick={() => setActivePoi(null)}
            >
              <X className="size-4 text-muted-foreground" />
            </button>
          </div>
        </div>
      )}

      {ready && (
        <div className="absolute inset-x-0 bottom-5 z-20 flex items-end justify-between px-5">
          {coarse ? (
            <Joystick onMove={(x, y) => engineRef.current?.setMove(x, y)} />
          ) : (
            <span />
          )}
          <div className="flex flex-col gap-2 sm:flex-row">
            <a
              href="#ar"
              onClick={onClose}
              className="rounded-full bg-white/95 px-5 py-2.5 text-center text-sm font-medium shadow-lg"
            >
              Lihat dalam AR
            </a>
            <a
              href={PROPOSAL_URL}
              className="rounded-full bg-brand px-5 py-2.5 text-center text-sm font-medium text-white shadow-lg"
            >
              Request Proposal
            </a>
          </div>
        </div>
      )}
    </div>
  )
}

function Joystick({ onMove }: { onMove: (x: number, y: number) => void }) {
  const knobRef = useRef<HTMLDivElement>(null)
  const padRef = useRef<HTMLDivElement>(null)
  const RADIUS = 44

  const update = (e: React.PointerEvent) => {
    const rect = padRef.current?.getBoundingClientRect()
    if (!rect) return
    let dx = e.clientX - (rect.left + rect.width / 2)
    let dy = e.clientY - (rect.top + rect.height / 2)
    const len = Math.hypot(dx, dy)
    if (len > RADIUS) {
      dx = (dx / len) * RADIUS
      dy = (dy / len) * RADIUS
    }
    if (knobRef.current) {
      knobRef.current.style.transform = `translate(${dx}px, ${dy}px)`
    }
    onMove(dx / RADIUS, -dy / RADIUS)
  }

  const reset = () => {
    if (knobRef.current) knobRef.current.style.transform = "translate(0,0)"
    onMove(0, 0)
  }

  return (
    <div
      ref={padRef}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        update(e)
      }}
      onPointerMove={(e) => {
        if (e.buttons || e.pointerType === "touch") update(e)
      }}
      onPointerUp={reset}
      onPointerCancel={reset}
      className="relative grid size-28 touch-none place-items-center rounded-full bg-white/60 backdrop-blur"
    >
      <Move className="absolute size-5 text-ink/30" />
      <div
        ref={knobRef}
        className="size-12 rounded-full bg-white shadow-lg"
      />
    </div>
  )
}
