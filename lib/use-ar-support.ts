"use client"

import { useEffect, useState } from "react"

export type ArSupport = "checking" | "supported" | "unsupported"

/**
 * Deteksi kemampuan AR di sisi klien, selaras dengan mode di <model-viewer>:
 * - WebXR (`immersive-ar`): Android Chrome hanya true bila ARCore tersedia, jadi
 *   ini juga menyaring HP tanpa ARCore yang akan gagal di Scene Viewer.
 * - Quick Look: Safari iOS/iPadOS mengiklankan `rel="ar"` pada <a>.
 */
async function detectArSupport(): Promise<boolean> {
  const anchor = document.createElement("a")
  if (anchor.relList?.supports?.("ar")) return true

  const xr = (navigator as Navigator & {
    xr?: { isSessionSupported(mode: string): Promise<boolean> }
  }).xr
  if (!xr) return false
  try {
    return await xr.isSessionSupported("immersive-ar")
  } catch {
    return false
  }
}

let cached: Promise<boolean> | undefined

export function useArSupport(): ArSupport {
  const [support, setSupport] = useState<ArSupport>("checking")

  useEffect(() => {
    let active = true
    cached ??= detectArSupport()
    cached.then((ok) => {
      if (active) setSupport(ok ? "supported" : "unsupported")
    })
    return () => {
      active = false
    }
  }, [])

  return support
}
