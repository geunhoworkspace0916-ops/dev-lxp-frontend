import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { Header } from '../components/Header';
import { notificationsApi } from '../api/notifications';
import type { NotificationResponse } from '../api/types';
import { useActiveProjectStore } from '../store/useActiveProjectStore';
import { useNotificationStore } from '../store/useNotificationStore';
import { resolveNotificationTarget } from '../utils/notificationTarget';
import styles from './NotificationsPage.module.css';

const PAGE_SIZE = 20;

function formatTimestamp(value: string): string {
    if (!value) return '';

    return new Intl.DateTimeFormat('ko-KR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(value));
}

export const NotificationsPage: React.FC = () => {
    const navigate = useNavigate();
    const markRead = useNotificationStore((state) => state.markRead);
    const fetchUnread = useNotificationStore((state) => state.fetchUnread);
    const setActiveProjectId = useActiveProjectStore((state) => state.setActiveProjectId);

    const [items, setItems] = useState<NotificationResponse[]>([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);

    const loadPage = async (nextPage: number, append: boolean) => {
        if (append) {
            setLoadingMore(true);
        } else {
            setLoading(true);
        }

        try {
            const response = await notificationsApi.list(nextPage, PAGE_SIZE);
            const unreadIds = response.filter((item) => !item.read).map((item) => item.id);

            if (unreadIds.length > 0) {
                await markRead(unreadIds);
            }

            const normalized = response.map((item) => (
                unreadIds.includes(item.id) ? { ...item, read: true } : item
            ));

            setItems((prev) => {
                if (!append) {
                    return normalized;
                }

                const merged = [...prev];
                normalized.forEach((item) => {
                    if (!merged.some((existing) => existing.id === item.id)) {
                        merged.push(item);
                    }
                });
                return merged;
            });
            setPage(nextPage);
            setHasMore(response.length === PAGE_SIZE);
            void fetchUnread();
        } catch {
            if (!append) {
                setItems([]);
            }
            setHasMore(false);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    };

    useEffect(() => {
        void loadPage(1, false);
    }, []);

    const handleNotificationClick = async (notification: NotificationResponse) => {
        const unreadIds = notification.read ? [] : [notification.id];
        if (unreadIds.length > 0) {
            await markRead(unreadIds);
            setItems((prev) => prev.map((item) => (
                unreadIds.includes(item.id) ? { ...item, read: true } : item
            )));
            void fetchUnread();
        }

        const target = resolveNotificationTarget(notification);
        if (!target) {
            return;
        }

        setActiveProjectId(target.projectId);
        navigate(target.path);
    };

    return (
        <DashboardLayout activeTab="notifications" context="global">
            <div className={styles.pageInner}>
                <Header
                    title="알림 전체 목록"
                    subtitle="최근 활동과 초대, 시스템 안내를 한곳에서 확인합니다."
                    extraControls={
                        <>
                            <button className={styles.secondaryBtn} onClick={() => navigate(-1)}>
                                이전으로
                            </button>
                            <button className={styles.primaryBtn} onClick={() => void loadPage(1, false)}>
                                새로고침
                            </button>
                        </>
                    }
                />

                <section className={styles.panel}>
                    {loading ? (
                        <p className={styles.stateMessage}>알림을 불러오는 중입니다.</p>
                    ) : items.length === 0 ? (
                        <p className={styles.stateMessage}>표시할 알림이 없습니다.</p>
                    ) : (
                        <>
                            <div className={styles.list}>
                                {items.map((item) => (
                                    <article
                                        key={item.id}
                                        className={`${styles.card} ${item.read ? '' : styles.cardUnread}`}
                                        onClick={() => void handleNotificationClick(item)}
                                    >
                                        <div className={styles.cardMeta}>
                                            <span className={styles.typeBadge}>{item.type}</span>
                                            <span className={styles.dateText}>{formatTimestamp(item.createdAt)}</span>
                                        </div>
                                        <p className={styles.message}>{item.message}</p>
                                        {item.linkId !== undefined && item.linkId !== null && (
                                            <p className={styles.linkMeta}>관련 ID: {String(item.linkId)}</p>
                                        )}
                                    </article>
                                ))}
                            </div>

                            {hasMore && (
                                <div className={styles.loadMoreRow}>
                                    <button
                                        type="button"
                                        className={styles.secondaryBtn}
                                        onClick={() => void loadPage(page + 1, true)}
                                        disabled={loadingMore}
                                    >
                                        {loadingMore ? '불러오는 중...' : '더 불러오기'}
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </section>
            </div>
        </DashboardLayout>
    );
};
