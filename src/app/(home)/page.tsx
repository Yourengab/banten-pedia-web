import HeroSection from "@/components/home/hero/HeroSection";
import { KnowledgeCollectionSection } from "@/components/home/about-preview/KnowledgeCollectionSection";

export default function HomePage() {
    return (
        <main className="min-h-screen bg-white">
            <HeroSection />
            <KnowledgeCollectionSection />
        </main>
    );
}
