import { apiClient } from './client';

export const commonApi = {
    /** 기술 스택 목록 조회 */
    techStacks: () => apiClient.get<string[]>('/api/v1/common/tech-stacks', { silent: true }),

    /** 직무(포지션) 목록 조회 */
    positions: () => apiClient.get<string[]>('/api/v1/common/positions', { silent: true }),

    /** 목표 목록 조회 */
    goals: () => apiClient.get<string[]>('/api/v1/common/goals', { silent: true }),
};
