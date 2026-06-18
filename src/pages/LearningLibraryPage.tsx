import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { UserProfile } from '../components/UserProfile';
import { ThemeToggle } from '../components/ThemeToggle';
import { libraryApi } from '../api/library';
import type { LearningRecommendationResponse } from '../api/types';
import { useActiveProjectStore } from '../store/useActiveProjectStore';
import styles from './LearningLibraryPage.module.css';

const TYPE_META: Record<string, { icon: string; bg?: string }> = {
    COURSE: { icon: '📖' },
    VIDEO: { icon: '📹', bg: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' },
    ARTICLE: { icon: '📄', bg: 'linear-gradient(135deg, #10b981, #059669)' },
};

export const LearningLibraryPage: React.FC = () => {
    const activeProjectId = useActiveProjectStore((state) => state.activeProjectId);
    const [items, setItems] = useState<LearningRecommendationResponse[]>([]);

    useEffect(() => {
        if (activeProjectId == null) {
            return;
        }

        let cancelled = false;

        (async () => {
            try {
                const list = await libraryApi.recommendations(activeProjectId);
                if (!cancelled) {
                    setItems(list);
                }
            } catch {
                if (!cancelled) {
                    setItems([]);
                }
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [activeProjectId]);

    if (activeProjectId == null) {
        return <Navigate to="/my-projects" replace />;
    }

    return (
        <DashboardLayout activeTab="library" context="project">
            <header className={styles.header}>
                <div className={styles.headerLeft}>
                    <h1>📚 맞춤형 학습 라이브러리</h1>
                    <p>전문 멘토와 AI가 내 코드 패턴을 분석하여 선별한 보조 학습 콘텐츠입니다.</p>
                </div>
                <div className={styles.headerRight}>
                    <ThemeToggle />
                    <UserProfile />
                </div>
            </header>

            <div className={styles.libraryGrid}>
                {items.map((item) => {
                    const meta = TYPE_META[item.type] ?? { icon: '📄' };
                    const content = (
                        <div key={item.id} className={styles.libraryCard}>
                            <div className={styles.cardThumb} style={meta.bg ? { background: meta.bg } : undefined}>
                                <span className={styles.typeBadge} style={meta.bg ? { background: meta.bg.split(',')[0].replace('linear-gradient(135deg ', '').trim() } : undefined}>
                                    {item.type}
                                </span>
                                <div className={styles.thumbOverlay}></div>
                                <div className={styles.thumbIcon}>{meta.icon}</div>
                            </div>
                            <div className={styles.cardInfo}>
                                <h4>{item.title}</h4>
                                <p>{item.description}</p>
                                <div className={styles.cardMeta}>
                                    {item.source}
                                    <span>{item.duration}</span>
                                </div>
                            </div>
                        </div>
                    );
                    return item.url
                        ? <a key={item.id} href={item.url} target="_blank" rel="noreferrer" style={{ textDecoration: 'none', color: 'inherit' }}>{content}</a>
                        : content;
                })}
                {items.length === 0 && (
                    <p style={{ opacity: 0.6 }}>추천 콘텐츠가 아직 없습니다.</p>
                )}
            </div>
        </DashboardLayout>
    );
};
