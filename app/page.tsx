import { ArSection } from "@/components/ar-section"
import { BenefitsSection } from "@/components/benefits-section"
import { ViewerSection } from "@/components/viewer-section"
import { CtaSection } from "@/components/cta-section"
import { GallerySection } from "@/components/gallery-section"
import { HeroSection } from "@/components/hero-section"
import { ProjectInfo } from "@/components/project-info"
import { SiteHeader } from "@/components/site-header"
import { StorySection } from "@/components/story-section"
import { WalkthroughSection } from "@/components/walkthrough-section"
import { BRAND_NAME } from "@/lib/constants"

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main id="top" className="bg-white text-ink">
        <HeroSection />
        <StorySection />
        <WalkthroughSection />
        <ProjectInfo />
        <GallerySection />
        <ViewerSection />
        <ArSection />
        <BenefitsSection />
        <CtaSection />
      </main>
      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} {BRAND_NAME}. Seluruh render bersifat ilustrasi.
      </footer>
    </>
  )
}
