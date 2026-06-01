import React from 'react';
import { SectionHeading } from '../../common/SectionHeading/SectionHeading';
import { StatCard } from '../../cards/StatCard/StatCard';
import { mockStats } from '../../../data/home/mockStats';
import './StatsSection.scss';

export const StatsSection: React.FC = () => {
  return (
    <section className="section stats-section">
      <div className="container">
        <SectionHeading 
          title="Ta journée cinématique en nombre"
          subtitle="Visualise tes habitudes de vues avec des statistiques belles et détaillées."
          centered
        />
        
        <div className="stats-section__grid">
          <StatCard label="Films vues" value={mockStats.moviesWatched} icon="🎬" />
          <StatCard label="Temps passés" value={mockStats.watchTimeHours} icon="⏱️" />
          <StatCard label="Top Genre" value={mockStats.topGenre} icon="🛸" />
          <StatCard label="Revues écries" value={mockStats.reviewsWritten} icon="✍️" />
        </div>
      </div>
    </section>
  );
};
