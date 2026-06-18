import { apiClient } from './client';
import type { FriendResponse, FriendInviteStatusResponse, FriendInviteResponse } from './types';

export const friendsApi = {
    /** 친구 목록 조회 */
    list: (options?: any) => apiClient.get<FriendResponse[]>('/api/v1/friends', options),

    /** 받은 친구 초대 목록 조회 */
    listInvites: (options?: any) => apiClient.get<FriendInviteStatusResponse>('/api/v1/friends/invites', options),

    /** 친구 요청 보내기 */
    request: (friendId: number, options?: any) =>
        apiClient.post<FriendInviteResponse>(`/api/v1/friends/${friendId}/request`, {}, options),

    /** 친구 초대 수락 */
    accept: (inviteId: number, options?: any) =>
        apiClient.post<FriendInviteResponse>(`/api/v1/friends/invites/${inviteId}/accept`, {}, options),

    /** 친구 초대 거절 */
    decline: (inviteId: number, options?: any) =>
        apiClient.post<FriendInviteResponse>(`/api/v1/friends/invites/${inviteId}/decline`, {}, options),

    /** 보낸 친구 초대 취소 */
    cancel: (inviteId: number, options?: any) =>
        apiClient.post<FriendInviteResponse>(`/api/v1/friends/invites/${inviteId}/cancel`, {}, options),
};
