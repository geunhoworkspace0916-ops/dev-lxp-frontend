import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { UserProfile } from '../components/UserProfile';
import { ThemeToggle } from '../components/ThemeToggle';
import { analysisApi } from '../api/analysis';
import { gamificationApi } from '../api/gamification';
import { useActiveProjectStore } from '../store/useActiveProjectStore';
import type {
    Advice,
    ProjectAnalysisHighlightsResponse,
    ProjectAnalysisOverviewResponse,
    ScorecardCategory,
    ScorecardOverall,
    QuestResponse,
} from '../api/types';

interface ScorecardData {
    overall: ScorecardOverall;
    categories: ScorecardCategory[];
}
import styles from './AiReportPage.module.css';

interface ReportBundle {
    overview: ProjectAnalysisOverviewResponse | null;
    highlights: ProjectAnalysisHighlightsResponse | null;
    advice: Advice[];
    scorecard: ScorecardData | null;
    quests: QuestResponse[];
}

export const AiReportPage: React.FC = () => {
    const activeProjectId = useActiveProjectStore((s) => s.activeProjectId);
    const [acceptedQuests, setAcceptedQuests] = useState<number[]>([]);
    const [data, setData] = useState<ReportBundle>({
        overview: null,
        highlights: null,
        advice: [],
        scorecard: null,
        quests: [],
    });

    useEffect(() => {
        if (activeProjectId == null) return;
        (async () => {
            const [overview, highlights, advice, scorecard, quests] = await Promise.all([
                analysisApi.overview(activeProjectId).catch(() => null),
                analysisApi.highlights(activeProjectId).catch(() => null),
                analysisApi.advice(activeProjectId).catch(() => ({ advice: [] })),
                analysisApi.scorecard(activeProjectId).catch(() => null),
                gamificationApi.listQuests({ projectId: activeProjectId, status: 'pending' }).catch(() => []),
            ]);
            setData({
                overview,
                highlights,
                advice: advice?.advice ?? [],
                scorecard,
                quests,
            });
        })();
    }, [activeProjectId]);

    const handleAcceptQuest = async (questId: number) => {
        try {
            await gamificationApi.acceptQuest(questId);
            setAcceptedQuests((prev) => (prev.includes(questId) ? prev : [...prev, questId]));
        } catch {
            // client alert
        }
    };

    const getScoreColor = (score: number) => {
        if (score >= 80) return 'var(--accent-color)';
        if (score >= 70) return '#3b82f6';
        if (score >= 60) return '#f59e0b';
        return '#ef4444';
    };

    const overallScore = data.scorecard?.overall?.score ?? 0;
    const overallGrade = data.scorecard?.overall?.grade ?? '-';
    const headline = data.overview?.headline ?? '분석 결과가 아직 준비되지 않았습니다.';
    const summary = data.overview?.summary ?? '프로젝트를 선택하거나 분석이 완료될 때까지 기다려주세요.';
    const strengths = data.highlights?.strengths ?? [];
    const risks = data.highlights?.risks ?? [];

    return (
        <DashboardLayout activeTab="report">
            <header className={styles.header}>
                <div className={styles.headerLeft}>
                    <h1>
                        <div className={styles.aiStatusDot}></div>
                        이번 주 AI 코드 코칭 리포트
                    </h1>
                    <p>최근 작성하신 코드에 대한 1:1 맞춤형 피드백과 다음 단계를 위한 가이드입니다.</p>
                </div>
                <div className={styles.headerRight}>
                    <ThemeToggle />
                    <UserProfile />
                </div>
            </header>

            <div className={styles.reportContainer}>
                <div className={`${styles.overviewPanel} glass-card-shine animate-fade-in stagger-1`}>
                    <div className={styles.overviewText}>
                        <div className={styles.gradeBadge}>GRADE {overallGrade}</div>
                        <h2 className={styles.headline}>{headline}</h2>
                        <p className={styles.summary}>{summary}</p>
                    </div>
                    <div className={styles.scoreCircleWrapper}>
                        <svg className={styles.scoreSvg} viewBox="0 0 100 100">
                            <circle className={styles.scoreBg} cx="50" cy="50" r="45"></circle>
                            <circle
                                className={styles.scoreProgress}
                                cx="50" cy="50" r="45"
                                style={{ strokeDashoffset: 283 - (283 * overallScore) / 100, stroke: getScoreColor(overallScore) }}
                            ></circle>
                        </svg>
                        <div className={styles.scoreValue}>
                            <span>{overallScore}</span>
                            <span className={styles.scoreMax}>/ 100</span>
                        </div>
                    </div>
                </div>

                <div className={styles.gridColumns}>
                    <div className={styles.leftCol}>
                        <div className={styles.srGrid}>
                            <div className={`${styles.glassCard} ${styles.strengthBox} animate-fade-in stagger-2`}>
                                <h3><span className="icon">🟢</span> 주요 강점 (Strengths)</h3>
                                <ul>
                                    {strengths.map((str, i) => <li key={i}>{str}</li>)}
                                </ul>
                            </div>
                            <div className={`${styles.glassCard} ${styles.riskBox} animate-fade-in stagger-2`}>
                                <h3><span className="icon">🔴</span> 주의 요망 (Risks)</h3>
                                <ul>
                                    {risks.map((risk, i) => <li key={i}>{risk}</li>)}
                                </ul>
                            </div>
                        </div>

                        <div className={`${styles.glassCard} ${styles.scorecardPanel} animate-fade-in stagger-3`}>
                            <div className={styles.panelHeader}>
                                <h3>세부 스코어카드</h3>
                                <span>Categories Breakdown</span>
                            </div>
                            <div className={styles.categoryList}>
                                {(data.scorecard?.categories ?? []).map((cat, i) => (
                                    <div key={i} className={styles.categoryItem}>
                                        <div className={styles.catHeader}>
                                            <span className={styles.catLabel}>{cat.label}</span>
                                            <span className={styles.catScore} style={{ color: getScoreColor(cat.score) }}>{cat.score}</span>
                                        </div>
                                        <div className={styles.progressBarBg}>
                                            <div
                                                className={styles.progressBarFill}
                                                style={{ width: `${cat.score}%`, background: getScoreColor(cat.score) }}
                                            ></div>
                                        </div>
                                        <p className={styles.catReason}>{cat.reason}</p>
                                        {cat.evidence && cat.evidence.length > 0 && (
                                            <div className={styles.catEvidenceList}>
                                                {cat.evidence.map((ev: string, ei: number) => (
                                                    <span key={ei} className={styles.catEvidenceTag}>{ev}</span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className={styles.rightCol}>
                        <div className={`${styles.glassCard} animate-fade-in stagger-4`}>
                            <div className={styles.panelHeader}>
                                <h3>💡 개선 조언 (Advices)</h3>
                                <span className={styles.badgeCount}>{data.advice.length} Actionable</span>
                            </div>
                            <div className={styles.adviceList}>
                                {data.advice.map((adv) => (
                                    <div key={adv.id} className={styles.adviceCard}>
                                        <div className={styles.advHeader}>
                                            <span className={styles.priorityTag}>{adv.priority?.toUpperCase()}</span>
                                            <h4>{adv.title}</h4>
                                        </div>
                                        <p className={styles.advBody}>{adv.body}</p>
                                        <div className={styles.advAction}>
                                            <strong>제안 행동:</strong> {adv.recommendedAction}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className={`${styles.glassCard} animate-fade-in stagger-5`}>
                            <div className={styles.panelHeader}>
                                <h3>🎯 다음 학습 스텝 (Quests)</h3>
                                <span>다음 커밋을 위한 과제</span>
                            </div>
                            <div className={styles.questList}>
                                {data.quests.map((q) => (
                                    <div key={q.id} className={`${styles.questCard} ${acceptedQuests.includes(q.id) ? styles.accepted : ''}`}>
                                        <div className={styles.questIcon}>🛡️</div>
                                        <div className={styles.questContent}>
                                            <h4>{q.title}</h4>
                                            <p>{q.description}</p>
                                            {q.hint && <span className={styles.questHint}>Hint: {q.hint}</span>}
                                        </div>
                                        {acceptedQuests.includes(q.id) ? (
                                            <button className={styles.btnAccepted} disabled>수락됨 ✓</button>
                                        ) : (
                                            <button className={styles.btnAccept} onClick={() => handleAcceptQuest(q.id)}>
                                                수락 (+{q.xp} XP)
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};
