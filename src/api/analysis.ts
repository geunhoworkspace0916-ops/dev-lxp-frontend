import { apiClient } from './client';
import type {
    ProjectAnalysisOverviewResponse,
    ProjectAnalysisHighlightsResponse,
    ProjectAnalysisAdviceResponse,
    ProjectAnalysisScorecardResponse,
    ProjectRoadMapResponse,
    AnalysisReadyResponse,
} from './types';

export const analysisApi = {
    overview: (projectId: number, version?: string, options?: any) =>
        apiClient.get<ProjectAnalysisOverviewResponse>(`/api/v1/analysis/${projectId}/overview${version ? `?version=${version}` : ''}`, options),
    highlights: (projectId: number, version?: string, options?: any) =>
        apiClient.get<ProjectAnalysisHighlightsResponse>(`/api/v1/analysis/${projectId}/highlights${version ? `?version=${version}` : ''}`, options),
    advice: (projectId: number, version?: string, options?: any) =>
        apiClient.get<ProjectAnalysisAdviceResponse>(`/api/v1/analysis/${projectId}/advice${version ? `?version=${version}` : ''}`, options),
    scorecard: async (projectId: number, version?: string, options?: any) => {
        const res = await apiClient.get<ProjectAnalysisScorecardResponse>(`/api/v1/analysis/${projectId}/scorecard${version ? `?version=${version}` : ''}`, options);
        return res.scorecard;
    },
    roadMap: (projectId: number, options?: any) =>
        apiClient.get<ProjectRoadMapResponse>(`/api/v1/analysis/${projectId}/road-map`, options),
    ready: (projectId: number, options?: any) =>
        apiClient.get<AnalysisReadyResponse>(`/api/v1/analysis/${projectId}/ready`, { silent: true, ...options }),
    listVersions: (projectId: number, options?: any) =>
        apiClient.get<string[]>(`/api/v1/analysis/${projectId}/version`, options),
};
