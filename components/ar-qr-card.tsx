"use client"

import { QRCodeSVG } from "qrcode.react"
import { Smartphone } from "lucide-react"

import { useArSupport } from "@/lib/use-ar-support"
import { SITE_URL } from "@/lib/constants"

/** Fallback untuk perangkat tanpa AR: QR code agar halaman dibuka di HP yang mendukung. */
export function ArQrCard() {
  const support = useArSupport()
  if (support !== "unsupported") return null

  return (
    <div className="mt-6 flex items-center gap-4 rounded-2xl border border-border bg-muted/50 p-4">
      <div className="shrink-0 rounded-xl bg-white p-2">
        <QRCodeSVG value={SITE_URL} size={96} marginSize={0} />
      </div>
      <div className="text-sm">
        <p className="flex items-center gap-1.5 font-medium">
          <Smartphone className="size-4 text-brand" />
          Coba AR di perangkat lain
        </p>
        <p className="mt-1 text-muted-foreground">
          Pindai QR code dengan Android (ARCore) atau iPhone (Safari) untuk
          melihat booth dalam AR. Model 3D di atas tetap bisa diputar di sini.
        </p>
      </div>
    </div>
  )
}
