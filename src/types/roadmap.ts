export type PhaseStatus = 'not_started' | 'in_progress' | 'completed';
export type MilestoneStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'ACHIEVED';

export interface Phase {
    id: number;
    phaseOrder: number;
    phaseName: string;
    phaseObjective: string;
    phaseOutcome: string;
    phaseScope: string[];
    exitCriteria: string;
    milestoneIds: number[];
    status: PhaseStatus;
}

export interface Milestone {
    id: number;
    phaseId: number;
    milestoneName: string;
    milestoneIntent: string;
    triggerCondition: string;
    expectedState: string;
    observableEvidence: string[];
    completionRule: string;
    status: MilestoneStatus;
}
