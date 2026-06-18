// 현재 선택된 프로젝트 ID를 공유하는 간단한 스토어.
// 로드맵/분석/퀘스트 등 projectId 를 요구하는 페이지가 공통으로 참조.

import { create } from 'zustand';

const STORAGE_KEY = 'activeProjectId';

function loadInitial(): number | null {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const n = Number(raw);
        return Number.isFinite(n) ? n : null;
    } catch {
        return null;
    }
}

interface ActiveProjectState {
    activeProjectId: number | null;
    setActiveProjectId: (id: number | null) => void;
}

export const useActiveProjectStore = create<ActiveProjectState>((set) => ({
    activeProjectId: loadInitial(),
    setActiveProjectId: (id) => {
        try {
            if (id == null) localStorage.removeItem(STORAGE_KEY);
            else localStorage.setItem(STORAGE_KEY, String(id));
        } catch {
            // ignore
        }
        set({ activeProjectId: id });
    },
}));
