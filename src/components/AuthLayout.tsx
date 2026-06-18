import React from 'react';
import { Background } from './Background';
import styles from './AuthLayout.module.css';

interface AuthLayoutProps {
    children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
    const handleReset = () => {
        if (window.confirm('프로토타입 상태를 초기화하고 로그인 화면으로 이동하시겠습니까? (캐시 초기화)')) {
            localStorage.clear();
            window.location.href = '/login';
        }
    };

    return (
        <>
            <Background variant="auth" />
            <div className={styles.glassContainer}>
                {children}
            </div>
            
            {/* 프로토타입용 초기화 버튼 */}
            <button className={styles.resetPrototypeBtn} onClick={handleReset} title="프로토타입 흐름 초기화">
                🔄 Reset Flow
            </button>
        </>
    );
};
