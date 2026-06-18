import React, { useEffect, useMemo, useState } from 'react';
import { userApi } from '../api/user';
import type { UserProfileThumbnail } from '../api/types';
import { useSocialStore } from '../store/useSocialStore';
import type { Friend, Invite } from '../store/useSocialStore';
import styles from './SocialDrawer.module.css';

interface FriendRowProps {
    friend: Friend;
    onRemove: (id: number) => Promise<void>;
}

const FriendRow: React.FC<FriendRowProps> = ({ friend, onRemove }) => {
    const [removing, setRemoving] = useState(false);

    const handleRemove = async () => {
        if (removing) {
            return;
        }

        setRemoving(true);
        try {
            await onRemove(friend.id);
        } catch {
            alert('친구 목록 갱신 중 오류가 발생했습니다.');
            setRemoving(false);
            return;
        }

        setRemoving(false);
    };

    return (
        <div className={styles.friendItem}>
            <div className={styles.friendAvatar}>
                {friend.name.charAt(0)}
                <span className={`${styles.statusDot} ${friend.status === 'online' ? styles.online : ''}`} />
            </div>
            <div className={styles.friendInfo}>
                <span className={styles.friendName}>{friend.name}</span>
                <span className={styles.friendStatus}>
                    {friend.status === 'online' ? '온라인' : friend.lastSeen ?? '오프라인'}
                </span>
            </div>
            <div className={styles.friendActions}>
                <button
                    className={styles.miniBtn}
                    title="친구 목록에서 숨기기"
                    onClick={() => void handleRemove()}
                    disabled={removing}
                    style={{ opacity: removing ? 0.5 : 1 }}
                >
                    {removing ? '...' : '×'}
                </button>
            </div>
        </div>
    );
};

export const SocialDrawer: React.FC = () => {
    const {
        isDrawerOpen,
        setDrawerOpen,
        invites,
        friendReceivedInvites,
        friendSentInvites,
        friends,
        fetchFriends,
        fetchInvites,
        acceptInvite,
        declineInvite,
        acceptFriendInvite,
        declineFriendInvite,
        cancelFriendInvite,
        addFriend,
        removeFriend,
    } = useSocialStore();

    const [searchKeyword, setSearchKeyword] = useState('');
    const [searchResults, setSearchResults] = useState<UserProfileThumbnail[]>([]);
    const [searching, setSearching] = useState(false);
    const [searchTouched, setSearchTouched] = useState(false);

    useEffect(() => {
        if (!isDrawerOpen) {
            setSearchKeyword('');
            setSearchResults([]);
            setSearchTouched(false);
            return;
        }

        void fetchFriends();
        void fetchInvites();
    }, [isDrawerOpen, fetchFriends, fetchInvites]);

    const friendIdSet = useMemo(() => new Set(friends.map((friend) => friend.id)), [friends]);

    if (!isDrawerOpen) {
        return null;
    }

    const handleSearchUsers = async (event: React.FormEvent) => {
        event.preventDefault();
        const keyword = searchKeyword.trim();
        setSearchTouched(true);

        if (!keyword) {
            setSearchResults([]);
            return;
        }

        setSearching(true);
        try {
            const result = await userApi.searchByServiceNickname(keyword, 1, 10, { silent: true });
            setSearchResults(result);
        } catch {
            setSearchResults([]);
        } finally {
            setSearching(false);
        }
    };

    const handleAddFriend = async (userId: number) => {
        await addFriend(userId);
        alert('친구 요청을 보냈습니다.');
        setSearchResults((prev) => prev.filter((user) => user.userId !== userId));
    };

    const handleAcceptProjectInvite = async (invite: Invite) => {
        await acceptInvite(invite.id);
    };

    return (
        <div className={styles.wrapper}>
            <div className={styles.backdrop} onClick={() => setDrawerOpen(false)} />

            <aside className={`${styles.drawer} animate-fade-in`}>
                <div className={styles.header}>
                    <h2 className={styles.title}>소셜</h2>
                    <button className={styles.closeBtn} onClick={() => setDrawerOpen(false)}>
                        &times;
                    </button>
                </div>

                <div className={styles.content}>
                    <section className={styles.section}>
                        <div className={styles.sectionHeaderRow}>
                            <h3 className={styles.sectionTitle}>팀 초대</h3>
                            <span className={styles.sectionCount}>{invites.length}</span>
                        </div>
                        <div className={styles.list}>
                            {invites.length > 0 ? (
                                invites.map((invite) => (
                                    <div key={invite.id} className={styles.inviteItem}>
                                        <p className={styles.inviteText}>
                                            <strong>{invite.from}</strong> 님이
                                            <br />
                                            <strong>[{invite.projectName}]</strong> 프로젝트로 초대했습니다.
                                        </p>
                                        <div className={styles.actions}>
                                            <button
                                                className={styles.acceptBtn}
                                                onClick={() => void handleAcceptProjectInvite(invite)}
                                            >
                                                수락
                                            </button>
                                            <button
                                                className={styles.declineBtn}
                                                onClick={() => void declineInvite(invite.id)}
                                            >
                                                거절
                                            </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className={styles.emptyText}>받은 프로젝트 초대가 없습니다.</p>
                            )}
                        </div>
                    </section>

                    <div className={styles.divider} />

                    <section className={styles.section}>
                        <div className={styles.sectionHeaderRow}>
                            <h3 className={styles.sectionTitle}>받은 친구 요청</h3>
                            <span className={styles.sectionCount}>{friendReceivedInvites.length}</span>
                        </div>
                        <div className={styles.list}>
                            {friendReceivedInvites.length > 0 ? (
                                friendReceivedInvites.map((invite) => (
                                    <div key={invite.id} className={styles.inviteItem}>
                                        <div className={styles.inviteMeta}>친구 요청</div>
                                        <p className={styles.inviteText}>
                                            <strong>{invite.from}</strong> 님이 친구 요청을 보냈습니다.
                                        </p>
                                        <div className={styles.actions}>
                                            <button
                                                className={styles.acceptBtn}
                                                onClick={() => void acceptFriendInvite(invite.id)}
                                            >
                                                수락
                                            </button>
                                            <button
                                                className={styles.declineBtn}
                                                onClick={() => void declineFriendInvite(invite.id)}
                                            >
                                                거절
                                            </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className={styles.emptyText}>받은 친구 요청이 없습니다.</p>
                            )}
                        </div>
                    </section>

                    <div className={styles.divider} />

                    <section className={styles.section}>
                        <div className={styles.sectionHeaderRow}>
                            <h3 className={styles.sectionTitle}>보낸 친구 요청</h3>
                            <span className={styles.sectionCount}>{friendSentInvites.length}</span>
                        </div>
                        <div className={styles.list}>
                            {friendSentInvites.length > 0 ? (
                                friendSentInvites.map((invite) => (
                                    <div key={invite.id} className={styles.inviteItem}>
                                        <div className={styles.inviteMeta}>대기 중</div>
                                        <p className={styles.inviteText}>
                                            <strong>{invite.from}</strong> 님에게 보낸 요청입니다.
                                        </p>
                                        <div className={styles.actions}>
                                            <button
                                                className={styles.declineBtn}
                                                onClick={() => void cancelFriendInvite(invite.id)}
                                            >
                                                요청 취소
                                            </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className={styles.emptyText}>대기 중인 친구 요청이 없습니다.</p>
                            )}
                        </div>
                    </section>

                    <div className={styles.divider} />

                    <section className={styles.section}>
                        <h3 className={styles.sectionTitle}>친구 찾기</h3>
                        <form onSubmit={handleSearchUsers} className={styles.addFriendForm}>
                            <input
                                type="text"
                                className={styles.addInput}
                                placeholder="서비스 닉네임으로 검색"
                                value={searchKeyword}
                                onChange={(event) => setSearchKeyword(event.target.value)}
                            />
                            <button type="submit" className={styles.addBtn} disabled={searching}>
                                {searching ? '검색 중' : '검색'}
                            </button>
                        </form>

                        {searchResults.length > 0 && (
                            <div className={styles.searchResults}>
                                {searchResults.map((user) => {
                                    const alreadyFriend = friendIdSet.has(user.userId);
                                    return (
                                        <div key={user.userId} className={styles.searchResultItem}>
                                            <div className={styles.searchResultMeta}>
                                                <span className={styles.friendName}>{user.serviceNickname}</span>
                                                <span className={styles.friendStatus}>
                                                    {user.oauthType} / {user.oauthNickname}
                                                </span>
                                            </div>
                                            <button
                                                type="button"
                                                className={alreadyFriend ? styles.declineBtn : styles.acceptBtn}
                                                disabled={alreadyFriend}
                                                onClick={() => void handleAddFriend(user.userId)}
                                            >
                                                {alreadyFriend ? '친구' : '요청'}
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {searchTouched && !searching && searchResults.length === 0 && (
                            <p className={styles.searchHint}>검색 결과가 없습니다.</p>
                        )}
                    </section>

                    <div className={styles.divider} />

                    <section className={styles.section}>
                        <div className={styles.sectionHeaderRow}>
                            <h3 className={styles.sectionTitle}>친구 목록</h3>
                            <span className={styles.sectionCount}>{friends.length}</span>
                        </div>
                        <div className={styles.list}>
                            {friends.map((friend) => (
                                <FriendRow key={friend.id} friend={friend} onRemove={removeFriend} />
                            ))}
                            {friends.length === 0 && (
                                <p className={styles.emptyText}>등록된 친구가 없습니다.</p>
                            )}
                        </div>
                    </section>
                </div>
            </aside>
        </div>
    );
};
