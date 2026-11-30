"use client"

import { useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { GALLERY_IMAGES } from "@/lib/constants"

export function GallerySection() {
  const [active, setActive] = useState<number | null>(null)
  const total = GALLERY_IMAGES.length
  const current = active === null ? null : GALLERY_IMAGES[active]

  const step = (dir: 1 | -1) =>
    setActive((i) => (i === null ? i : (i + dir + total) % total))

  return (
    <section
      id="galeri"
      className="scroll-mt-14 bg-ink py-20 text-white md:py-28"
    >
      <div className="mx-auto max-w-6xl px-5">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-blue-400">
          Galeri Render
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
          Render dari berbagai sudut
        </h2>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {GALLERY_IMAGES.map((img, i) => (
            <figure
              key={img.src}
              className="group overflow-hidden rounded-2xl bg-white/5"
            >
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Perbesar: ${img.title}`}
                className="block w-full cursor-zoom-in overflow-hidden"
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  width={1200}
                  height={900}
                  sizes="(min-width: 1152px) 560px, (min-width: 640px) 50vw, 100vw"
                  className="aspect-[4/3] w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                />
              </button>
              <figcaption className="flex items-center justify-between px-5 py-4 text-sm">
                <span className="font-medium">{img.title}</span>
                <span className="font-mono text-xs text-white/50">
                  {img.code}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      <Dialog
        open={current !== null}
        onOpenChange={(open) => !open && setActive(null)}
      >
        <DialogContent className="max-w-4xl gap-3 bg-ink p-3 text-white ring-white/10 sm:max-w-4xl">
          {current && (
            <>
              <DialogTitle className="sr-only">{current.title}</DialogTitle>
              <DialogDescription className="sr-only">
                {current.alt}
              </DialogDescription>
              <div className="relative">
                <Image
                  src={current.src}
                  alt={current.alt}
                  width={1600}
                  height={1200}
                  sizes="(min-width: 896px) 880px, 100vw"
                  className="max-h-[75vh] w-full rounded-xl object-contain"
                />
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Gambar sebelumnya"
                  className="absolute left-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-black/50 backdrop-blur hover:bg-black/70"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Gambar berikutnya"
                  className="absolute right-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-black/50 backdrop-blur hover:bg-black/70"
                >
                  <ChevronRight className="size-5" />
                </button>
              </div>
              <p className="px-1 text-sm font-medium">{current.title}</p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
}
