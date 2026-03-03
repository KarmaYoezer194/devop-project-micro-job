import { Header } from '@/components/landing/Header';
import { Hero } from '@/components/landing/Hero';
import { ImpactStats } from '@/components/landing/ImpactStats';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { SDGSection } from '@/components/landing/SDGSection';
import { CTASection } from '@/components/landing/CTASection';
import { Footer } from '@/components/landing/Footer';

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <ImpactStats />
        <HowItWorks />
        <SDGSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
