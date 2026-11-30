import { STORY } from "@/lib/constants"

export function StorySection() {
  return (
    <section
      id="konsep"
      className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-20 md:pt-28"
    >
      <div className="grid gap-10 md:grid-cols-12 md:gap-12">
        <div className="md:col-span-7">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand">
            {STORY.eyebrow}
          </p>
          <h2 className="mt-3 text-balance text-2xl font-semibold leading-snug tracking-tight md:text-4xl">
            {STORY.headline}
          </h2>
          <p className="mt-5 max-w-xl text-pretty leading-relaxed text-muted-foreground md:text-lg">
            {STORY.body}
          </p>
        </div>

        <ul className="space-y-3 md:col-span-5">
          {STORY.highlights.map(({ icon: Icon, title, description }) => (
            <li
              key={title}
              className="flex gap-4 rounded-2xl border border-border bg-white p-5"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ink text-white">
                <Icon className="size-5" />
              </span>
              <div>
                <p className="font-semibold">{title}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
