import { BoothViewer } from "@/components/booth-viewer"
import { BOOTH, VIEWER } from "@/lib/constants"

export function ViewerSection() {
  return (
    <section id="model-3d" className="scroll-mt-14 bg-neutral-50 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand">
            Preview 3D Interaktif
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
            Jelajahi setiap sudut booth
          </h2>
          <p className="mt-4 text-muted-foreground">
            Seret untuk memutar, scroll atau cubit untuk memperbesar.
          </p>
        </div>
        <BoothViewer
          className="mt-10"
          modelSrc={VIEWER.model}
          poster={VIEWER.poster}
          iosSrc={VIEWER.iosModel}
          alt={`Model 3D ${BOOTH.name} ${BOOTH.size}`}
        />
      </div>
    </section>
  )
}
