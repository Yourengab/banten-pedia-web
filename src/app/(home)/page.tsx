import HeroSection from "@/components/home/hero/HeroSection";
import { KnowledgeCollectionSection } from "@/components/home/explore/KnowledgeCollectionSection";
import { AboutSection } from "@/components/home/about-section/AboutSection";
import { BehindTheScenesSection } from "@/components/home/behind-the-scenes/BehindTheScenesSection";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white">
      <Navbar />
      <HeroSection />
      <KnowledgeCollectionSection />
      <AboutSection />
      <BehindTheScenesSection />
      <Footer />
    </main>
  );
}
