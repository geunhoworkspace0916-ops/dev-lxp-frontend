import { useAuthStore } from '../store/useAuthStore';
import { apiClient, API_BASE_URL } from './client';
import type { NotificationResponse, MarkNotificationsReadRequest } from './types';

export const notificationsApi = {
    /** 알림 목록 조회 (페이징) */
    list: (page = 1, size = 20, options?: any) =>
        apiClient.get<NotificationResponse[]>(`/api/v1/notification?page=${page}&size=${size}`, options),

    /** 읽지 않은 알림 목록 조회 */
    listUnread: (options?: any) =>
        apiClient.get<NotificationResponse[]>('/api/v1/notification/unread', options),

    /** 알림 읽음 처리 */
    markAsRead: (ids: number[], options?: any) =>
        apiClient.patch<void>('/api/v1/notification', { ids } as MarkNotificationsReadRequest, options),

    /** SSE 구독 URL 반환 (직접 EventSource 사용 필요) */
    getSSESubscribeUrl: (accessToken: string) =>
        `${API_BASE_URL}/api/v1/notification/sse/subscribe?token=${encodeURIComponent(accessToken)}`,
};

/**
 * 실시간 알림 구독을 위한 EventSource 헬퍼
 */
export async function subscribeNotificationsSse(
    onMessage: (data: any) => void,
    onError: (e: any) => void,
) {
    let accessToken = useAuthStore.getState().accessToken;
    if (!accessToken) {
        const reissued = await useAuthStore.getState().reissue();
        if (!reissued) {
            throw new Error('Unable to acquire an access token for notification SSE.');
        }
        accessToken = useAuthStore.getState().accessToken;
    }

    if (!accessToken) {
        throw new Error('Missing access token for notification SSE.');
    }

    const url = notificationsApi.getSSESubscribeUrl(accessToken);
    const eventSource = new EventSource(url, { withCredentials: true });

    eventSource.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);
            onMessage(data);
        } catch {
            onMessage(event.data);
        }
    };

    eventSource.onerror = (err) => {
        onError(err);
    };

    return () => {
        eventSource.close();
    };
}
