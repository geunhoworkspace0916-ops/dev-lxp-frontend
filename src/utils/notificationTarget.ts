import type { NotificationResponse } from '../api/types';

export interface NotificationTarget {
    path: string;
    projectId: number;
}

export function resolveNotificationTarget(notification: NotificationResponse): NotificationTarget | null {
    const projectId = Number(notification.linkId);

    if (notification.type === 'PROJECT' && Number.isFinite(projectId) && projectId > 0) {
        return {
            path: '/dashboard',
            projectId,
        };
    }

    return null;
}
