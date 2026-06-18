import { apiClient, API_BASE_URL } from './client';

export const authApi = {
    logout: () => apiClient.post<void>('/api/v1/auth/logout'),
};

export function githubOAuthUrl(): string {
    return `${API_BASE_URL}/oauth2/authorization/github`;
}
