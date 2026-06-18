import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { ThemeToggle } from '../components/ThemeToggle';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';
import { useProjectStore } from '../store/useProjectStore';
import { useActiveProjectStore } from '../store/useActiveProjectStore';
import { useUserStore } from '../store/useUserStore';
import { commonApi } from '../api/common';
import { imageApi } from '../api/image';
import { userApi } from '../api/user';
import {
    FALLBACK_GOAL_OPTIONS,
    FALLBACK_POSITION_OPTIONS,
    FALLBACK_STACK_OPTIONS,
    type ChoiceOption,
    resolveChoiceOptions,
} from '../data/commonOptionMeta';
import styles from './SettingsPage.module.css';

type SettingsSection = 'basic' | 'dev' | 'preferences' | 'danger';

export const SettingsPage: React.FC = () => {
    const navigate = useNavigate();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { projects, fetchProjects, removeProject } = useProjectStore();
    const { activeProjectId, setActiveProjectId } = useActiveProjectStore();
    const {
        nickname: storedNickname,
        bio: storedBio,
        goal: storedGoal,
        position: storedPosition,
        techStacks: storedStacks,
        level,
        totalExp,
        profileImageUrl,
        setProfileImageUrl,
        applyProfileUpdate,
    } = useUserStore();

    const [roleOptions, setRoleOptions] = useState<ChoiceOption[]>(FALLBACK_POSITION_OPTIONS);
    const [goalOptions, setGoalOptions] = useState<ChoiceOption[]>(FALLBACK_GOAL_OPTIONS);
    const [stackOptions, setStackOptions] = useState<ChoiceOption[]>(FALLBACK_STACK_OPTIONS);
    const [activeSection, setActiveSection] = useState<SettingsSection>('basic');

    const [profileForm, setProfileForm] = useState({
        nickname: '',
        role: '',
        goal: '',
        bio: '',
    });
    const [selectedStacks, setSelectedStacks] = useState<string[]>([]);
    const [prefForm, setPrefForm] = useState({
        questReminder: true,
        commitAlert: true,
    });

    const [savingBasic, setSavingBasic] = useState(false);
    const [savingDev, setSavingDev] = useState(false);
    const [savingPrefs, setSavingPrefs] = useState(false);
    const [basicSaved, setBasicSaved] = useState(false);
    const [devSaved, setDevSaved] = useState(false);
    const [prefSaved, setPrefSaved] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [imageStatus, setImageStatus] = useState('');
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const activeProject = projects.find((project) => Number(project.id) === activeProjectId);
    const displayName = profileForm.nickname || storedNickname || '사용자';

    useEffect(() => {
        void fetchProjects();
    }, [fetchProjects]);

    useEffect(() => {
        let cancelled = false;

        const loadCommonOptions = async () => {
            try {
                const [positions, goals, stacks] = await Promise.all([
                    commonApi.positions(),
                    commonApi.goals(),
                    commonApi.techStacks(),
                ]);

                if (cancelled) return;

                setRoleOptions(resolveChoiceOptions(positions, FALLBACK_POSITION_OPTIONS));
                setGoalOptions(resolveChoiceOptions(goals, FALLBACK_GOAL_OPTIONS));
                setStackOptions(resolveChoiceOptions(stacks, FALLBACK_STACK_OPTIONS));
            } catch {
                // Keep fallback options.
            }
        };

        void loadCommonOptions();

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        setProfileForm((prev) => ({
            ...prev,
            nickname: storedNickname || '',
            bio: storedBio || '',
            goal: storedGoal || '',
            role: storedPosition || '',
        }));
    }, [storedBio, storedGoal, storedNickname, storedPosition]);

    useEffect(() => {
        setSelectedStacks(storedStacks ?? []);
    }, [storedStacks]);

    const toggleStack = (value: string) => {
        setSelectedStacks((prev) =>
            prev.includes(value)
                ? prev.filter((stack) => stack !== value)
                : [...prev, value],
        );
    };

    const flashSaved = (setter: React.Dispatch<React.SetStateAction<boolean>>) => {
        setter(true);
        window.setTimeout(() => setter(false), 2000);
    };

    const handleSaveBasic = async () => {
        setSavingBasic(true);
        try {
            const response = await userApi.updateProfile({
                userServiceNickname: profileForm.nickname.trim() || null,
                bio: profileForm.bio.trim() || null,
            });
            applyProfileUpdate(response);
            flashSaved(setBasicSaved);
        } finally {
            setSavingBasic(false);
        }
    };

    const handleSaveDev = async () => {
        setSavingDev(true);
        try {
            const response = await userApi.updateProfile({
                position: profileForm.role || null,
                goal: profileForm.goal || null,
                techStacks: selectedStacks.length > 0 ? selectedStacks : null,
            });
            applyProfileUpdate(response);
            flashSaved(setDevSaved);
        } finally {
            setSavingDev(false);
        }
    };

    const handleSavePreferences = () => {
        setSavingPrefs(true);
        window.setTimeout(() => {
            setSavingPrefs(false);
            flashSaved(setPrefSaved);
        }, 250);
    };

    const handleProfileImageSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = '';

        if (!file) return;
        if (!file.type.startsWith('image/')) {
            setImageStatus('이미지 파일만 업로드할 수 있습니다.');
            return;
        }

        setUploadingImage(true);
        setImageStatus('');
        try {
            const response = await imageApi.uploadTemp(file, 'PROFILE');
            setProfileImageUrl(response.imageUrl);
            setImageStatus('프로필 이미지 미리보기를 업데이트했습니다. 현재는 브라우저 로컬에만 유지됩니다.');
        } catch {
            setImageStatus('이미지 업로드에 실패했습니다.');
        } finally {
            setUploadingImage(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!activeProject) return;

        setIsDeleting(true);
        try {
            await removeProject(activeProject.id);
            setActiveProjectId(null);
            setIsDeleteModalOpen(false);
            navigate('/projects');
        } finally {
            setIsDeleting(false);
        }
    };

    const navItems: Array<{ key: SettingsSection; label: string }> = [
        { key: 'basic', label: '기본 정보' },
        { key: 'dev', label: '개발 설정' },
        { key: 'preferences', label: '환경 설정' },
        { key: 'danger', label: '위험 구역' },
    ];

    return (
        <DashboardLayout activeTab="settings" context="global">
            <div className={styles.settingsPageInner}>
                <header className={styles.header}>
                    <div>
                        <button className={styles.backBtn} onClick={() => navigate(-1)}>
                            이전으로
                        </button>
                        <h1 className={styles.pageTitle}>프로필 설정</h1>
                        <p className={styles.pageSubTitle}>
                            계정 정보, 개발 성향, 프로젝트 연결 상태를 관리합니다.
                        </p>
                    </div>
                    <ThemeToggle />
                </header>

                <div className={styles.settingsBody}>
                    <nav className={styles.sectionNav}>
                        {navItems.map((item) => (
                            <button
                                key={item.key}
                                className={`${styles.sectionNavItem} ${activeSection === item.key ? styles.navActive : ''} ${item.key === 'danger' ? styles.navDanger : ''}`}
                                onClick={() => setActiveSection(item.key)}
                            >
                                {item.label}
                            </button>
                        ))}
                    </nav>

                    <div className={styles.sectionContent}>
                        {activeSection === 'basic' && (
                            <div className={styles.section}>
                                <h2 className={styles.sectionTitle}>기본 정보</h2>

                                <div className={styles.avatarRow}>
                                    <div className={styles.avatarLarge}>
                                        {profileImageUrl ? (
                                            <img src={profileImageUrl} alt={displayName} className={styles.avatarImage} />
                                        ) : (
                                            displayName.charAt(0).toUpperCase()
                                        )}
                                    </div>
                                    <div className={styles.avatarInfo}>
                                        <p className={styles.avatarName}>{displayName}</p>
                                        <p className={styles.avatarRole}>
                                            Lv. {level} · 누적 XP {totalExp.toLocaleString()}
                                        </p>
                                        <div className={styles.avatarActions}>
                                            <button
                                                type="button"
                                                className={styles.secondaryBtn}
                                                onClick={() => fileInputRef.current?.click()}
                                                disabled={uploadingImage}
                                            >
                                                {uploadingImage ? '업로드 중...' : '프로필 이미지 변경'}
                                            </button>
                                            {profileImageUrl && (
                                                <button
                                                    type="button"
                                                    className={styles.secondaryBtn}
                                                    onClick={() => {
                                                        setProfileImageUrl('');
                                                        setImageStatus('프로필 이미지 미리보기를 제거했습니다.');
                                                    }}
                                                >
                                                    미리보기 제거
                                                </button>
                                            )}
                                        </div>
                                        <p className={styles.helpText}>
                                            현재 백엔드는 프로필 이미지 영구 저장을 지원하지 않아 브라우저 로컬에만 유지됩니다.
                                        </p>
                                        {imageStatus && <p className={styles.statusText}>{imageStatus}</p>}
                                    </div>
                                </div>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleProfileImageSelect}
                                    className={styles.hiddenFileInput}
                                />

                                <div className={styles.formGrid}>
                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>서비스 닉네임</label>
                                        <input
                                            className={styles.input}
                                            value={profileForm.nickname}
                                            onChange={(event) => setProfileForm({ ...profileForm, nickname: event.target.value })}
                                            placeholder="표시할 닉네임"
                                        />
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>GitHub 계정</label>
                                        <input
                                            className={styles.input}
                                            value=""
                                            readOnly
                                            placeholder="현재 백엔드 응답에 포함되지 않습니다."
                                        />
                                    </div>
                                    <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                                        <label className={styles.label}>한 줄 소개</label>
                                        <textarea
                                            className={styles.textarea}
                                            value={profileForm.bio}
                                            onChange={(event) => setProfileForm({ ...profileForm, bio: event.target.value })}
                                            rows={3}
                                            placeholder="문제 해결 방식이나 현재 관심사를 적어 보세요."
                                        />
                                    </div>
                                </div>

                                <div className={styles.formFooter}>
                                    <button
                                        className={`${styles.primaryBtn} ${basicSaved ? styles.savedBtn : ''}`}
                                        onClick={() => void handleSaveBasic()}
                                        disabled={savingBasic}
                                    >
                                        {savingBasic ? '저장 중...' : basicSaved ? '저장 완료' : '기본 정보 저장'}
                                    </button>
                                </div>
                            </div>
                        )}

                        {activeSection === 'dev' && (
                            <div className={styles.section}>
                                <h2 className={styles.sectionTitle}>개발 설정</h2>

                                <div className={styles.infoCard}>
                                    <div className={styles.infoText}>
                                        <p className={styles.infoHighlight}>프로젝트별 GitHub 설정 조회 화면을 추가했습니다.</p>
                                        <p>
                                            현재 선택한 프로젝트의 저장소, 브랜치, installation 정보를 바로 확인할 수 있습니다.
                                        </p>
                                        <div className={styles.actionRow}>
                                            <button
                                                className={styles.primaryBtn}
                                                onClick={() => navigate('/project-settings')}
                                            >
                                                프로젝트 설정 보기
                                            </button>
                                            {!activeProject && (
                                                <button
                                                    className={styles.secondaryBtn}
                                                    onClick={() => navigate('/my-projects')}
                                                >
                                                    프로젝트 선택하러 가기
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {activeProject && (
                                    <div className={styles.activeProjectCard}>
                                        <strong>{activeProject.name}</strong>
                                        <p>
                                            현재 선택 프로젝트 · {activeProject.githubRepo || '저장소 정보 없음'} · {activeProject.githubBranch || '브랜치 정보 없음'}
                                        </p>
                                    </div>
                                )}

                                <div className={styles.divider} />

                                <h3 className={styles.subSectionTitle}>기본 개발 성향</h3>
                                <p className={styles.subSectionDesc}>
                                    프로젝트가 정해지지 않은 화면에서 기본값으로 사용됩니다.
                                </p>

                                <div className={styles.formGrid}>
                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>주 역할</label>
                                        <div className={styles.selectWrapper}>
                                            <select
                                                className={styles.select}
                                                value={profileForm.role}
                                                onChange={(event) => setProfileForm({ ...profileForm, role: event.target.value })}
                                            >
                                                {roleOptions.map((option) => (
                                                    <option key={option.value} value={option.value}>
                                                        {option.label}
                                                    </option>
                                                ))}
                                            </select>
                                            <span className={styles.selectCaret}>v</span>
                                        </div>
                                    </div>

                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>현재 목표</label>
                                        <div className={styles.selectWrapper}>
                                            <select
                                                className={styles.select}
                                                value={profileForm.goal}
                                                onChange={(event) => setProfileForm({ ...profileForm, goal: event.target.value })}
                                            >
                                                {goalOptions.map((option) => (
                                                    <option key={option.value} value={option.value}>
                                                        {option.label}
                                                    </option>
                                                ))}
                                            </select>
                                            <span className={styles.selectCaret}>v</span>
                                        </div>
                                    </div>

                                    <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                                        <label className={styles.label}>
                                            주 사용 기술 스택
                                            <span className={styles.labelHint}> 자주 쓰는 언어와 프레임워크를 선택하세요.</span>
                                        </label>
                                        <div className={styles.chipGrid}>
                                            {stackOptions.map((option) => (
                                                <button
                                                    key={option.value}
                                                    type="button"
                                                    className={`${styles.chip} ${selectedStacks.includes(option.value) ? styles.chipSelected : ''}`}
                                                    onClick={() => toggleStack(option.value)}
                                                >
                                                    {option.icon ? <span>{option.icon}</span> : null}
                                                    {option.label}
                                                </button>
                                            ))}
                                        </div>
                                        {selectedStacks.length > 0 && (
                                            <p className={styles.chipSummary}>
                                                선택: {selectedStacks.map((value) => stackOptions.find((option) => option.value === value)?.label ?? value).join(', ')}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className={styles.formFooter}>
                                    <button
                                        className={`${styles.primaryBtn} ${devSaved ? styles.savedBtn : ''}`}
                                        onClick={() => void handleSaveDev()}
                                        disabled={savingDev}
                                    >
                                        {savingDev ? '저장 중...' : devSaved ? '저장 완료' : '개발 설정 저장'}
                                    </button>
                                </div>
                            </div>
                        )}

                        {activeSection === 'preferences' && (
                            <div className={styles.section}>
                                <h2 className={styles.sectionTitle}>환경 설정</h2>

                                <div className={styles.prefCard}>
                                    <div className={styles.prefCardInfo}>
                                        <div>
                                            <p className={styles.prefLabel}>테마</p>
                                            <p className={styles.prefDesc}>다크 모드와 라이트 모드를 전환합니다.</p>
                                        </div>
                                    </div>
                                    <ThemeToggle />
                                </div>

                                {[
                                    {
                                        key: 'questReminder' as const,
                                        label: '퀘스트 마감 알림',
                                        desc: '마감 전에 알림을 받을지 설정합니다.',
                                    },
                                    {
                                        key: 'commitAlert' as const,
                                        label: '커밋 리마인드',
                                        desc: '활동이 없을 때 저녁 리마인드를 받을지 설정합니다.',
                                    },
                                ].map((item) => (
                                    <div key={item.key} className={styles.prefCard}>
                                        <div className={styles.prefCardInfo}>
                                            <div>
                                                <p className={styles.prefLabel}>{item.label}</p>
                                                <p className={styles.prefDesc}>{item.desc}</p>
                                            </div>
                                        </div>
                                        <label className={styles.toggle}>
                                            <input
                                                type="checkbox"
                                                checked={prefForm[item.key]}
                                                onChange={() => setPrefForm((prev) => ({ ...prev, [item.key]: !prev[item.key] }))}
                                            />
                                            <span className={styles.toggleSlider} />
                                        </label>
                                    </div>
                                ))}

                                <div className={styles.formFooter}>
                                    <button
                                        className={`${styles.primaryBtn} ${prefSaved ? styles.savedBtn : ''}`}
                                        onClick={handleSavePreferences}
                                        disabled={savingPrefs}
                                    >
                                        {savingPrefs ? '저장 중...' : prefSaved ? '저장 완료' : '환경 설정 저장'}
                                    </button>
                                </div>
                            </div>
                        )}

                        {activeSection === 'danger' && (
                            <div className={styles.section}>
                                <h2 className={`${styles.sectionTitle} ${styles.dangerTitle}`}>위험 구역</h2>
                                <p className={styles.dangerDesc}>
                                    되돌리기 어려운 작업입니다. 백엔드가 제공하는 범위 안에서만 활성화했습니다.
                                </p>

                                {activeProject && (
                                    <div className={`${styles.dangerCard} ${styles.projectDeleteCard}`}>
                                        <div>
                                            <p className={styles.dangerCardLabel}>
                                                프로젝트 삭제: <strong>{activeProject.name}</strong>
                                            </p>
                                            <p className={styles.dangerCardDesc}>
                                                현재 선택된 프로젝트를 제거합니다.
                                            </p>
                                        </div>
                                        <button className={styles.dangerBtn} onClick={() => setIsDeleteModalOpen(true)}>
                                            삭제 실행
                                        </button>
                                    </div>
                                )}

                                <div className={styles.dangerCard}>
                                    <div>
                                        <p className={styles.dangerCardLabel}>퀘스트 초기화</p>
                                        <p className={styles.dangerCardDesc}>현재 프론트에는 버튼만 있고 대응 백엔드 API가 없습니다.</p>
                                    </div>
                                    <button className={styles.dangerOutlineBtn} disabled>
                                        백엔드 미지원
                                    </button>
                                </div>
                                <div className={styles.dangerCard}>
                                    <div>
                                        <p className={styles.dangerCardLabel}>GitHub 연동 해제</p>
                                        <p className={styles.dangerCardDesc}>현재 프론트에는 버튼만 있고 대응 백엔드 API가 없습니다.</p>
                                    </div>
                                    <button className={styles.dangerOutlineBtn} disabled>
                                        백엔드 미지원
                                    </button>
                                </div>
                                <div className={`${styles.dangerCard} ${styles.dangerCardRed}`}>
                                    <div>
                                        <p className={styles.dangerCardLabel}>계정 영구 삭제</p>
                                        <p className={styles.dangerCardDesc}>현재 프론트에는 버튼만 있고 대응 백엔드 API가 없습니다.</p>
                                    </div>
                                    <button className={styles.dangerBtn} disabled>
                                        백엔드 미지원
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {isDeleteModalOpen && activeProject && (
                <DeleteConfirmModal
                    projectName={activeProject.name}
                    onClose={() => setIsDeleteModalOpen(false)}
                    onConfirm={handleConfirmDelete}
                    isSubmitting={isDeleting}
                />
            )}
        </DashboardLayout>
    );
};
