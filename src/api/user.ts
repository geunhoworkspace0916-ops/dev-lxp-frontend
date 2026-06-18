import { apiClient } from './client';
import type {
    MyInfoResponse,
    UserProfileThumbnail,
    UserProfileUpdateRequest,
    UpdateUserInfoResponse,
} from './types';

export const userApi = {
    getMyInfo: (options?: any) => apiClient.get<MyInfoResponse>('/api/v1/users/me', options),
    updateProfile: (request: UserProfileUpdateRequest, options?: any) =>
        apiClient.patch<UpdateUserInfoResponse>('/api/v1/users/me', request, options),
    searchByServiceNickname: (serviceNickname: string, page = 1, size = 10, options?: any) =>
        apiClient.get<UserProfileThumbnail[]>(
            `/api/v1/users/search?serviceNickname=${encodeURIComponent(serviceNickname)}&page=${page}&size=${size}`,
            options,
        ),
};
