import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { StoryProblem } from "@/components/Story";
import { Results } from "@/components/Results";

import { StarterKit } from "@/components/StarterKit";
import { Formula } from "@/components/Formula";
import { Trust } from "@/components/Trust";
import { Ritual } from "@/components/Ritual";
import { Reset } from "@/components/Reset";
import { Footer } from "@/components/Footer";

const SITE = "https://vedaglows.com";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VedaGlows | Ayurvedic Skin Reset Kit | From ₹499" },
      {
        name: "description",
        content:
          "Buy the VedaGlows 28-day Ayurvedic skin reset kit from ₹499. Gentle daily rituals for clearer, calmer skin with free shipping and COD.",
      },
      { property: "og:title", content: "VedaGlows | Ayurvedic Skin Reset Kit | From ₹499" },
      {
        property: "og:description",
        content:
          "Buy the VedaGlows 28-day Ayurvedic skin reset kit from ₹499. Gentle daily rituals for clearer, calmer skin with free shipping and COD.",
      },
      { property: "og:url", content: `${SITE}/` },
      { property: "og:image", content: `${SITE}/assets/og-home.png` },
      { name: "twitter:title", content: "VedaGlows | Ayurvedic Skin Reset Kit | From ₹499" },
      {
        name: "twitter:description",
        content:
          "Buy the VedaGlows 28-day Ayurvedic skin reset kit from ₹499. Gentle daily rituals for clearer, calmer skin with free shipping and COD.",
      },
      { name: "twitter:image", content: `${SITE}/assets/og-home.png` },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Inter:wght@300;400;500;600&display=swap",
      },
      { rel: "canonical", href: `${SITE}/` },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Product",
          name: "VedaGlows 28-Day Skin Reset Kit",
          image: [`${SITE}/assets/og-home.png`],
          description:
            "The VedaGlows 28-day Ayurvedic skin reset kit from ₹499 for clearer, calmer skin with daily rituals made for Indian skin.",
          brand: { "@type": "Brand", name: "VedaGlows" },
          offers: {
            "@type": "Offer",
            url: `${SITE}/`,
            priceCurrency: "INR",
            price: "499",
            availability: "https://schema.org/InStock",
          },
          aggregateRating: { "@type": "AggregateRating", ratingValue: "4.8", reviewCount: "7200" },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "VedaGlows",
          url: SITE,
          logo: `${SITE}/favicon.png`,
        }),
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="min-h-screen bg-[color:var(--ivory)]">
      <Navbar />
      <Hero />
      <div className="cv-auto">
        <StoryProblem />
      </div>
      <div className="cv-auto">
        <Results />
      </div>
      <div className="cv-auto">
        <Formula />
      </div>
      <div className="cv-auto">
        <StarterKit />
      </div>
      <div className="cv-auto">
        <Trust />
      </div>
      <div className="cv-auto">
        <Ritual />
      </div>
      <div className="cv-auto">
        <Reset />
      </div>
      <div className="cv-auto">
        <Footer />
      </div>
    </main>
  );
}
