import React from 'react';
import { Header } from '../../components/layout/Header/Header';
import { Footer } from '../../components/layout/Footer/Footer';
import { HeroSection } from '../../components/home/HeroSection/HeroSection';
import { SearchMoviesSection } from '../../components/home/SearchMoviesSection/SearchMoviesSection';
import { LibraryPreviewSection } from '../../components/home/LibraryPreviewSection/LibraryPreviewSection';
import { RecommendationsSection } from '../../components/home/RecommendationsSection/RecommendationsSection';
import { StatsSection } from '../../components/home/StatsSection/StatsSection';
import { FinalCtaSection } from '../../components/home/FinalCtaSection/FinalCtaSection';
import { ScrollReveal } from '../../components/common/ScrollReveal/ScrollReveal';
import { ScrollProgress } from '../../components/common/ScrollProgress/ScrollProgress';
import './HomePage.scss';


const sections: React.FC[] = [
  HeroSection,
  SearchMoviesSection,
  LibraryPreviewSection,
  // ReviewsSection,
  RecommendationsSection,
  StatsSection,
  // CommunitySection,
  FinalCtaSection,
];

export const HomePage: React.FC = () => {
  return (
    <div className="home-page">
      <ScrollProgress />
      <Header />
      <main>
        {sections.map((Section, index) => (
          <ScrollReveal key={index} direction={index === 0 ? "none" : "up"}>
            <Section />
          </ScrollReveal>
        ))}
      </main>
      <Footer />
    </div>
  );
};
