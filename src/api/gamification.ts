import { apiClient } from './client';
import type { QuestResponse, RankingResponse } from './types';

export const gamificationApi = {
    /** 내 경험치 및 랭킹 요약 조회 */
    getMyRank: (options?: any) => apiClient.get<RankingResponse>('/api/v1/gamification/xp', options),

    /** 전체 랭킹 조회 (페이징) */
    getRanking: (page = 1, size = 8, options?: any) =>
        apiClient.get<RankingResponse[]>(`/api/v1/gamification/xp/ranking?page=${page}&size=${size}`, options),

    /** AI 퀘스트 목록 조회 */
    listQuests: (params: {
        projectId: number;
        status?: string;
        page?: number;
        size?: number;
    }, options?: any) => {
        const query = new URLSearchParams();
        query.append('projectId', params.projectId.toString());
        if (params.status) query.append('status', params.status);
        if (params.page) query.append('page', params.page.toString());
        if (params.size) query.append('size', params.size.toString());
        return apiClient.get<QuestResponse[]>(`/api/v1/gamification/quests?${query.toString()}`, options);
    },

    /** AI 퀘스트 수락 */
    acceptQuest: (questId: number, options?: any) =>
        apiClient.post<QuestResponse>(`/api/v1/gamification/quests/${questId}/accept`, {}, options),

    /** AI 퀘스트 거절 */
    declineQuest: (questId: number, options?: any) =>
        apiClient.post<QuestResponse>(`/api/v1/gamification/quests/${questId}/decline`, {}, options),
};
