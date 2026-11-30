import { Card } from "@/components/ui/card"
import { BENEFITS } from "@/lib/constants"

export function BenefitsSection() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 md:pb-28">
      <div className="max-w-xl">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand">
          Manfaat Bisnis
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
          Dari konsep ke persetujuan, lebih cepat
        </h2>
      </div>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {BENEFITS.map(({ icon: Icon, title, description }, i) => (
          <Card
            key={title}
            className="gap-0 rounded-2xl p-7 shadow-none transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <div className="flex items-start justify-between">
              <span className="grid size-11 place-items-center rounded-xl bg-brand-soft text-brand">
                <Icon className="size-5" />
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            <h3 className="mt-6 text-lg font-semibold">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          </Card>
        ))}
      </div>
    </section>
  )
}
