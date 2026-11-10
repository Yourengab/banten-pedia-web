import HeroSection from "@/components/home/hero/HeroSection";
import { KnowledgeCollectionSection } from "@/components/home/explore/KnowledgeCollectionSection";
import { AboutSection } from "@/components/home/about-section/AboutSection";

export default function HomePage() {
    return (
        <main className="min-h-screen bg-white">
            <HeroSection />
            <KnowledgeCollectionSection />
            <AboutSection />
        </main>
    );
}
