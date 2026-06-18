import { create } from 'zustand';
import type { Phase, Milestone } from '../types/roadmap';
import { analysisApi } from '../api/analysis';
import type {
    ProjectMilestoneDto,
    ProjectPhaseDto,
} from '../api/types';

function phaseFrom(dto: ProjectPhaseDto): Phase {
    return {
        id: dto.id,
        phaseOrder: dto.phaseOrder,
        phaseName: dto.phaseName,
        phaseObjective: dto.phaseObjective,
        phaseOutcome: dto.phaseOutcome,
        phaseScope: dto.phaseScope ?? [],
        exitCriteria: dto.exitCriteria,
        milestoneIds: dto.milestoneIds ?? [],
        status: (dto.status as Phase['status']) ?? 'not_started',
    };
}

function milestoneFrom(dto: ProjectMilestoneDto): Milestone {
    return {
        id: dto.id,
        phaseId: dto.phaseId,
        milestoneName: dto.milestoneName,
        milestoneIntent: dto.milestoneIntent,
        triggerCondition: dto.triggerCondition,
        expectedState: dto.expectedState,
        observableEvidence: dto.observableEvidence ?? [],
        completionRule: dto.completionRule,
        status: (dto.status as Milestone['status']) ?? 'NOT_STARTED',
    };
}

interface RoadmapState {
    phases: Phase[];
    milestones: Milestone[];
    overallProgress: number;
    loaded: boolean;

    fetchRoadmap: (projectId: number, options?: any) => Promise<void>;
    getMilestonesByPhase: (phaseId: number) => Milestone[];
    getCurrentPhase: () => Phase | undefined;
    getOverallProgress: () => number;
}

export const useRoadmapStore = create<RoadmapState>((set, get) => ({
    phases: [],
    milestones: [],
    overallProgress: 0,
    loaded: false,

    fetchRoadmap: async (projectId, options?: any) => {
        const res = await analysisApi.roadMap(projectId, { silent: true, ...options });
        set({
            phases: (res.phases ?? []).map(phaseFrom),
            milestones: (res.milestones ?? []).map(milestoneFrom),
            overallProgress: res.overallProgress ?? 0,
            loaded: true,
        });
    },

    getMilestonesByPhase: (phaseId) => get().milestones.filter((m) => m.phaseId === phaseId),
    getCurrentPhase: () => get().phases.find((p) => p.status === 'in_progress'),
    getOverallProgress: () => {
        const state = get();
        if (state.overallProgress > 0 || state.milestones.length === 0) return state.overallProgress;
        const achieved = state.milestones.filter((m) => m.status === 'ACHIEVED').length;
        return Math.round((achieved / state.milestones.length) * 100);
    },
}));
