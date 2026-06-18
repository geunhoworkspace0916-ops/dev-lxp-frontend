import { apiClient } from './client';
import type { LearningRecommendationResponse } from './types';

export const libraryApi = {
    recommendations: (projectId: number) =>
        apiClient.get<LearningRecommendationResponse[]>(`/api/v1/library/projects/${projectId}/recommendations`),
};
