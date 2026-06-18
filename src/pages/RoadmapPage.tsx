import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { Header } from '../components/Header';
import { useRoadmapStore } from '../store/useRoadmapStore';
import { useActiveProjectStore } from '../store/useActiveProjectStore';
import type { Phase, Milestone, MilestoneStatus } from '../types/roadmap';
import styles from './RoadmapPage.module.css';

// ─── 헬퍼 ───────────────────────────────────────────
const STATUS_LABEL: Record<MilestoneStatus, string> = {
    ACHIEVED: '달성 ✅',
    IN_PROGRESS: '진행 중 🔥',
    NOT_STARTED: '미시작',
};

const PHASE_STATUS_LABEL: Record<string, string> = {
    in_progress: '진행 중 🔥',
    completed: '완료 ✅',
    not_started: '미시작',
};

// ─── Milestone Detail Modal ───────────────────────────
interface MilestoneModalProps {
    milestone: Milestone;
    onClose: () => void;
}

const MilestoneModal: React.FC<MilestoneModalProps> = ({ milestone, onClose }) => {
    return createPortal(
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <button className={styles.modalClose} onClick={onClose}>×</button>

                <div className={styles.modalHeader}>
                    <span className={`${styles.msBadge} ${styles[milestone.status]}`}>
                        {STATUS_LABEL[milestone.status]}
                    </span>
                    <h2 className={styles.modalTitle}>{milestone.milestoneName}</h2>
                </div>

                <div className={styles.modalBody}>
                    <div className={styles.modalField}>
                        <label>🎯 목적</label>
                        <p>{milestone.milestoneIntent}</p>
                    </div>
                    <div className={styles.modalField}>
                        <label>⚡ 트리거 조건</label>
                        <p>{milestone.triggerCondition}</p>
                    </div>
                    <div className={styles.modalField}>
                        <label>🏁 달성 상태 정의</label>
                        <p>{milestone.expectedState}</p>
                    </div>
                    <div className={styles.modalField}>
                        <label>🔍 관찰 가능한 증거</label>
                        <ul className={styles.evidenceList}>
                            {milestone.observableEvidence.map((e, i) => (
                                <li key={i}>{e}</li>
                            ))}
                        </ul>
                    </div>
                    <div className={styles.modalField}>
                        <label>📋 완료 규칙</label>
                        <p>{milestone.completionRule}</p>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};

// ─── Phase Accordion Card ─────────────────────────────
interface PhaseCardProps {
    phase: Phase;
    milestones: Milestone[];
    isOpen: boolean;
    onToggle: () => void;
    onMilestoneClick: (ms: Milestone) => void;
}

const PhaseCard: React.FC<PhaseCardProps> = ({ phase, milestones, isOpen, onToggle, onMilestoneClick }) => {

    const achieved = milestones.filter((m) => m.status === 'ACHIEVED').length;
    const phaseProgress = milestones.length > 0 ? Math.round((achieved / milestones.length) * 100) : 0;

    return (
        <div className={`${styles.phaseCard} ${styles[phase.status]}`}>
            {/* Phase Header */}
            <div className={styles.phaseHeader} onClick={onToggle}>
                <div className={styles.phaseHeaderLeft}>
                    <span className={styles.phaseOrder}>PHASE {phase.phaseOrder}</span>
                    <div>
                        <h3 className={styles.phaseName}>{phase.phaseName}</h3>
                        <p className={styles.phaseObjective}>{phase.phaseObjective}</p>
                    </div>
                </div>
                <div className={styles.phaseHeaderRight}>
                    <span className={`${styles.phaseStatusBadge} ${styles[phase.status]}`}>
                        {PHASE_STATUS_LABEL[phase.status]}
                    </span>
                    <span className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}>▼</span>
                </div>
            </div>

            {/* Phase Progress Bar */}
            <div className={styles.phaseProgressBar}>
                <div className={styles.phaseProgressFill} style={{ width: `${phaseProgress}%` }} />
            </div>

            {/* Accordion Body */}
            <div className={`${styles.phaseBody} ${isOpen ? styles.phaseBodyOpen : ''}`}>
                {/* Phase Meta */}
                <div className={styles.phaseMeta}>
                    <div className={styles.metaItem}>
                        <span className={styles.metaLabel}>📦 종료 조건</span>
                        <span className={styles.metaValue}>{phase.exitCriteria}</span>
                    </div>
                    <div className={styles.metaItem}>
                        <span className={styles.metaLabel}>🏁 달성 결과</span>
                        <span className={styles.metaValue}>{phase.phaseOutcome}</span>
                    </div>
                    <div className={styles.metaItem}>
                        <span className={styles.metaLabel}>🗂️ 범위</span>
                        <div className={styles.scopeTags}>
                            {phase.phaseScope.map((s, i) => (
                                <span key={i} className={styles.scopeTag}>{s}</span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Milestone List */}
                <div className={styles.milestoneList}>
                    <div className={styles.milestoneListHeader}>
                        <span>마일스톤 ({achieved}/{milestones.length} 달성)</span>
                    </div>
                    {milestones.map((ms) => (
                        <div
                            key={ms.id}
                            className={`${styles.milestoneRow} ${styles[ms.status]}`}
                            onClick={() => onMilestoneClick(ms)}
                        >
                            <div className={styles.msLeft}>
                                <div className={`${styles.msDot} ${styles[ms.status]}`} />
                                <span className={styles.msName}>{ms.milestoneName}</span>
                            </div>
                            <span className={`${styles.msBadge} ${styles[ms.status]}`}>
                                {STATUS_LABEL[ms.status]}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

// ─── Main Page ────────────────────────────────────────
export const RoadmapPage: React.FC = () => {
    const { phases, getMilestonesByPhase, getOverallProgress, fetchRoadmap } = useRoadmapStore();
    const activeProjectId = useActiveProjectStore((s) => s.activeProjectId);
    const [openPhaseId, setOpenPhaseId] = useState<number | null>(null);
    const [selectedMs, setSelectedMs] = useState<Milestone | null>(null);

    useEffect(() => {
        if (activeProjectId != null) void fetchRoadmap(activeProjectId);
    }, [activeProjectId, fetchRoadmap]);

    // 로드된 후에 기본으로 in_progress phase 열어주기
    useEffect(() => {
        if (openPhaseId == null && phases.length > 0) {
            const init = phases.find((p) => p.status === 'in_progress')?.id ?? phases[0]?.id ?? null;
            setOpenPhaseId(init);
        }
    }, [phases, openPhaseId]);

    const progress = getOverallProgress();

    return (
        <DashboardLayout activeTab="roadmap" context="project">
            <div className={styles.container}>
                <Header
                    title="프로젝트 로드맵 🗺️"
                    subtitle="Phase별 목표와 Milestone을 통해 프로젝트의 성장 경로를 확인하세요."
                />

                {/* 전체 진행률 */}
                <section className={styles.overallSection}>
                    <div className={styles.overallHeader}>
                        <span className={styles.overallLabel}>📊 전체 마일스톤 달성률</span>
                        <span className={styles.overallPercent}>{progress}%</span>
                    </div>
                    <div className={styles.overallTrack}>
                        <div className={styles.overallFill} style={{ width: `${progress}%` }} />
                    </div>
                    <p className={styles.overallDesc}>
                        전체 {phases.reduce((sum, p) => sum + p.milestoneIds.length, 0)}개 마일스톤 중{' '}
                        {phases
                            .flatMap((p) => getMilestonesByPhase(p.id))
                            .filter((m) => m.status === 'ACHIEVED').length}
                        개 달성
                    </p>
                </section>

                {/* Phase Accordion List */}
                <section className={styles.phaseList}>
                    {phases.map((phase) => (
                        <PhaseCard
                            key={phase.id}
                            phase={phase}
                            milestones={getMilestonesByPhase(phase.id)}
                            isOpen={openPhaseId === phase.id}
                            onMilestoneClick={setSelectedMs}
                            onToggle={() =>
                                setOpenPhaseId(openPhaseId === phase.id ? null : phase.id)
                            }
                        />
                    ))}
                </section>

                {/* Milestone Detail Modal (Rendered via Portal at body level) */}
                {selectedMs && (
                    <MilestoneModal milestone={selectedMs} onClose={() => setSelectedMs(null)} />
                )}
            </div>
        </DashboardLayout>
    );
};
