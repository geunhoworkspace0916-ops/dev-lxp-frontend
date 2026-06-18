import React from 'react';
import { Background } from './Background';
import { Sidebar } from './Sidebar';
import { SocialDrawer } from './SocialDrawer';
import styles from './DashboardLayout.module.css';

interface DashboardLayoutProps {
    children: React.ReactNode;
    activeTab: 'dashboard' | 'curriculum' | 'github' | 'report' | 'library' | 'projects' | 'myprojects' | 'settings' | 'questionboard' | 'roadmap' | 'quest' | 'ranking' | 'notifications' | 'projectsettings';
    context?: 'global' | 'project';
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children, activeTab, context = 'project' }) => {
    const handleReset = () => {
        if (window.confirm('프로토타입 상태를 초기화하고 로그인 화면으로 이동하시겠습니까?')) {
            localStorage.clear();
            window.location.href = '/login';
        }
    };

    return (
        <>
            <Background variant="dashboard" />
            <div className={styles.dashboardContainer}>
                <Sidebar activeTab={activeTab} context={context} />
                <main className={styles.mainContent}>
                    {children}
                </main>
            </div>
            
            {/* 프로토타입용 초기화 버튼 */}
            <button className={styles.resetPrototypeBtn} onClick={handleReset} title="프로토타입 흐름 초기화">
                🔄 Reset Flow
            </button>
            <SocialDrawer />
        </>
    );
};
