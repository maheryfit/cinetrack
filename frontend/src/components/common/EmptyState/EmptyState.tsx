import React from 'react';
import './EmptyState.scss';

interface EmptyStateProps {
    message?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ message = 'Aucun résultat trouvé.' }) => {
    return (
        <div className="empty-state">
            <div className="empty-state__icon">📭</div>
            <p>{message}</p>
        </div>
    );
};
