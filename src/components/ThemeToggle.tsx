import React from 'react';
import { useTheme } from '../hooks/useTheme';
import styles from './ThemeToggle.module.css';

interface ThemeToggleProps {
    className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '' }) => {
    const { theme, toggleTheme } = useTheme();
    const isLight = theme === 'light';

    return (
        <button
            className={`${styles.themeToggle} ${className}`}
            onClick={toggleTheme}
            title={isLight ? '다크 모드로 전환' : '라이트 모드로 전환'}
        >
            {isLight ? '🌙' : '☀️'}
        </button>
    );
};
