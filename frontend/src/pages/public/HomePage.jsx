import HeroSection from '../../components/home/HeroSection';
import FeaturedServicesSection from '../../components/home/FeaturedServicesSection';
import SchemesSection from '../../components/home/SchemesSection';
import HowItWorksSection from '../../components/home/HowItWorksSection';
import AnnouncementsSection from '../../components/home/AnnouncementsSection';
import AiIntroSection from '../../components/home/AiIntroSection';

/**
 * SmartGov AI Public Home Page composed of modular, reusable e-governance sections.
 */
export default function HomePage() {
  return (
    <div>
      <HeroSection />
      <FeaturedServicesSection />
      <SchemesSection />
      <HowItWorksSection />

      <section className="section-block" aria-label="Announcements and AI Assistant">
        <div className="container notices-ai-grid">
          <AnnouncementsSection />
          <AiIntroSection />
        </div>
      </section>
    </div>
  );
}
