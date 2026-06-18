import React from 'react';
import styles from './Background.module.css';

interface BackgroundProps {
    variant?: 'auth' | 'dashboard';
}

export const Background: React.FC<BackgroundProps> = ({ variant = 'auth' }) => {
    // Auth 계열 화면과 Dashboard 계열 화면의 Orb 사이즈나 위치가 미세하게 다름
    // CSS 모듈 기능 또는 클래스로 분기 처리
    const containerClass = `${styles.ambientBackground} ${
        variant === 'dashboard' ? styles.dashboardVariant : styles.authVariant
    }`;

    return (
        <div className={containerClass}>
            <div className={`${styles.orb} ${styles.orb1}`}></div>
            <div className={`${styles.orb} ${styles.orb2}`}></div>
            <div className={`${styles.orb} ${styles.orb3}`}></div>
            <div className={styles.noiseOverlay}></div>
        </div>
    );
};
