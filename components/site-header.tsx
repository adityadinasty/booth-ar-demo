import { Box } from "lucide-react"

import { BRAND_NAME, NAV_LINKS } from "@/lib/constants"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-white/80 backdrop-blur-md">
      <nav
        className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5"
        aria-label="Navigasi utama"
      >
        <a href="#top" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="grid size-7 place-items-center rounded-md bg-ink text-white">
            <Box className="size-4" />
          </span>
          {BRAND_NAME}
        </a>
        <div className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-ink">
              {l.label}
            </a>
          ))}
        </div>
        <a
          href="#kontak"
          className="rounded-full bg-ink px-4 py-1.5 text-sm font-medium text-white hover:bg-ink/85"
        >
          Request Proposal
        </a>
      </nav>
    </header>
  )
}
