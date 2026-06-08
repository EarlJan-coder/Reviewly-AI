import { CTASection } from "./cta-section";
import { FeatureSection } from "./feature-section";
import { Footer } from "./footer";
import { MetricsSection } from "./metrics-section";
import { PricingSection } from "./pricing-section";
import { ProductScreenGrid } from "./product-screen-grid";
import { SearchTabsShowcase } from "./search-tabs-showcase";
import { SocialProofRow } from "./social-proof-row";
import { TestimonialMarquee } from "./testimonial-marquee";
import { WorkflowSection } from "./workflow-section";
import { HeroSection } from "@/components/ui/galaxy-interactive-hero-section";

export function LandingPage() {
  return (
    <main className="min-h-screen bg-white">
      <HeroSection />
      <SocialProofRow />
      <MetricsSection />
      <SearchTabsShowcase />
      <ProductScreenGrid />
      <WorkflowSection />
      <FeatureSection />
      <TestimonialMarquee />
      <PricingSection />
      <CTASection />
      <Footer />
    </main>
  );
}
