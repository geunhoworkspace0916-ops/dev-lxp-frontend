import { apiClient } from './client';
import type {
    ProjectCreateRequest,
    ProjectCreateResponse,
    ProjectSettingResponse,
    ProjectThumbnailResponse,
    ProjectInviteStatusResponse,
    ProjectInviteRequest,
    ProjectInviteResponse,
    ProjectInviteResponseRequest,
} from './types';

export const projectsApi = {
    /** 내 프로젝트 목록 조회 */
    list: (options?: any) => apiClient.get<ProjectThumbnailResponse[]>('/api/v1/projects', options),

    /** 프로젝트 생성 */
    create: (body: ProjectCreateRequest, options?: any) =>
        apiClient.post<ProjectCreateResponse>('/api/v1/projects', body, options),

    /** 프로젝트 설정(GitHub 연동) 조회 */
    getSetting: (projectId: number, options?: any) =>
        apiClient.get<ProjectSettingResponse>(`/api/v1/projects/${projectId}/setting`, options),

    /** 프로젝트 삭제 */
    remove: (projectId: number, options?: any) =>
        apiClient.delete<void>(`/api/v1/projects/${projectId}`, options),

    /** 프로젝트 멤버 초대 */
    inviteMembers: (body: ProjectInviteRequest, options?: any) =>
        apiClient.post<ProjectInviteResponse[]>('/api/v1/projects/members', body, options),

    /** 프로젝트 초대 응답 (수락/거절) */
    respondInvite: (body: ProjectInviteResponseRequest, options?: any) =>
        apiClient.patch<ProjectInviteResponse>('/api/v1/projects/member', body, options),

    /** 내가 받은 프로젝트 초대 목록 조회 */
    listMyInvites: (options?: any) =>
        apiClient.get<ProjectInviteStatusResponse[]>('/api/v1/projects/member', options),
};
