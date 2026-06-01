import React from 'react';
import './SearchBar.scss';

interface SearchBarProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    isLoading?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({ value, onChange, placeholder = 'Rechercher...', isLoading = false }) => {
    return (
        <div className="search-bar">
            <span className="search-bar__icon">🔍</span>
            <input 
                type="text" 
                className="search-bar__input"
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />
            {isLoading && <div className="search-bar__loader"></div>}
        </div>
    );
};
