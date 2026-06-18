import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ThemeToggle } from './ThemeToggle';
import { UserProfile } from './UserProfile';
import { useSocialStore } from '../store/useSocialStore';
import { useNotificationStore } from '../store/useNotificationStore';
import { useActiveProjectStore } from '../store/useActiveProjectStore';
import { resolveNotificationTarget } from '../utils/notificationTarget';
import styles from './Header.module.css';

interface HeaderProps {
    title: React.ReactNode;
    subtitle?: string;
    extraControls?: React.ReactNode;
}

function formatRelativeTime(isoString: string): string {
    const diff = Date.now() - new Date(isoString).getTime();
    const minutes = Math.floor(diff / 60000);

    if (minutes < 1) return '방금 전';
    if (minutes < 60) return `${minutes}분 전`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}시간 전`;

    return `${Math.floor(hours / 24)}일 전`;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle, extraControls }) => {
    const navigate = useNavigate();
    const { toggleDrawer, invites, friendReceivedInvites } = useSocialStore();
    const notifications = useNotificationStore((state) => state.notifications);
    const markRead = useNotificationStore((state) => state.markRead);
    const setActiveProjectId = useActiveProjectStore((state) => state.setActiveProjectId);

    const [notifOpen, setNotifOpen] = useState(false);
    const bellRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleOutsideClick = (event: MouseEvent) => {
            if (bellRef.current && !bellRef.current.contains(event.target as Node)) {
                setNotifOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, []);

    const handleBellClick = async () => {
        const opening = !notifOpen;
        setNotifOpen(opening);

        if (opening) {
            const unreadIds = notifications.filter((notification) => !notification.read).map((notification) => notification.id);
            if (unreadIds.length > 0) {
                void markRead(unreadIds);
            }
        }
    };

    const unreadCount = notifications.filter((notification) => !notification.read).length;
    const socialInviteCount = invites.length + friendReceivedInvites.length;

    const openNotificationTarget = async (notificationId: number) => {
        const notification = notifications.find((item) => item.id === notificationId);
        if (!notification) {
            return;
        }

        const target = resolveNotificationTarget(notification);
        const unreadIds = notification.read ? [] : [notification.id];

        if (unreadIds.length > 0) {
            await markRead(unreadIds);
        }

        if (!target) {
            return;
        }

        setActiveProjectId(target.projectId);
        setNotifOpen(false);
        navigate(target.path);
    };

    return (
        <header className={styles.header}>
            <div className={styles.headerTitle}>
                {typeof title === 'string' ? <h1>{title}</h1> : title}
                {subtitle && <p>{subtitle}</p>}
            </div>

            <div className={styles.headerControls}>
                <ThemeToggle className={styles.headerThemeToggle} />

                <div className={styles.bellWrapper} ref={bellRef}>
                    <button className={styles.bellBtn} onClick={() => void handleBellClick()} title="알림">
                        <span className={styles.socialIcon}>!</span>
                        {unreadCount > 0 && <span className={styles.notifBadge}>{unreadCount}</span>}
                    </button>

                    {notifOpen && (
                        <div className={styles.notifDropdown}>
                            <div className={styles.notifDropdownHeader}>알림</div>
                            {notifications.length === 0 ? (
                                <div className={styles.notifEmpty}>새 알림이 없습니다.</div>
                            ) : (
                                <ul className={styles.notifList}>
                                    {notifications.slice(0, 5).map((notification) => (
                                        <li
                                            key={notification.id}
                                            className={`${styles.notifItem} ${!notification.read ? styles.notifUnread : ''}`}
                                            onClick={() => void openNotificationTarget(notification.id)}
                                        >
                                            <p className={styles.notifMessage}>{notification.message}</p>
                                            <span className={styles.notifTime}>
                                                {notification.createdAt ? formatRelativeTime(notification.createdAt) : ''}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            <button
                                type="button"
                                className={styles.notifFooterBtn}
                                onClick={() => {
                                    setNotifOpen(false);
                                    navigate('/notifications');
                                }}
                            >
                                전체 보기
                            </button>
                        </div>
                    )}
                </div>

                <button className={styles.socialBtn} onClick={toggleDrawer} title="소셜">
                    <span className={styles.socialIcon}>+</span>
                    {socialInviteCount > 0 && <span className={styles.notifBadge}>{socialInviteCount}</span>}
                </button>

                {extraControls}
                <UserProfile />
            </div>
        </header>
    );
};
