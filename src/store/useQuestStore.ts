import { create } from 'zustand';
import type { Quest, QuestStatus } from '../types/quest';
import { gamificationApi } from '../api/gamification';
import { mapQuest } from '../api/mappers';
import type { QuestResponse } from '../api/types';

interface QuestState {
    quests: Quest[];
    loaded: boolean;

    fetchQuests: (projectId: number, status?: string, options?: any) => Promise<void>;
    acceptQuest: (id: Quest['id']) => Promise<void>;
    declineQuest: (id: Quest['id']) => Promise<void>;
    getPendingQuests: () => Quest[];
    getAcceptedQuests: () => Quest[];
    getCompletedQuests: () => Quest[];
    isExpired: (quest: Quest) => boolean;
    getDaysUntilExpiry: (quest: Quest) => number;
}

function mergeQuestUpdate(current: Quest, updated: QuestResponse | undefined, nextStatus: QuestStatus): Quest {
    if (!updated) {
        return { ...current, status: nextStatus };
    }

    return {
        ...current,
        ...mapQuest(updated),
        status: nextStatus,
    };
}

export const useQuestStore = create<QuestState>((set, get) => ({
    quests: [],
    loaded: false,

    fetchQuests: async (projectId, status, options?: any) => {
        const res = await gamificationApi.listQuests(status ? { projectId, status } : { projectId }, { silent: true, ...options });
        set({ quests: res.map(mapQuest), loaded: true });
    },

    acceptQuest: async (id) => {
        const questId = String(id);

        // ① 즉시 UI 반영 (Optimistic Update)
        set((state) => ({
            quests: state.quests.map((q) =>
                q.id === questId ? { ...q, status: 'accepted' as QuestStatus } : q
            ),
        }));

        try {
            const updated = await gamificationApi.acceptQuest(Number(questId));
            // ② 서버 응답으로 최종 동기화
            if (updated) {
                set((state) => ({
                    quests: state.quests.map((q) =>
                        q.id === questId ? mergeQuestUpdate(q, updated, 'accepted') : q
                    ),
                }));
            }
        } catch (err) {
            // ③ 실패 시 되돌리기
            set((state) => ({
                quests: state.quests.map((q) =>
                    q.id === questId ? { ...q, status: 'pending' as QuestStatus } : q
                ),
            }));
            throw err;
        }
    },

    declineQuest: async (id) => {
        const questId = String(id);

        // ① 즉시 UI 반영 (Optimistic Update)
        set((state) => ({
            quests: state.quests.map((q) =>
                q.id === questId ? { ...q, status: 'declined' as QuestStatus } : q
            ),
        }));

        try {
            const updated = await gamificationApi.declineQuest(Number(questId));
            if (updated) {
                set((state) => ({
                    quests: state.quests.map((q) =>
                        q.id === questId ? mergeQuestUpdate(q, updated, 'declined') : q
                    ),
                }));
            }
        } catch (err) {
            // 실패 시 되돌리기
            set((state) => ({
                quests: state.quests.map((q) =>
                    q.id === questId ? { ...q, status: 'pending' as QuestStatus } : q
                ),
            }));
            throw err;
        }
    },

    getPendingQuests: () => get().quests.filter((q) => q.status === 'pending'),
    getAcceptedQuests: () => get().quests.filter((q) => q.status === 'accepted'),
    getCompletedQuests: () => get().quests.filter((q) => q.status === 'completed'),

    isExpired: (quest) => new Date(quest.expiresAt) < new Date(),

    getDaysUntilExpiry: (quest) => {
        const diff = new Date(quest.expiresAt).getTime() - Date.now();
        return Math.ceil(diff / (1000 * 60 * 60 * 24));
    },
}));
