import { apiClient } from './client';
import type {
    InstallationsAvailableResponse,
    RepositoryBranchesResponse,
    RepositoryResponse,
} from './types';

type ApiGetOptions = Parameters<typeof apiClient.get>[1];

export const githubApi = {
    installationsAvailable: (returnTo = '/install-app', options?: ApiGetOptions) =>
        apiClient.get<InstallationsAvailableResponse>(
            `/api/v1/github/installations/available?returnTo=${encodeURIComponent(returnTo)}`,
            options,
        ),
    // 저장소/브랜치 조회는 설치 전이면 404가 날 수 있어 alert 대신 조용히 실패 → 호출부에서 UI 로 처리
    repositories: (options?: ApiGetOptions) =>
        apiClient.get<RepositoryResponse[]>('/api/v1/github/repositories', { silent: true, ...options }),
    branches: (repositoryId: number, options?: ApiGetOptions) =>
        apiClient.get<RepositoryBranchesResponse>(`/api/v1/github/repositories/${repositoryId}/branches`, { silent: true, ...options }),
};
