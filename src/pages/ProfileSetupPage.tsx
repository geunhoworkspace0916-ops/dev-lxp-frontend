import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { commonApi } from '../api/common';
import { userApi } from '../api/user';
import { Background } from '../components/Background';
import { ThemeToggle } from '../components/ThemeToggle';
import {
    FALLBACK_GOAL_OPTIONS,
    FALLBACK_POSITION_OPTIONS,
    FALLBACK_STACK_OPTIONS,
    type ChoiceOption,
    resolveChoiceOptions,
} from '../data/commonOptionMeta';
import { useAuthStore } from '../store/useAuthStore';
import { useUserStore } from '../store/useUserStore';
import styles from './ProfileSetupPage.module.css';

export const ProfileSetupPage: React.FC = () => {
    const navigate = useNavigate();
    const applyProfileUpdate = useUserStore((state) => state.applyProfileUpdate);
    const [roleOptions, setRoleOptions] = useState<ChoiceOption[]>(FALLBACK_POSITION_OPTIONS);
    const [goalOptions, setGoalOptions] = useState<ChoiceOption[]>(FALLBACK_GOAL_OPTIONS);
    const [stackOptions, setStackOptions] = useState<ChoiceOption[]>(FALLBACK_STACK_OPTIONS);
    const [profileForm, setProfileForm] = useState({
        serviceNickname: '',
        role: '',
        goal: '',
    });
    const [selectedStacks, setSelectedStacks] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        let cancelled = false;

        (async () => {
            try {
                const [positions, goals, stacks] = await Promise.all([
                    commonApi.positions(),
                    commonApi.goals(),
                    commonApi.techStacks(),
                ]);

                if (cancelled) {
                    return;
                }

                setRoleOptions(resolveChoiceOptions(positions, FALLBACK_POSITION_OPTIONS));
                setGoalOptions(resolveChoiceOptions(goals, FALLBACK_GOAL_OPTIONS));
                setStackOptions(resolveChoiceOptions(stacks, FALLBACK_STACK_OPTIONS));
            } catch {
                // Keep fallback labels when the common-code API is unavailable.
            }
        })();

        return () => {
            cancelled = true;
        };
    }, []);

    const toggleStack = (value: string) => {
        setSelectedStacks((prev) =>
            prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value],
        );
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setIsSubmitting(true);
        let saved = false;

        try {
            const response = await userApi.updateProfile({
                userServiceNickname: profileForm.serviceNickname.trim() || null,
                position: profileForm.role || null,
                goal: profileForm.goal || null,
                techStacks: selectedStacks.length > 0 ? selectedStacks : null,
            });
            applyProfileUpdate(response);
            saved = true;
        } catch (error) {
            console.error('Failed to save initial profile settings:', error);
        } finally {
            setIsSubmitting(false);
        }

        if (!saved) {
            return;
        }

        useAuthStore.setState({ needsProfileSetup: false });

        const githubInstalled = useAuthStore.getState().githubInstalled;
        if (!githubInstalled) {
            navigate('/install-app', { replace: true });
            return;
        }

        navigate('/my-projects', { replace: true });
    };

    return (
        <>
            <Background variant="auth" />
            <div className={styles.pageContainer}>
                <div className={styles.themeToggleWrapper}>
                    <ThemeToggle />
                </div>

                <div className={`${styles.setupCard} animate-slide-up`}>
                    <div className={styles.header}>
                        <div className={styles.iconWrapper}>
                            <span className={styles.headerIcon}>DEV</span>
                        </div>
                        <h1 className={styles.title}>기본 개발 성향 설정</h1>
                        <p className={styles.subtitle}>
                            DevXP에 반영할 기본 프로필을 입력해 주세요.
                            <br />
                            역할과 목표, 주력 스택은 이후에도 설정에서 변경할 수 있습니다.
                        </p>
                    </div>

                    <form className={styles.formGrid} onSubmit={handleSubmit}>
                        <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                            <label className={styles.label}>
                                서비스 닉네임 <span className={styles.required}>*</span>
                            </label>
                            <input
                                required
                                className={styles.input}
                                value={profileForm.serviceNickname}
                                onChange={(event) =>
                                    setProfileForm((prev) => ({
                                        ...prev,
                                        serviceNickname: event.target.value,
                                    }))
                                }
                                placeholder="서비스에서 사용할 닉네임을 입력해 주세요"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>
                                주요 역할 <span className={styles.required}>*</span>
                            </label>
                            <div className={styles.selectWrapper}>
                                <select
                                    required
                                    className={styles.select}
                                    value={profileForm.role}
                                    onChange={(event) =>
                                        setProfileForm((prev) => ({ ...prev, role: event.target.value }))
                                    }
                                >
                                    <option value="" disabled>
                                        역할을 선택해 주세요
                                    </option>
                                    {roleOptions.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                                <span className={styles.selectCaret}>▼</span>
                            </div>
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>
                                현재 목표 <span className={styles.required}>*</span>
                            </label>
                            <div className={styles.selectWrapper}>
                                <select
                                    required
                                    className={styles.select}
                                    value={profileForm.goal}
                                    onChange={(event) =>
                                        setProfileForm((prev) => ({ ...prev, goal: event.target.value }))
                                    }
                                >
                                    <option value="" disabled>
                                        목표를 선택해 주세요
                                    </option>
                                    {goalOptions.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                                <span className={styles.selectCaret}>▼</span>
                            </div>
                        </div>

                        <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                            <label className={styles.label}>
                                주력 기술 스택
                                <span className={styles.labelHint}> 자주 사용하는 스택을 골라 주세요.</span>
                            </label>
                            <div className={styles.chipGrid}>
                                {stackOptions.map((option) => (
                                    <button
                                        key={option.value}
                                        type="button"
                                        className={`${styles.chip} ${
                                            selectedStacks.includes(option.value) ? styles.chipSelected : ''
                                        }`}
                                        onClick={() => toggleStack(option.value)}
                                    >
                                        <span>{option.icon ?? 'ST'}</span>
                                        {option.label}
                                        {selectedStacks.includes(option.value) && (
                                            <span className={styles.chipCheck}>OK</span>
                                        )}
                                    </button>
                                ))}
                            </div>
                            {selectedStacks.length > 0 && (
                                <p className={styles.chipSummary}>
                                    선택됨:{' '}
                                    {selectedStacks
                                        .map(
                                            (value) =>
                                                stackOptions.find((option) => option.value === value)?.label ?? value,
                                        )
                                        .join(', ')}
                                </p>
                            )}
                        </div>

                        <div className={styles.actionRow}>
                            <button
                                type="submit"
                                className={styles.submitBtn}
                                disabled={
                                    !profileForm.serviceNickname || !profileForm.role || !profileForm.goal || isSubmitting
                                }
                            >
                                {isSubmitting ? '저장 중...' : <>완료하고 시작하기 <span>&rarr;</span></>}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
};
