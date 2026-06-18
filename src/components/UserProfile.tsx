import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '../store/useUserStore';
import { useAuthStore } from '../store/useAuthStore';
import { authApi } from '../api/auth';
import styles from './UserProfile.module.css';

interface UserProfileProps {
    customBorder?: string;
    customGlow?: string;
    customEmblem?: string;
}

export const UserProfile: React.FC<UserProfileProps> = ({
    customBorder,
    customGlow,
    customEmblem,
}) => {
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const {
        nickname,
        level: userLevel,
        xp,
        maxXp,
        topPercentage,
        profileImageUrl,
        loaded,
        fetchMe,
    } = useUserStore();

    const clearTokens = useAuthStore((s) => s.clearTokens);

    useEffect(() => {
        if (!loaded) void fetchMe();
    }, [loaded, fetchMe]);

    const displayName = nickname || '사용자';
    const xpPercentage = maxXp > 0 ? (xp / maxXp) * 100 : 0;

    const handleLogout = async () => {
        try {
            await authApi.logout();
        } catch {
            // 이미 만료되었거나 네트워크 오류여도 강제 로그아웃 진행
        }
        useUserStore.getState().reset();
        clearTokens();
        navigate('/login');
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const customStyles: React.CSSProperties = {};
    if (customBorder) {
        customStyles.border = `2px solid ${customBorder}`;
    } else {
        const getLevelColor = (level: number) => {
            if (level >= 30) return '#6366f1';
            if (level >= 20) return '#10b981';
            if (level >= 10) return '#3b82f6';
            return '#94a3b8';
        };
        customStyles.border = `2px solid ${getLevelColor(userLevel)}`;
    }

    if (customGlow) {
        customStyles.boxShadow = `0 8px 32px ${customGlow}`;
        customStyles.borderColor = 'rgba(255,255,255,0.1)';
    }

    return (
        <div className={styles.container} ref={menuRef}>
            <div
                className={styles.userProfile}
                style={customStyles}
                onClick={() => setIsOpen(!isOpen)}
                title="프로필 및 계정"
            >
                <div className={styles.avatar}>
                    {profileImageUrl ? (
                        <img src={profileImageUrl} alt={displayName} className={styles.avatarImage} />
                    ) : (
                        displayName.charAt(0)
                    )}
                </div>
                <div className={styles.userInfo}>
                    <div className={styles.nameRow}>
                        <span className={styles.userName}>{displayName}</span>
                        {customEmblem && <span className={styles.emblem}>{customEmblem}</span>}
                        <span className={styles.levelBadge} style={{ background: 'var(--glass-surface-main)' }}>Lv. {userLevel}</span>
                        <span className={styles.levelBadge} style={{ background: 'rgba(99, 102, 241, 0.2)', color: 'var(--accent-color)' }}>
                            상위 {topPercentage}%
                        </span>
                    </div>
                    <div className={styles.xpBox}>
                        <div className={styles.xpGauge}>
                            <div className={styles.xpFill} style={{ width: `${xpPercentage}%` }}>
                                <div className={styles.xpShimmer}></div>
                            </div>
                        </div>
                        <small className={styles.xpText}>{xp.toLocaleString()} / {maxXp.toLocaleString()} XP</small>
                    </div>
                </div>
                <span className={`${styles.chevron} ${isOpen ? styles.chevronUp : ''}`}>▾</span>
            </div>

            {isOpen && (
                <div className={`${styles.dropdown} animate-fade-in`}>
                    <button className={styles.menuItem} onClick={() => { navigate('/settings'); setIsOpen(false); }}>
                        <span className={styles.menuIcon}>⚙️</span> 프로필 및 목표 설정
                    </button>
                    <div className={styles.divider}></div>
                    <button className={`${styles.menuItem} ${styles.logoutBtn}`} onClick={handleLogout}>
                        <span className={styles.menuIcon}>🔓</span> 로그아웃
                    </button>
                </div>
            )}
        </div>
    );
};
