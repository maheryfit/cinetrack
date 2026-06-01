import React from 'react';
import { SectionHeading } from '../../common/SectionHeading/SectionHeading';
import { mockCommunity } from '../../../data/home/mockCommunity';
import './CommunitySection.scss';

export const CommunitySection: React.FC = () => {
  return (
    <section className="section community-section" id="community">
      <div className="container">
        <SectionHeading 
          title="Une communauté vibrante"
          subtitle="Suivez vos amis, voyez ce qu'ils regardent et découvrez des films à travers leurs yeux."
          centered
        />
        
        <div className="community-section__feed">
          {mockCommunity.map(activity => (
            <div key={activity.id} className="community-section__activity">
              <img src={activity.avatar} alt={activity.username} className="community-section__avatar" />
              <div className="community-section__details">
                <p>
                  <strong>{activity.username}</strong> {activity.action} <strong>{activity.movie}</strong>
                </p>
                <span className="community-section__time">{activity.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
