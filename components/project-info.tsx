import { Card } from "@/components/ui/card"
import { PROJECT_INFO } from "@/lib/constants"

export function ProjectInfo() {
  return (
    <section
      id="proyek"
      className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20 md:py-28"
    >
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand">
        Informasi Proyek
      </p>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight md:text-3xl">
        Spesifikasi singkat booth
      </h2>
      <dl className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-5 md:gap-4">
        {PROJECT_INFO.map(({ label, value, icon: Icon }, i) => (
          <Card
            key={label}
            className={`gap-0 rounded-2xl p-5 shadow-none ${
              i === PROJECT_INFO.length - 1 ? "col-span-2 md:col-span-1" : ""
            }`}
          >
            <dt className="flex items-center gap-2 text-xs text-muted-foreground">
              <Icon className="size-3.5" /> {label}
            </dt>
            <dd className="mt-2 font-semibold">{value}</dd>
          </Card>
        ))}
      </dl>
    </section>
  )
}
