import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Header } from '../components/Header';
import { gamificationApi } from '../api/gamification';
import { useUserStore } from '../store/useUserStore';
import type { RankingResponse } from '../api/types';
import styles from './RankingPage.module.css';

// ─── 레벨별 배지 색상 ────────────────────────────────────
function getLevelColor(level: number): string {
    if (level >= 50) return 'legendary';
    if (level >= 30) return 'diamond';
    if (level >= 20) return 'platinum';
    if (level >= 10) return 'gold';
    if (level >= 5)  return 'silver';
    return 'bronze';
}

function getRankMedal(rank: number): string {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
}

// ─── Main Page ────────────────────────────────────────
export const RankingPage: React.FC = () => {
    const { nickname, level, totalExp, fetchMe } = useUserStore();
    const [rankings, setRankings] = useState<RankingResponse[]>([]);
    const [myRank, setMyRank] = useState<RankingResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [page, setPage] = useState(0);
    const PAGE_SIZE = 20;

    const loadData = async () => {
        setLoading(true);
        setError(false);
        try {
            const [rankList] = await Promise.all([
                gamificationApi.getRanking(page + 1, PAGE_SIZE),
                fetchMe(),
            ]);
            setRankings(rankList);

            // 내 닉네임으로 랭킹에서 내 순위 찾기
            const me = rankList.find((r: RankingResponse) => r.serviceNickname === nickname);
            if (me) setMyRank(me);
            else {
                // 랭킹에 없으면 myXp로 별도 조회
                try {
                    const xp = await gamificationApi.getMyRank();
                    setMyRank(xp);
                } catch {
                    setMyRank(null);
                }
            }
        } catch {
            setError(true);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page]);

    return (
        <DashboardLayout activeTab="ranking" context="global">
            <div className={styles.container}>
                <Header
                    title="XP 랭킹 🏆"
                    subtitle="전체 DevXP 유저의 경험치 순위입니다."
                />

                {/* 내 순위 카드 */}
                {myRank && (
                    <div className={styles.myRankCard}>
                        <div className={styles.myRankLeft}>
                            <div className={styles.myRankAvatar}>
                                {(nickname || '?').charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <p className={styles.myRankName}>{nickname || myRank.serviceNickname}</p>
                                <p className={styles.myRankSub}>
                                    <span className={`${styles.levelBadge} ${styles[getLevelColor(level || myRank.level)]}`}>
                                        Lv. {level || myRank.level}
                                    </span>
                                    총 {(totalExp || myRank.totalExp).toLocaleString()} XP
                                </p>
                            </div>
                        </div>
                        <div className={styles.myRankRight}>
                            <span className={styles.myRankMedal}>{getRankMedal(myRank.rank)}</span>
                            <span className={styles.myRankLabel}>내 순위</span>
                        </div>
                    </div>
                )}

                {/* 랭킹 테이블 */}
                <div className={styles.tableCard}>
                    <div className={styles.tableHeader}>
                        <span>순위</span>
                        <span>닉네임</span>
                        <span>레벨</span>
                        <span>총 XP</span>
                    </div>

                    {loading ? (
                        <div className={styles.loadingState}>
                            <div className={styles.spinner} />
                            <span>랭킹 불러오는 중...</span>
                        </div>
                    ) : error ? (
                        <div className={styles.errorState}>
                            <span>랭킹을 불러오지 못했습니다.</span>
                            <button className={styles.retryBtn} onClick={() => void loadData()}>
                                다시 시도
                            </button>
                        </div>
                    ) : rankings.length === 0 ? (
                        <div className={styles.emptyState}>
                            <span>아직 랭킹 데이터가 없습니다.</span>
                        </div>
                    ) : (
                        <ul className={styles.rankList}>
                            {rankings.map((r) => {
                                const isMe = r.serviceNickname === nickname;
                                const isTop3 = r.rank <= 3;
                                return (
                                    <li
                                        key={r.userId}
                                        className={`${styles.rankRow} ${isMe ? styles.myRow : ''} ${isTop3 ? styles.topRow : ''}`}
                                    >
                                        <span className={styles.rankNum}>
                                            {getRankMedal(r.rank)}
                                        </span>
                                        <span className={styles.rankNickname}>
                                            {r.serviceNickname}
                                            {isMe && <span className={styles.meTag}>나</span>}
                                        </span>
                                        <span className={`${styles.levelBadge} ${styles[getLevelColor(r.level)]}`}>
                                            Lv. {r.level}
                                        </span>
                                        <span className={styles.rankXp}>
                                            {r.totalExp.toLocaleString()} XP
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    )}

                    {/* 페이지네이션 */}
                    {!loading && !error && (
                        <div className={styles.pagination}>
                            <button
                                className={styles.pageBtn}
                                disabled={page === 0}
                                onClick={() => setPage(p => Math.max(0, p - 1))}
                            >
                                ← 이전
                            </button>
                            <span className={styles.pageNum}>{page + 1}페이지</span>
                            <button
                                className={styles.pageBtn}
                                disabled={rankings.length < PAGE_SIZE}
                                onClick={() => setPage(p => p + 1)}
                            >
                                다음 →
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};
