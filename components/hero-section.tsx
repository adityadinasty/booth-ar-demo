import Image from "next/image"
import { Rocket, RotateCw, Ruler } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { BOOTH } from "@/lib/constants"
import { cn } from "@/lib/utils"

export function HeroSection() {
  return (
    <section className="mx-auto max-w-6xl px-5 pt-14 md:pt-20">
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-3 py-1 text-xs font-medium text-muted-foreground">
          <span className="size-1.5 rounded-full bg-brand" />
          {BOOTH.tag}
        </span>
        <h1 className="mt-5 text-balance text-4xl font-semibold tracking-tight md:text-6xl">
          {BOOTH.name}
          <span className="block text-brand">Lihat Sebelum Dibangun</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
          {BOOTH.description}
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a
            href="#ar"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-14 rounded-full bg-brand px-8 text-base font-semibold text-white shadow-xl shadow-brand/30 ring-4 ring-brand/15 transition hover:-translate-y-0.5 hover:bg-brand/90"
            )}
          >
            <Rocket className="size-5" /> Coba AR Sekarang
          </a>
          <a
            href="#model-3d"
            className={cn(
              buttonVariants({ variant: "ghost", size: "lg" }),
              "h-14 rounded-full px-6 text-sm text-muted-foreground hover:text-ink"
            )}
          >
            <RotateCw /> Lihat Model 3D
          </a>
        </div>
      </div>

      <div className="relative mt-12 md:mt-16">
        <div className="overflow-hidden rounded-3xl border border-border bg-neutral-100 shadow-2xl shadow-black/10">
          <Image
            src={BOOTH.heroImage}
            alt={BOOTH.heroAlt}
            width={1600}
            height={900}
            priority
            sizes="(min-width: 1152px) 1152px, 100vw"
            className="aspect-[16/10] w-full object-cover md:aspect-[16/9]"
          />
        </div>
        <div className="absolute bottom-4 left-4 hidden items-center gap-3 rounded-2xl border border-white/40 bg-white/85 px-4 py-3 shadow-lg backdrop-blur md:flex">
          <span className="grid size-9 place-items-center rounded-xl bg-brand-soft text-brand">
            <Ruler className="size-4" />
          </span>
          <div>
            <p className="text-xs text-muted-foreground">Ukuran Booth</p>
            <p className="text-sm font-semibold">{BOOTH.size}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
