import Image from "next/image"

import { ArButton } from "@/components/ar-button"
import { ArQrCard } from "@/components/ar-qr-card"
import { AR_FEATURES, AR_IMAGE, BOOTH } from "@/lib/constants"

export function ArSection() {
  return (
    <section
      id="ar"
      className="mx-auto max-w-6xl scroll-mt-14 px-5 py-20 md:py-28"
    >
      <div className="grid items-center gap-14 overflow-hidden rounded-3xl border border-border bg-white p-6 shadow-sm md:grid-cols-2 md:p-12">
        <div className="order-2 md:order-1">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand">
            Augmented Reality
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight md:text-4xl">
            Visualisasikan Booth di Dunia Nyata
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">
            Lihat ukuran dan desain booth secara realistis melalui kamera
            smartphone sebelum proses produksi dimulai.
          </p>
          <ul className="mt-8 space-y-4 text-sm">
            {AR_FEATURES.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
                  <Icon className="size-4" />
                </span>
                <span>
                  <strong className="font-medium">{title}</strong>
                  <br />
                  <span className="text-muted-foreground">{description}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-9">
            <ArButton
              size="lg"
              className="h-12 rounded-full bg-ink px-6 text-sm text-white hover:bg-ink/85"
            >
              Lihat dalam AR
            </ArButton>
          </div>
          <ArQrCard />
        </div>

        <div className="order-1 flex justify-center md:order-2">
          <div className="relative">
            <div
              className="absolute -inset-10 rounded-full bg-brand/10 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative w-[240px] rounded-[2.75rem] bg-ink p-2.5 shadow-2xl md:w-[280px]">
              <div className="relative overflow-hidden rounded-[2.25rem]">
                <Image
                  src={AR_IMAGE.src}
                  alt={AR_IMAGE.alt}
                  width={560}
                  height={1180}
                  sizes="280px"
                  className="aspect-[9/19] w-full object-cover"
                />
                <div className="absolute left-1/2 top-2 h-6 w-24 -translate-x-1/2 rounded-full bg-ink" />
                <div className="absolute inset-x-3 bottom-4 rounded-2xl bg-white/90 p-3 backdrop-blur">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold">{BOOTH.name}</span>
                    <span className="font-mono text-muted-foreground">
                      6×6 m
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
