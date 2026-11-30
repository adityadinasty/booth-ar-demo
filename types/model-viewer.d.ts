import type { DetailedHTMLProps, HTMLAttributes } from "react"
import type { ModelViewerElement } from "@google/model-viewer"

type ModelViewerAttributes = DetailedHTMLProps<
  HTMLAttributes<ModelViewerElement>,
  ModelViewerElement
> & {
  src?: string
  poster?: string
  alt?: string
  "ios-src"?: string
  "ar"?: boolean
  "ar-modes"?: string
  "ar-scale"?: "auto" | "fixed"
  "camera-controls"?: boolean
  "camera-orbit"?: string
  "min-camera-orbit"?: string
  "max-camera-orbit"?: string
  "touch-action"?: "none" | "pan-x" | "pan-y"
  "shadow-intensity"?: string
  "shadow-softness"?: string
  "auto-rotate-delay"?: string
  "environment-image"?: string
  "interaction-prompt"?: "auto" | "none"
  loading?: "auto" | "lazy" | "eager"
  reveal?: "auto" | "manual"
  class?: string
}

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": ModelViewerAttributes
    }
  }
}
