import { create } from 'zustand';
import { projectsApi } from '../api/projects';
import type { ProjectCreateRequest, ProjectThumbnailResponse } from '../api/types';

export interface Project {
    id: string;
    type: 'personal' | 'team';
    name: string;
    role: string;
    stacks: string[];
    description: string;
    goal?: string;
    startDate: string;
    endDate: string;
    githubRepo?: string;
    githubBranch?: string;
    teamMembers?: string[];
}

function fromDto(dto: ProjectThumbnailResponse): Project {
    const type: 'personal' | 'team' =
        (dto.type === 'team' || dto.type === 'personal') ? dto.type : ((dto.teamMembers?.length ?? 0) > 0 ? 'team' : 'personal');
    return {
        id: String(dto.id ?? dto.projectId),
        type,
        name: dto.name ?? dto.title ?? '',
        role: dto.role ?? '',
        stacks: dto.stacks ?? dto.techStack ?? [],
        description: dto.description ?? '',
        startDate: (dto.startDate ?? '').slice(0, 10),
        endDate: (dto.endDate ?? '').slice(0, 10),
        githubRepo: dto.githubRepo,
        githubBranch: dto.githubBranch,
        teamMembers: dto.teamMembers ?? [],
    };
}

interface ProjectState {
    projects: Project[];
    loaded: boolean;

    fetchProjects: () => Promise<void>;
    createProject: (req: ProjectCreateRequest) => Promise<void>;
    removeProject: (id: string) => Promise<void>;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
    projects: [],
    loaded: false,

    fetchProjects: async () => {
        const list = await projectsApi.list();
        set({ projects: list.map(fromDto), loaded: true });
    },

    createProject: async (req) => {
        await projectsApi.create(req);
        // 생성 후 전체 목록 재조회가 일관성 유지에 간편
        await get().fetchProjects();
    },

    removeProject: async (id) => {
        await projectsApi.remove(Number(id));
        set((state) => ({ projects: state.projects.filter((p) => p.id !== id) }));
    },
}));
