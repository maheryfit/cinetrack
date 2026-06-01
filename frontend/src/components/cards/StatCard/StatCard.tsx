import React from 'react';
import './StatCard.scss';

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, icon }) => {
  return (
    <div className="stat-card">
      {icon && <div className="stat-card__icon">{icon}</div>}
      <div className="stat-card__content">
        <h3 className="stat-card__value">{value}</h3>
        <p className="stat-card__label">{label}</p>
      </div>
    </div>
  );
};
