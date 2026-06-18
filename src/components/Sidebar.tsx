import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './Sidebar.module.css';
import { authApi } from '../api/auth';
import { useAuthStore } from '../store/useAuthStore';
import { useUserStore } from '../store/useUserStore';

interface SidebarProps {
    activeTab: 'dashboard' | 'curriculum' | 'github' | 'report' | 'library' | 'projects' | 'myprojects' | 'settings' | 'questionboard' | 'roadmap' | 'quest' | 'ranking' | 'notifications' | 'projectsettings';
    context?: 'global' | 'project';
}

const EXPANDED_TABS: SidebarProps['activeTab'][] = ['dashboard', 'report', 'roadmap', 'quest', 'library'];

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, context = 'project' }) => {
    const navigate = useNavigate();
    const isForcedExpanded = EXPANDED_TABS.includes(activeTab);
    const [isExpanded, setIsExpanded] = useState(isForcedExpanded);
    const showExpandedMenu = isForcedExpanded || isExpanded;

    const handleDashboardClick = () => {
        if (activeTab === 'dashboard') {
            setIsExpanded((prev) => !prev);
        } else {
            navigate('/dashboard');
        }
    };

    return (
        <aside className={styles.sidebar}>
            <div className={styles.brand} onClick={() => navigate('/projects')} style={{ cursor: 'pointer' }}>
                <div className={styles.brandIcon}>
                    <svg viewBox="0 0 24 24">
                        <path
                            d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinejoin="round"
                            fill="none"
                        />
                    </svg>
                </div>
                <div className={styles.brandName}>DevXP</div>
            </div>

            <ul className={styles.navMenu}>
                {context === 'project' && (
                    <>
                        <li
                            className={styles.navItem}
                            onClick={() => navigate('/projects')}
                            style={{
                                color: 'var(--text-tertiary)',
                                marginBottom: '16px',
                                background: 'transparent',
                                border: '1px solid rgba(255, 255, 255, 0.05)',
                                justifyContent: 'center'
                            }}
                        >
                            메인 로비로 돌아가기
                        </li>
                        <li
                            className={`${styles.navItem} ${activeTab === 'dashboard' ? styles.active : ''}`}
                            onClick={handleDashboardClick}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                                <span>마스터 대시보드 🚀</span>
                                <span className={`${styles.chevron} ${showExpandedMenu ? styles.expanded : ''}`}>▾</span>
                            </div>
                        </li>

                        <div className={`${styles.subMenu} ${showExpandedMenu ? styles.subMenuExpanded : ''}`}>
                            <li
                                className={`${styles.navItem} ${styles.subItem} ${activeTab === 'roadmap' ? styles.active : ''}`}
                                onClick={() => navigate('/roadmap')}
                            >
                                프로젝트 로드맵 🗺️
                            </li>
                            <li
                                className={`${styles.navItem} ${styles.subItem} ${activeTab === 'quest' ? styles.active : ''}`}
                                onClick={() => navigate('/quest')}
                            >
                                퀘스트 📋
                            </li>
                            <li
                                className={`${styles.navItem} ${styles.subItem} ${activeTab === 'report' ? styles.active : ''}`}
                                onClick={() => navigate('/report')}
                            >
                                AI 정밀 코칭 리포트 🤖
                            </li>
                            <li
                                className={`${styles.navItem} ${styles.subItem} ${activeTab === 'library' ? styles.active : ''}`}
                                onClick={() => navigate('/library')}
                            >
                                학습 라이브러리 📚
                            </li>
                        </div>
                    </>
                )}

                {context === 'global' && (
                    <>
                        <li
                            className={`${styles.navItem} ${activeTab === 'projects' ? styles.active : ''}`}
                            onClick={() => navigate('/projects')}
                        >
                            메인 로비 🏛️
                        </li>
                        <li
                            className={`${styles.navItem} ${activeTab === 'myprojects' ? styles.active : ''}`}
                            onClick={() => navigate('/my-projects')}
                        >
                            내 프로젝트 📂
                        </li>
                        <li
                            className={`${styles.navItem} ${activeTab === 'questionboard' ? styles.active : ''}`}
                            onClick={() => navigate('/question-board')}
                        >
                            질문 게시판 💬
                        </li>
                        <li
                            className={`${styles.navItem} ${activeTab === 'ranking' ? styles.active : ''}`}
                            onClick={() => navigate('/ranking')}
                        >
                            XP 랭킹 🏆
                        </li>
                        <li
                            className={`${styles.navItem} ${activeTab === 'settings' ? styles.active : ''}`}
                            onClick={() => navigate('/settings')}
                        >
                            설정 ⚙️
                        </li>
                    </>
                )}
            </ul>

            <div className={styles.sidebarFooter} style={{ padding: '20px', marginTop: 'auto' }}>
                <li
                    className={styles.navItem}
                    style={{ color: '#ff4d4f', border: '1px solid rgba(255, 77, 79, 0.2)' }}
                    onClick={async () => {
                        if (window.confirm('로그아웃 하시겠습니까?')) {
                            try {
                                await authApi.logout();
                            } catch (e) {
                                console.error('Logout API failed', e);
                            } finally {
                                useAuthStore.getState().clearTokens();
                                useUserStore.getState().reset();
                                navigate('/login');
                            }
                        }
                    }}
                >
                    로그아웃 🚪
                </li>
            </div>
        </aside>
    );
};
