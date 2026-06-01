import React from 'react';
import './ErrorState.scss';

interface ErrorStateProps {
    message?: string;
    onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({ message = 'Une erreur est survenue.', onRetry }) => {
    return (
        <div className="error-state">
            <div className="error-state__icon">⚠️</div>
            <p>{message}</p>
            {onRetry && (
                <button className="error-state__retry" onClick={onRetry}>
                    Réessayer
                </button>
            )}
        </div>
    );
};
