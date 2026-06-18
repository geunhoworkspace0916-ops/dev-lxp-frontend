import React, { useEffect, useMemo, useState } from 'react';
import styles from './ProjectCreationModal.module.css'; // 재사용 가능한 스타일
import { useSocialStore } from '../store/useSocialStore';
import { projectsApi } from '../api/projects';

interface ProjectInviteModalProps {
    projectId: number;
    projectName: string;
    onClose: () => void;
}

export const ProjectInviteModal: React.FC<ProjectInviteModalProps> = ({ projectId, projectName, onClose }) => {
    const { friends, fetchFriends } = useSocialStore();

    useEffect(() => {
        if (friends.length === 0) void fetchFriends();
    }, [friends.length, fetchFriends]);

    const [memberSearch, setMemberSearch] = useState('');
    const [isFriendListOpen, setIsFriendListOpen] = useState(false);
    const [selectedFriendIds, setSelectedFriendIds] = useState<number[]>([]);
    const [submitting, setSubmitting] = useState(false);

    const filteredFriends = useMemo(() => {
        return friends.filter((f) =>
            f.name.toLowerCase().includes(memberSearch.toLowerCase()) &&
            !selectedFriendIds.includes(f.id)
        );
    }, [friends, memberSearch, selectedFriendIds]);

    const selectedFriends = useMemo(
        () => friends.filter((f) => selectedFriendIds.includes(f.id)),
        [friends, selectedFriendIds]
    );

    const handleAddMember = (friendId: number) => {
        setSelectedFriendIds((prev) => [...prev, friendId]);
        setMemberSearch('');
        setIsFriendListOpen(false);
    };

    const handleRemoveMember = (friendId: number) => {
        setSelectedFriendIds((prev) => prev.filter((id) => id !== friendId));
    };

    const handleSubmit = async () => {
        if (selectedFriendIds.length === 0) {
            alert('초대할 친구를 선택해 주세요.');
            return;
        }

        setSubmitting(true);
        try {
            await projectsApi.inviteMembers({ projectId, friendIds: selectedFriendIds });
            alert('친구를 성공적으로 초대했습니다!');
            onClose();
        } catch (error) {
            console.error('Failed to invite friends:', error);
            alert('초대 중 오류가 발생했습니다.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modalContainer} onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px' }}>
                <button className={styles.closeBtn} onClick={onClose}>&times;</button>

                <div className="animate-fade-in" style={{ padding: '20px' }}>
                    <div className={styles.modalHeader}>
                        <h2 className={styles.modalTitle}>팀원 초대 🤝</h2>
                        <p className={styles.modalSubTitle}>
                            <strong>{projectName}</strong> 프로젝트에 함께할 친구를 초대하세요.
                        </p>
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>친구 검색</label>
                        <div className={styles.friendSearchContainer}>
                            <div className={styles.addInputRow}>
                                <input
                                    className={styles.input}
                                    value={memberSearch}
                                    onChange={(e) => {
                                        setMemberSearch(e.target.value);
                                        setIsFriendListOpen(true);
                                    }}
                                    onFocus={() => setIsFriendListOpen(true)}
                                    placeholder="친구 이름 검색"
                                />
                            </div>

                            {isFriendListOpen && filteredFriends.length > 0 && (
                                <div className={styles.friendDropdown}>
                                    {filteredFriends.map((friend) => (
                                        <div
                                            key={friend.id}
                                            className={styles.friendOption}
                                            onClick={() => handleAddMember(friend.id)}
                                        >
                                            <div className={styles.friendAvatarSmall}>{friend.name.charAt(0)}</div>
                                            <span>{friend.name}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {selectedFriends.length > 0 && (
                            <div className={styles.memberList} style={{ marginTop: '16px' }}>
                                {selectedFriends.map((f) => (
                                    <span key={f.id} className={styles.memberChip}>
                                        {f.name} <button onClick={() => handleRemoveMember(f.id)}>&times;</button>
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className={styles.footer} style={{ marginTop: '32px' }}>
                        <button
                            className={styles.primaryBtn}
                            onClick={handleSubmit}
                            disabled={submitting || selectedFriendIds.length === 0}
                            style={{ width: '100%' }}
                        >
                            {submitting ? '초대 전송 중…' : '초대 보내기'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
