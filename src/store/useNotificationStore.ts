import { create } from 'zustand';
import { notificationsApi, subscribeNotificationsSse } from '../api/notifications';
import type { NotificationResponse } from '../api/types';

interface NotificationState {
    notifications: NotificationResponse[];
    loaded: boolean;
    unsubscribeSse: (() => void) | null;
    sseConnecting: boolean;

    fetchUnread: () => Promise<void>;
    markRead: (ids: number[]) => Promise<void>;
    initSse: () => Promise<void>;
    clearSse: () => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
    notifications: [],
    loaded: false,
    unsubscribeSse: null,
    sseConnecting: false,

    fetchUnread: async () => {
        try {
            const list = await notificationsApi.listUnread({ silent: true });
            set({ notifications: list, loaded: true });
        } catch {
            // ignore
        }
    },

    markRead: async (ids) => {
        try {
            await notificationsApi.markAsRead(ids);
            set((state) => ({
                notifications: state.notifications.map((n) =>
                    ids.includes(n.id) ? { ...n, read: true } : n
                ),
            }));
        } catch {
            // ignore
        }
    },

    initSse: async () => {
        const state = get();
        if (state.unsubscribeSse || state.sseConnecting) {
            return; // Already initialized
        }

        set({ sseConnecting: true });
        try {
            const unsubscribe = await subscribeNotificationsSse(
                () => {
                    void get().fetchUnread();
                },
                () => {},
            );
            set({ unsubscribeSse: unsubscribe });
        } catch {
            // ignore
        } finally {
            set({ sseConnecting: false });
        }
    },

    clearSse: () => {
        const { unsubscribeSse } = get();
        if (unsubscribeSse) {
            unsubscribeSse();
            set({ unsubscribeSse: null, sseConnecting: false });
            return;
        }

        set({ sseConnecting: false });
    },
}));
