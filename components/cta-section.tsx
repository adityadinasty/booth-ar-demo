import { FileText, MessageCircle } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { PROPOSAL_URL, WHATSAPP_URL } from "@/lib/constants"
import { cn } from "@/lib/utils"

export function CtaSection() {
  return (
    <section id="kontak" className="scroll-mt-14 px-5 pb-20 md:pb-28">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0b1a3d] via-[#0f2a6b] to-brand px-6 py-16 text-center text-white md:px-16 md:py-24">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
          aria-hidden="true"
        />
        <div className="relative">
          <h2 className="mx-auto max-w-2xl text-balance text-3xl font-semibold tracking-tight md:text-5xl">
            Siap Mewujudkan Booth Pameran Berikutnya?
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-white/70">
            Konsultasikan kebutuhan pameran Anda. Kami siapkan desain 3D & AR
            lengkap dengan estimasi produksi.
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-12 rounded-full bg-white px-6 text-sm text-ink hover:bg-white/90"
              )}
            >
              <MessageCircle /> Hubungi via WhatsApp
            </a>
            <a
              href={PROPOSAL_URL}
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-12 rounded-full border-white/30 bg-transparent px-6 text-sm text-white hover:bg-white/10 hover:text-white"
              )}
            >
              <FileText /> Request Proposal
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
