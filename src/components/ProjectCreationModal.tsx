import React, { useEffect, useMemo, useState } from 'react';
import styles from './ProjectCreationModal.module.css';
import { useSocialStore } from '../store/useSocialStore';
import { githubApi } from '../api/github';
import { commonApi } from '../api/common';
import type { ProjectCreateRequest, RepositoryResponse } from '../api/types';
import {
    FALLBACK_POSITION_OPTIONS,
    type ChoiceOption,
    resolveChoiceOptions,
} from '../data/commonOptionMeta';

interface ProjectCreationModalProps {
    onClose: () => void;
    onCreate: (req: ProjectCreateRequest) => Promise<void> | void;
}

// 백엔드 common_group_detail_id 기준. 아이콘/레이블은 프론트에서 보완.
const STACK_DISPLAY: Record<string, { icon: string; label: string }> = {
    JavaScript: { icon: '🟨', label: 'JavaScript' },
    TypeScript: { icon: '🔷', label: 'TypeScript' },
    Python:     { icon: '🐍', label: 'Python' },
    Java:       { icon: '☕', label: 'Java' },
    Kotlin:     { icon: '🟣', label: 'Kotlin' },
    Go:         { icon: '🐹', label: 'Go' },
    Cpp:        { icon: '⚙️', label: 'C / C++' },
    Cs:         { icon: '💜', label: 'C# / .NET' },
    Rust:       { icon: '🦀', label: 'Rust' },
    Swift:      { icon: '🍎', label: 'Swift' },
    Php:        { icon: '🐘', label: 'PHP' },
    Ruby:       { icon: '💎', label: 'Ruby' },
    Dart:       { icon: '🎯', label: 'Dart / Flutter' },
    Sql:        { icon: '🗄️', label: 'SQL' },
    Shell:      { icon: '🖥️', label: 'Shell / Bash' },
    Spring:     { icon: '🍃', label: 'Spring' },
    React:      { icon: '⚛️', label: 'React' },
    Nextjs:     { icon: '🌑', label: 'Next.js' },
    Aws:        { icon: '☁️', label: 'AWS' },
    Other:      { icon: '➕', label: '기타' },
};

// value 는 백엔드 common_group_detail.common_group_detail_id 와 일치해야 함
export const ROLE_OPTIONS = [
    { value: '',          label: '파트를 선택하세요' },
    { value: 'Frontend',  label: '🖥️  Frontend 개발' },
    { value: 'Backend',   label: '⚙️  Backend 개발' },
    { value: 'Fullstack', label: '🔀  Fullstack 개발' },
    { value: 'Devops',    label: '🛠️  DevOps / Infra' },
    { value: 'AiMl',      label: '🤖  AI / ML 엔지니어링' },
    { value: 'Mobile',    label: '📱  모바일 (iOS / Android)' },
    { value: 'Design',    label: '🎨  UI/UX 디자인' },
    { value: 'Pm',        label: '📋  기획 (Product Manager)' },
    { value: 'Qa',        label: '🧪  QA / 테스트' },
    { value: 'Security',  label: '🔒  보안 엔지니어링' },
    { value: 'Data',      label: '📊  데이터 엔지니어링' },
];


// 브라우저 기본 스타일이 튀어나와 옵션 텍스트가 안 보이는 경우를 대비한 인라인 폴백
const optionStyle: React.CSSProperties = {
    backgroundColor: '#1a1a2e',
    color: '#ffffff',
};

interface FormState {
    name: string;
    description: string;
    goal: string;
    role: string;
    startDate: string;
    endDate: string;
    stacks: string[];
    selectedFriendIds: number[];
    installationRepositoryId: number | null;
    trackedBranch: string;
}

export const ProjectCreationModal: React.FC<ProjectCreationModalProps> = ({ onClose, onCreate }) => {
    const { friends, fetchFriends } = useSocialStore();

    useEffect(() => {
        if (friends.length === 0) void fetchFriends();
    }, [friends.length, fetchFriends]);

    const [repos, setRepos] = useState<RepositoryResponse[]>([]);
    const [branches, setBranches] = useState<string[]>([]);
    const [roleOptions, setRoleOptions] = useState<ChoiceOption[]>(FALLBACK_POSITION_OPTIONS);
    const [stackIds, setStackIds] = useState<string[]>([]);
    const [submitting, setSubmitting] = useState(false);

    const [formData, setFormData] = useState<FormState>({
        name: '',
        description: '',
        goal: '',
        role: '',
        startDate: '',
        endDate: '',
        stacks: [],
        selectedFriendIds: [],
        installationRepositoryId: null,
        trackedBranch: '',
    });

    const [memberSearch, setMemberSearch] = useState('');
    const [isFriendListOpen, setIsFriendListOpen] = useState(false);

    // 기술 스택 목록 로드
    useEffect(() => {
        (async () => {
            try {
                const [stackResponse, positionResponse] = await Promise.all([
                    commonApi.techStacks(),
                    commonApi.positions(),
                ]);
                setStackIds(stackResponse);
                setRoleOptions(resolveChoiceOptions(positionResponse, FALLBACK_POSITION_OPTIONS));
            } catch {
                // 실패 시 빈 목록 유지
            }
        })();
    }, []);

    // 저장소 목록 로드
    useEffect(() => {
        (async () => {
            try {
                const list = await githubApi.repositories();
                setRepos(list);
            } catch {
                // silent — alert 은 클라이언트에서 이미 표시
            }
        })();
    }, []);

    // 저장소 변경 시 브랜치 로드
    useEffect(() => {
        if (formData.installationRepositoryId == null) {
            setBranches([]);
            return;
        }
        (async () => {
            try {
                const res = await githubApi.branches(formData.installationRepositoryId!);
                const names = (res.branches ?? [])
                    .map((b) => b?.name)
                    .filter((n): n is string => typeof n === 'string' && n.length > 0);
                setBranches(names);
            } catch {
                setBranches([]);
            }
        })();
    }, [formData.installationRepositoryId]);

    const filteredFriends = useMemo(() => {
        return friends.filter((f) =>
            f.name.toLowerCase().includes(memberSearch.toLowerCase()) &&
            !formData.selectedFriendIds.includes(f.id),
        );
    }, [friends, memberSearch, formData.selectedFriendIds]);

    const selectedFriends = useMemo(
        () => friends.filter((f) => formData.selectedFriendIds.includes(f.id)),
        [friends, formData.selectedFriendIds],
    );

    const handleToggleStack = (stack: string) => {
        setFormData((prev) => {
            const has = prev.stacks.includes(stack);
            return { ...prev, stacks: has ? prev.stacks.filter((s) => s !== stack) : [...prev.stacks, stack] };
        });
    };

    const handleAddMember = (friendId: number) => {
        setFormData((prev) => ({
            ...prev,
            selectedFriendIds: [...prev.selectedFriendIds, friendId],
        }));
        setMemberSearch('');
        setIsFriendListOpen(false);
    };

    const handleRemoveMember = (friendId: number) => {
        setFormData((prev) => ({
            ...prev,
            selectedFriendIds: prev.selectedFriendIds.filter((id) => id !== friendId),
        }));
    };

    const handleSubmit = async () => {
        if (!formData.name) return alert('프로젝트 이름을 입력하세요.');
        if (!formData.role) return alert('내 역할을 선택하세요.');
        if (!formData.startDate || !formData.endDate) return alert('시작일과 종료일을 입력하세요.');

        const req: ProjectCreateRequest = {
            name: formData.name,
            description: formData.description || '',
            goal: formData.goal || '',
            startDate: formData.startDate,
            endDate: formData.endDate,
            role: formData.role,
            stacks: formData.stacks,
            teamMemberIds: formData.selectedFriendIds,
            installationRepositoryId: formData.installationRepositoryId ?? 0,
            trackedBranch: formData.trackedBranch || '',
        };

        setSubmitting(true);
        try {
            await onCreate(req);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className={styles.overlay}>
            <div className={styles.modalContainer}>

                <button className={styles.closeBtn} onClick={onClose}>&times;</button>

                <div className={`${styles.step2Container} animate-fade-in`}>
                    <div className={styles.modalHeader}>
                        <h2 className={styles.modalTitle}>새 프로젝트 생성 🎨</h2>
                        <p className={styles.modalSubTitle}>프로젝트의 세부 정보를 입력해 주세요.</p>
                    </div>

                    <div className={styles.formScrollable}>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>프로젝트 이름</label>
                            <input
                                className={styles.input}
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="예: OOO 캡스톤 디자인"
                            />
                        </div>

                        <div className={styles.formRow}>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>GitHub 리포지토리 연동</label>
                                <select
                                    className={styles.select}
                                    value={formData.installationRepositoryId == null ? '' : String(formData.installationRepositoryId)}
                                    onChange={(e) => {
                                        const v = e.target.value;
                                        setFormData({
                                            ...formData,
                                            installationRepositoryId: v ? Number(v) : null,
                                            trackedBranch: '',
                                        });
                                    }}
                                    style={{ color: '#ffffff' }}
                                >
                                    <option value="" style={optionStyle}>리포지토리를 선택하세요 (선택)</option>
                                    {repos.map((r) => (
                                        <option key={r.repositoryId} value={String(r.repositoryId)} style={optionStyle}>
                                            {r.repositoryFullName}{r.isPrivate ? ' 🔒' : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>브랜치 선택</label>
                                <select
                                    className={styles.select}
                                    value={formData.trackedBranch}
                                    onChange={(e) => setFormData({ ...formData, trackedBranch: e.target.value })}
                                    disabled={formData.installationRepositoryId == null}
                                    style={{ color: '#ffffff' }}
                                >
                                    <option value="" style={optionStyle}>브랜치를 선택하세요 (선택)</option>
                                    {branches.map((b) => (
                                        <option key={b} value={b} style={optionStyle}>{b}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>내 역할</label>
                            <select
                                className={styles.select}
                                value={formData.role}
                                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                            >
                                {roleOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                            </select>
                        </div>

                        <div className={styles.formRow}>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>시작일</label>
                                <input
                                    type="date"
                                    className={styles.input}
                                    value={formData.startDate}
                                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>종료일</label>
                                <input
                                    type="date"
                                    className={styles.input}
                                    value={formData.endDate}
                                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>프로젝트 학습 목표</label>
                            <input
                                className={styles.input}
                                value={formData.goal}
                                onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                                placeholder="예: 무중단 배포 경험하기, React 성능 최적화 마스터하기"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>프로젝트 설명</label>
                            <textarea
                                className={styles.textarea}
                                rows={3}
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="어떤 프로젝트인지 간략하게 설명해 주세요."
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>팀원 초대 (친구 기반)</label>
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
                                <div className={styles.memberList}>
                                    {selectedFriends.map((f) => (
                                        <span key={f.id} className={styles.memberChip}>
                                            {f.name} <button onClick={() => handleRemoveMember(f.id)}>&times;</button>
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>기술 사용 스택</label>
                            <div className={styles.stackGrid}>
                                {stackIds.map((id) => {
                                    const display = STACK_DISPLAY[id] ?? { icon: '🔧', label: id };
                                    return (
                                        <button
                                            key={id}
                                            className={`${styles.stackChip} ${formData.stacks.includes(id) ? styles.stackActive : ''}`}
                                            onClick={() => handleToggleStack(id)}
                                        >
                                            <span style={{ marginRight: '6px' }}>{display.icon}</span>
                                            {display.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <div className={styles.footer}>
                        <button
                            className={styles.primaryBtn}
                            onClick={handleSubmit}
                            disabled={submitting}
                        >
                            {submitting ? '생성 중…' : '프로젝트 생성'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
