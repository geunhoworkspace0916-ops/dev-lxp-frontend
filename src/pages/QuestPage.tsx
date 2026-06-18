import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Header } from '../components/Header';
import { useQuestStore } from '../store/useQuestStore';
import { useActiveProjectStore } from '../store/useActiveProjectStore';
import type { Quest, QuestCategory } from '../types/quest';
import styles from './QuestPage.module.css';

// ─── 카테고리 메타 ────────────────────────────────────
const CATEGORY_META: Record<QuestCategory, { color: string; icon: string }> = {
    아키텍처: { color: 'cat-arch', icon: '🏗️' },
    성능:     { color: 'cat-perf', icon: '⚡' },
    코드품질:  { color: 'cat-algo', icon: '⚙️' },
    테스트성:  { color: 'cat-cs',   icon: '🧪' },
    신뢰성:   { color: 'cat-collab', icon: '🛡️' },
    문서화:   { color: 'cat-arch', icon: '📝' },
    협업:     { color: 'cat-collab', icon: '🤝' },
    보안:     { color: 'cat-perf', icon: '🔒' },
    테스팅:   { color: 'cat-cs',   icon: '🧪' },
};

// ─── Expiry Badge ─────────────────────────────────────
const ExpiryBadge: React.FC<{ quest: Quest }> = ({ quest }) => {
    const days = useQuestStore.getState().getDaysUntilExpiry(quest);
    const isExpired = days <= 0;
    const isUrgent = days <= 1 && !isExpired;

    return (
        <span
            className={`${styles.expiryBadge} ${isExpired ? styles.expired : ''} ${isUrgent ? styles.urgent : ''}`}
        >
            {isExpired ? '만료됨' : `D-${days}`}
        </span>
    );
};

// ─── Quest Card (pending / accepted) ─────────────────
interface QuestCardProps {
    quest: Quest;
    showActions?: boolean;
}

const QuestCard: React.FC<QuestCardProps> = ({ quest, showActions = false }) => {
    const { acceptQuest, declineQuest } = useQuestStore();
    const meta = CATEGORY_META[quest.category];
    const [loading, setLoading] = React.useState<'accept' | 'decline' | null>(null);

    const handleAccept = async () => {
        if (loading) return;
        setLoading('accept');
        try { await acceptQuest(quest.id); } catch { /* error handled in store */ } finally { setLoading(null); }
    };

    const handleDecline = async () => {
        if (loading) return;
        setLoading('decline');
        try { await declineQuest(quest.id); } catch { /* error handled in store */ } finally { setLoading(null); }
    };

    return (
        <div className={`${styles.questCard} ${styles[meta.color]}`}>
            <div className={styles.cardTop}>
                <div className={styles.cardTopLeft}>
                    <span className={`${styles.categoryBadge} ${styles[meta.color]}`}>
                        {meta.icon} {quest.category}
                    </span>
                    <ExpiryBadge quest={quest} />
                </div>
                <span className={styles.xpBadge}>+{quest.xp} XP</span>
            </div>

            <h3 className={styles.cardTitle}>{quest.title}</h3>
            <p className={styles.cardDesc}>{quest.description}</p>

            {quest.relatedMilestoneId && (
                <div className={styles.relatedMs}>
                    🔗 마일스톤 #{quest.relatedMilestoneId} 연관
                </div>
            )}

            {showActions && (
                <div className={styles.cardActions}>
                    <button
                        className={styles.acceptBtn}
                        onClick={handleAccept}
                        disabled={!!loading}
                        style={{ opacity: loading ? 0.7 : 1 }}
                    >
                        {loading === 'accept' ? '수락 중…' : '✅ 퀘스트 수락'}
                    </button>
                    <button
                        className={styles.declineBtn}
                        onClick={handleDecline}
                        disabled={!!loading}
                        style={{ opacity: loading ? 0.7 : 1 }}
                    >
                        {loading === 'decline' ? '처리 중…' : '✕ 거절'}
                    </button>
                </div>
            )}

            {quest.status === 'accepted' && (
                <div className={styles.acceptedNotice}>
                    🚀 push 후 AI가 자동으로 완료 여부를 판정합니다
                </div>
            )}
        </div>
    );
};

// ─── Completed Quest Row ──────────────────────────────
const CompletedRow: React.FC<{ quest: Quest }> = ({ quest }) => {
    const meta = CATEGORY_META[quest.category];
    return (
        <div className={styles.completedRow}>
            <div className={styles.completedLeft}>
                <span className={`${styles.categoryDot} ${styles[meta.color]}`} />
                <span className={styles.completedTitle}>{quest.title}</span>
            </div>
            <div className={styles.completedRight}>
                <span className={`${styles.categoryBadge} ${styles[meta.color]}`}>{meta.icon} {quest.category}</span>
                <span className={styles.completedXp}>+{quest.xp} XP</span>
            </div>
        </div>
    );
};

// ─── Main Page ────────────────────────────────────────
export const QuestPage: React.FC = () => {
    const fetchQuests = useQuestStore((s) => s.fetchQuests);
    const loaded = useQuestStore((s) => s.loaded);
    const quests = useQuestStore((s) => s.quests);

    const activeProjectId = useActiveProjectStore((s) => s.activeProjectId);
    const [completedOpen, setCompletedOpen] = useState(false);
    const [fetchError, setFetchError] = useState(false);

    useEffect(() => {
        if (activeProjectId == null) return;
        setFetchError(false);
        fetchQuests(activeProjectId).catch(() => setFetchError(true));
    }, [fetchQuests, activeProjectId]);

    const pending = quests.filter((q) => q.status === 'pending');
    const accepted = quests.filter((q) => q.status === 'accepted');
    const completed = quests.filter((q) => q.status === 'completed');

    if (!loaded) {
        return (
            <DashboardLayout activeTab="quest" context="project">
                <div className={styles.container}>
                    <Header title="퀘스트 📋" />
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '40vh', flexDirection: 'column', gap: '12px', color: 'var(--text-secondary)' }}>
                        {fetchError ? (
                            <>
                                <span>퀘스트를 불러오지 못했습니다.</span>
                                <button onClick={() => { if (activeProjectId == null) return; setFetchError(false); fetchQuests(activeProjectId).catch(() => setFetchError(true)); }} style={{ padding: '8px 20px', borderRadius: '8px', background: 'var(--accent-light)', color: '#fff', border: 'none', cursor: 'pointer' }}>
                                    다시 시도
                                </button>
                            </>
                        ) : (
                            <span>퀘스트 불러오는 중…</span>
                        )}
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout activeTab="quest" context="project">
            <div className={styles.container}>
                <Header
                    title="퀘스트 📋"
                    subtitle="AI가 코드를 분석하고 제안한 리팩토링 퀘스트입니다. 수락 후 push하면 자동으로 달성됩니다."
                />

                {/* 안내 배너 */}
                <div className={styles.infoBanner}>
                    <span className={styles.infoIcon}>🤖</span>
                    <div>
                        <strong>퀘스트는 AI가 자동으로 생성합니다.</strong>
                        <p>push를 분석하여 유지보수성·성능·구조를 개선할 퀘스트를 제안합니다. 수락하면 진행 중으로 전환되며, 수동 완료는 불가합니다.</p>
                    </div>
                </div>

                {/* AI 신규 제안 */}
                <section className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <h2 className={styles.sectionTitle}>🆕 AI 신규 제안</h2>
                        <span className={styles.sectionCount}>{pending.length}개</span>
                    </div>
                    {pending.length > 0 ? (
                        <div className={styles.cardGrid}>
                            {pending.map((q) => (
                                <QuestCard key={q.id} quest={q} showActions />
                            ))}
                        </div>
                    ) : (
                        <div className={styles.emptyState}>
                            <p>✨ 현재 새로운 퀘스트 제안이 없습니다. push를 하면 AI가 분석합니다.</p>
                        </div>
                    )}
                </section>

                {/* 진행 중 */}
                <section className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <h2 className={styles.sectionTitle}>🔥 진행 중</h2>
                        <span className={styles.sectionCount}>{accepted.length}개</span>
                    </div>
                    {accepted.length > 0 ? (
                        <div className={styles.cardGrid}>
                            {accepted.map((q) => (
                                <QuestCard key={q.id} quest={q} />
                            ))}
                        </div>
                    ) : (
                        <div className={styles.emptyState}>
                            <p>수락한 퀘스트가 없습니다. 위의 제안에서 퀘스트를 수락해보세요.</p>
                        </div>
                    )}
                </section>

                {/* 완료된 퀘스트 (접기/펼치기) */}
                {completed.length > 0 && (
                    <section className={styles.section}>
                        <div
                            className={`${styles.sectionHeader} ${styles.clickable}`}
                            onClick={() => setCompletedOpen(!completedOpen)}
                        >
                            <h2 className={styles.sectionTitle}>✅ 완료된 퀘스트</h2>
                            <div className={styles.completedToggle}>
                                <span className={styles.sectionCount}>{completed.length}개</span>
                                <span className={`${styles.chevron} ${completedOpen ? styles.chevronOpen : ''}`}>▼</span>
                            </div>
                        </div>
                        {completedOpen && (
                            <div className={styles.completedList}>
                                {completed.map((q) => (
                                    <CompletedRow key={q.id} quest={q} />
                                ))}
                            </div>
                        )}
                    </section>
                )}
            </div>
        </DashboardLayout>
    );
};
