import React, { useEffect, useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { Header } from '../components/Header';
import { useRoadmapStore } from '../store/useRoadmapStore';
import { useQuestStore } from '../store/useQuestStore';
import { useActiveProjectStore } from '../store/useActiveProjectStore';
import { analysisApi } from '../api/analysis';
import type { QuestCategory } from '../types/quest';
import type {
    ProjectAnalysisHighlightsResponse,
    ProjectAnalysisOverviewResponse,
    ScorecardCategory,
    ScorecardOverall,
} from '../api/types';
import styles from './MainDashboard.module.css';

function formatReportDate(iso?: string): string {
    if (!iso) return '';
    const d = new Date(iso);
    if (!Number.isFinite(d.getTime())) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// 퀘스트 카테고리 아이콘
const CATEGORY_ICON: Record<QuestCategory, string> = {
    아키텍처: '🏗️',
    성능:     '⚡',
    코드품질:  '⚙️',
    테스트성:  '🧪',
    신뢰성:   '🛡️',
    문서화:   '📝',
    협업:     '🤝',
    보안:     '🔒',
    테스팅:   '🧪',
};

// 스코어카드 카테고리 키 → 아이콘
const SCORECARD_KEY_ICON: Record<string, string> = {
    TESTING:       '🧪',
    CODE_QUALITY:  '⚙️',
    DOCUMENTATION: '📝',
    ARCHITECTURE:  '🏗️',
    PERFORMANCE:   '⚡',
    COLLABORATION: '🤝',
    SECURITY:      '🔒',
    RELIABILITY:   '🛡️',
};

// 레이더 차트 헬퍼
const CX = 50, CY = 50, MAX_R = 42;

function radarAngle(i: number, n: number): number {
    return (2 * Math.PI * i / n) - Math.PI / 2;
}

function radarGridPoints(n: number, r: number): string {
    return Array.from({ length: n }, (_, i) => {
        const a = radarAngle(i, n);
        return `${CX + r * Math.cos(a)},${CY + r * Math.sin(a)}`;
    }).join(' ');
}

function radarValuePoints(cats: ScorecardCategory[]): string {
    const n = cats.length;
    return cats.map((c, i) => {
        const a = radarAngle(i, n);
        const r = MAX_R * Math.max(0, Math.min(100, c.score ?? 0)) / 100;
        return `${CX + r * Math.cos(a)},${CY + r * Math.sin(a)}`;
    }).join(' ');
}

function chipStyle(i: number, n: number): React.CSSProperties {
    const a = radarAngle(i, n);
    const R = 130;
    return {
        position: 'absolute',
        left: `${100 + R * Math.cos(a)}px`,
        top: `${100 + R * Math.sin(a)}px`,
        transform: 'translate(-50%, -50%)',
    };
}

const MILESTONE_STATUS_LABEL: Record<string, string> = {
    ACHIEVED: '달성 ✅',
    IN_PROGRESS: '진행 중 🔥',
    NOT_STARTED: '미시작',
};

export const MainDashboard: React.FC = () => {
    const navigate = useNavigate();

    // Store state
    const { getCurrentPhase, getMilestonesByPhase, getOverallProgress, fetchRoadmap } = useRoadmapStore();
    const activeProjectId = useActiveProjectStore((s) => s.activeProjectId);
    const fetchQuests = useQuestStore((s) => s.fetchQuests);
    const getDaysUntilExpiry = useQuestStore((s) => s.getDaysUntilExpiry);
    const quests = useQuestStore((s) => s.quests);

    // Local report state
    const [isAnalysisReady, setIsAnalysisReady] = useState<boolean | null>(null);
    const [loading, setLoading] = useState(true);
    const [reports, setReports] = useState<{
        overview: ProjectAnalysisOverviewResponse | null;
        highlights: ProjectAnalysisHighlightsResponse | null;
        scorecardOverall: ScorecardOverall | null;
        scorecardCategories: ScorecardCategory[];
    }>({
        overview: null,
        highlights: null,
        scorecardOverall: null,
        scorecardCategories: [],
    });

    const loadData = async (projectId: number) => {
        setLoading(true);
        try {
            // 1. Check if analysis is ready
            const readyRes = await analysisApi.ready(projectId);
            setIsAnalysisReady(readyRes.ready);

            if (!readyRes.ready) {
                setLoading(false);
                return;
            }

            // 2. Load reports
            const [ov, hl, sc] = await Promise.all([
                analysisApi.overview(projectId, undefined, { silent: true }).catch(() => null),
                analysisApi.highlights(projectId, undefined, { silent: true }).catch(() => null),
                analysisApi.scorecard(projectId, undefined, { silent: true }).catch(() => null),
            ]);

            setReports({
                overview: ov,
                highlights: hl,
                scorecardOverall: sc?.overall ?? null,
                scorecardCategories: sc?.categories ?? [],
            });

            // 3. Load quests
            await fetchQuests(projectId, 'pending', { silent: true });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (activeProjectId == null) {
            setIsAnalysisReady(null);
            setLoading(false);
            return;
        }
        void fetchRoadmap(activeProjectId);
        void loadData(activeProjectId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeProjectId]);

    const currentPhase = getCurrentPhase();
    const currentPhaseMilestones = currentPhase ? getMilestonesByPhase(currentPhase.id) : [];
    const inProgressMilestone = currentPhaseMilestones.find((m) => m.status === 'IN_PROGRESS');
    const overallProgress = getOverallProgress();
    const pendingQuests = quests.filter((q) => q.status === 'pending').slice(0, 2);

    const overviewGeneratedAt = reports.overview?.generatedAt ?? reports.overview?.createdAt;

    if (activeProjectId == null) {
        return <Navigate to="/my-projects" replace />;
    }

    return (
        <DashboardLayout activeTab="dashboard" context="project">
            <div className={styles.dashboardInner}>
                <Header
                    title="대시보드 🚀"
                    subtitle="나의 학습 현황과 AI 코칭 분석을 한눈에 확인하세요."
                />

                <div className={styles.gridContainer}>
                    {/* ── 좌측 메인 영역 ── */}
                    <div className={styles.leftColumn}>
                        {/* 1. 프로젝트 로드맵 미리보기 */}
                        <section className={styles.cardSection}>
                            <div className={styles.cardHeader}>
                                <h2 className={styles.sectionTitle}>프로젝트 로드맵 🗺️</h2>
                                <button className={styles.detailBtn} onClick={() => navigate('/roadmap')}>전체 로드맵 보기 &gt;</button>
                            </div>

                            <div className={styles.progressRow}>
                                <span className={styles.progressLabel}>전체 달성률</span>
                                <span className={styles.progressValue}>{overallProgress}%</span>
                            </div>
                            <div className={styles.progressTrackFull}>
                                <div className={styles.progressFillFull} style={{ width: `${overallProgress}%` }} />
                            </div>

                            {currentPhase ? (
                                <div className={styles.currentPhaseCard}>
                                    <div className={styles.phaseCardTop}>
                                        <span className={styles.phaseBadge}>PHASE {currentPhase.phaseOrder} · 진행 중 🔥</span>
                                        <span className={styles.phaseCount}>
                                            {currentPhaseMilestones.filter(m => m.status === 'ACHIEVED').length}/{currentPhaseMilestones.length} 달성
                                        </span>
                                    </div>
                                    <h3 className={styles.phaseName}>{currentPhase.phaseName}</h3>
                                    <p className={styles.phaseOutcome}>{currentPhase.phaseOutcome}</p>
                                    {inProgressMilestone && (
                                        <div className={styles.msHighlight}>
                                            <div className={styles.msDotLive} />
                                            <div>
                                                <span className={styles.msHighlightLabel}>현재 마일스톤</span>
                                                <p className={styles.msHighlightName}>{inProgressMilestone.milestoneName}</p>
                                            </div>
                                            <span className={styles.msBadgeInProgress}>{MILESTONE_STATUS_LABEL.IN_PROGRESS}</span>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <p className={styles.emptyText}>모든 Phase를 완료했습니다! 🎉</p>
                            )}
                        </section>

                        {/* 2. AI 정밀 코칭 리포트 프리뷰 */}
                        <section className={`${styles.cardSection} ${styles.aiReportSection}`}>
                            <div className={styles.reportHeader}>
                                <div className={styles.reportHeaderLeft}>
                                    <div className={styles.aiGlowIcon}>🤖</div>
                                    <div>
                                        <h2 className={styles.sectionTitle}>AI 정밀 코칭 리포트</h2>
                                        <p className={styles.reportDate}>
                                            {overviewGeneratedAt
                                                ? `최근 정밀 분석: ${formatReportDate(overviewGeneratedAt)}`
                                                : '아직 정밀 분석 리포트가 없습니다'}
                                        </p>
                                    </div>
                                </div>
                                <button className={styles.premiumBtn} onClick={() => navigate('/report')}>
                                    전체 리포트 분석
                                </button>
                            </div>

                            {loading ? (
                                <div className={styles.reportPreviewLoading}>
                                    <div className={styles.loaderSmall} />
                                    <span>데이터 불러오는 중...</span>
                                </div>
                            ) : isAnalysisReady === false ? (
                                <div className={styles.reportPreviewAnalyzing}>
                                    <span className={styles.analyzingIcon}>⏳</span>
                                    <div>
                                        <strong>AI가 프로젝트를 분석하고 있습니다</strong>
                                        <p>첫 분석은 최대 2분 정도 소요됩니다. 잠시만 기다려 주세요.</p>
                                    </div>
                                    <button className={styles.refreshBtn} onClick={() => void loadData(activeProjectId!)}>새로고침</button>
                                </div>
                            ) : (
                                <>
                                    <div className={styles.reportHighlightGrid}>
                                        <div className={styles.highlightCard}>
                                            <span className={styles.highlightLabel}>강점</span>
                                            <span className={styles.highlightValue}>
                                                {reports.highlights?.strengths?.[0] ?? '-'}
                                            </span>
                                            {reports.highlights?.strengths?.length ? (
                                                <div className={styles.highlightStatus}>UP ↑</div>
                                            ) : null}
                                        </div>
                                        <div className={styles.highlightCard}>
                                            <span className={styles.highlightLabel}>주의 필요</span>
                                            <span className={styles.highlightValue}>
                                                {reports.highlights?.risks?.[0] ?? '-'}
                                            </span>
                                            {reports.highlights?.risks?.length ? (
                                                <div className={`${styles.highlightStatus} ${styles.warning}`}>CAUTION</div>
                                            ) : null}
                                        </div>
                                        <div className={styles.highlightCard}>
                                            <span className={styles.highlightLabel}>종합 점수</span>
                                            <span className={styles.highlightValue}>
                                                {reports.scorecardOverall?.score != null
                                                    ? `${reports.scorecardOverall.score} / 100`
                                                    : '-'}
                                            </span>
                                            {reports.scorecardOverall?.grade ? (
                                                <div className={styles.highlightStatus}>GRADE {reports.scorecardOverall.grade}</div>
                                            ) : null}
                                        </div>
                                    </div>
                                    <div className={styles.reportSummaryCard}>
                                        <div className={styles.summaryIcon}>💡</div>
                                        <div className={styles.summaryText}>
                                            {reports.overview?.headline || reports.overview?.summary
                                                ? `${reports.overview?.headline ? `"${reports.overview.headline}"` : ''}${
                                                    reports.overview?.summary ? ` ${reports.overview.summary}` : ''
                                                }`
                                                : 'AI 정밀 분석이 완료되면 여기에 코칭 요약이 표시됩니다.'}
                                        </div>
                                    </div>
                                </>
                            )}
                        </section>
                    </div>

                    {/* ── 우측 사이드 영역 ── */}
                    <div className={styles.rightColumn}>
                        {/* 3. 성장 데이터 분석 */}
                        <section className={`${styles.cardSection} ${styles.analysisSection}`}>
                            <div className={styles.cardHeader}>
                                <h2 className={styles.sectionTitle}>성장 데이터 분석 📈</h2>
                            </div>

                            {reports.scorecardCategories.length > 0 ? (
                                <div className={styles.radarWrapper}>
                                    <div className={styles.radarMockup}>
                                        {reports.scorecardCategories.map((cat, i) => (
                                            <div key={cat.key} className={styles.radarChip} style={chipStyle(i, reports.scorecardCategories.length)}>
                                                <span className={styles.chipIcon}>{SCORECARD_KEY_ICON[cat.key] ?? '📊'}</span>
                                                <div>
                                                    <div className={styles.chipLabel}>{cat.label}</div>
                                                    <div className={styles.chipScore}>{cat.score}점</div>
                                                </div>
                                            </div>
                                        ))}

                                        <svg viewBox="0 0 100 100" className={styles.radarSvg}>
                                            {[10, 21, 31, MAX_R].map((r) => (
                                                <polygon key={r} points={radarGridPoints(reports.scorecardCategories.length, r)} className={styles.radarGrid} />
                                            ))}
                                            {reports.scorecardCategories.map((_, i) => {
                                                const a = radarAngle(i, reports.scorecardCategories.length);
                                                return (
                                                    <line key={i} x1={CX} y1={CY}
                                                        x2={CX + MAX_R * Math.cos(a)}
                                                        y2={CY + MAX_R * Math.sin(a)}
                                                        className={styles.radarAxis} />
                                                );
                                            })}
                                            <polygon points={radarValuePoints(reports.scorecardCategories)} className={styles.radarValue} />
                                            {reports.scorecardCategories.map((c, i) => {
                                                const a = radarAngle(i, reports.scorecardCategories.length);
                                                const r = MAX_R * Math.max(0, Math.min(100, c.score ?? 0)) / 100;
                                                return <circle key={i} cx={CX + r * Math.cos(a)} cy={CY + r * Math.sin(a)} r="1.5" className={styles.radarNode} />;
                                            })}
                                        </svg>
                                    </div>
                                </div>
                            ) : (
                                <div className={styles.radarWrapper}>
                                    <p className={styles.emptyText}>AI 분석 완료 후 카테고리별 점수가 표시됩니다.</p>
                                </div>
                            )}

                            <div className={styles.growthInsightBox}>
                                <div className={styles.insightHeader}>
                                    <span className={styles.trendTitle}>카테고리별 점수</span>
                                    {reports.scorecardOverall?.grade
                                        ? <span className={styles.trendUpBadge}>GRADE {reports.scorecardOverall.grade}</span>
                                        : <span className={styles.trendUpBadge}>분석 대기</span>}
                                </div>
                                <div className={styles.trendChartRe}>
                                    {(reports.scorecardCategories.length > 0
                                        ? (() => {
                                            const bestKey = [...reports.scorecardCategories].sort((a, b) => (b.score ?? 0) - (a.score ?? 0))[0]?.key;
                                            return reports.scorecardCategories.map((c) => ({
                                                label: c.label,
                                                val: c.score ?? 0,
                                                active: c.key === bestKey,
                                            }));
                                          })()
                                        : [
                                            { label: '아키텍처', val: 40, active: false },
                                            { label: '코드품질', val: 55, active: false },
                                            { label: '성능', val: 80, active: false },
                                            { label: '테스트', val: 65, active: false },
                                            { label: '신뢰성', val: 90, active: true },
                                          ]
                                    ).map((d, i) => (
                                        <div key={i} className={styles.barGroup}>
                                            <div className={styles.barOuter}>
                                                <div
                                                    className={`${styles.barInner} ${d.active ? styles.barActive : ''}`}
                                                    style={{ height: `${d.val}%` }}
                                                >
                                                    <span className={styles.barValText}>{d.val}</span>
                                                </div>
                                            </div>
                                            <span className={styles.barLabelText}>{d.label}</span>
                                        </div>
                                    ))}
                                </div>
                                {reports.scorecardCategories.length > 0 ? (() => {
                                    const sorted = [...reports.scorecardCategories].sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
                                    const best = sorted[0];
                                    const worst = sorted[sorted.length - 1];
                                    return (
                                        <div className={styles.insightSummary}>
                                            <span className={styles.insightIcon}>✨</span>
                                            <p className={styles.insightText}>
                                                가장 높은 점수: <strong>{best.label}</strong> ({best.score}점) ·{' '}
                                                개선 필요: <strong>{worst.label}</strong> ({worst.score}점)
                                            </p>
                                        </div>
                                    );
                                })() : (
                                    <div className={styles.insightSummary}>
                                        <span className={styles.insightIcon}>✨</span>
                                        <p className={styles.insightText}>
                                            AI 정밀 분석 후 카테고리별 개선 인사이트가 표시됩니다.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* 4. AI 퀘스트 제안 미리보기 */}
                        <section className={styles.cardSection}>
                            <div className={styles.cardHeader}>
                                <h2 className={styles.sectionTitle}>AI 퀘스트 제안 🤖</h2>
                                <button className={styles.detailBtn} onClick={() => navigate('/quest')}>
                                    전체 보기 &gt;
                                </button>
                            </div>
                            <p className={styles.milestoneDesc}>AI가 코드를 분석하고 개선 퀘스트를 제안합니다.</p>

                            {pendingQuests.length > 0 ? (
                                <div className={styles.questPreviewList}>
                                    {pendingQuests.map((q) => {
                                        const days = getDaysUntilExpiry(q);
                                        const isUrgent = days <= 1;
                                        return (
                                            <div key={q.id} className={styles.questPreviewItem}>
                                                <div className={styles.questPreviewTop}>
                                                    <span className={styles.questCategoryIcon}>
                                                        {CATEGORY_ICON[q.category] || '🎯'}
                                                    </span>
                                                    <span className={styles.questCategory}>{q.category}</span>
                                                    <span className={`${styles.questExpiry} ${isUrgent ? styles.questExpiryUrgent : ''}`}>
                                                        D-{days}
                                                    </span>
                                                </div>
                                                <p className={styles.questPreviewTitle}>{q.title}</p>
                                                <span className={styles.questXp}>+{q.xp} XP</span>
                                            </div>
                                        );
                                    })}
                                    <button className={styles.questViewAllBtn} onClick={() => navigate('/quest')}>
                                        모든 퀘스트 확인 →
                                    </button>
                                </div>
                            ) : (
                                <p className={styles.emptyText}>현재 AI 제안 퀘스트가 없습니다.</p>
                            )}
                        </section>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};
