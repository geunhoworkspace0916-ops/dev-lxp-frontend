import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { useAuthStore } from '../store/useAuthStore';
import { githubApi } from '../api/github';
import styles from './GithubAppInstallPage.module.css';

/**
 * OAuth 콜백 랜딩 페이지.
 *
 * AppBootstrap 에서 /auth/reissue 가 이미 1회 실행된 상태로 진입.
 * bootstrapped 되자마자 reissue 응답의 needsProfileSetup / githubInstalled 를 확인해 분기.
 *
 * 분기 순서:
 *  1. accessToken 없음          → /login
 *  2. needsProfileSetup === true → /setup-profile  (프로필 미완료)
 *  3. githubInstalled === true   → /dashboard       (이미 연동 완료)
 *  4. 그 외                      → 설치 UI 표시 (installUrl 획득 후 버튼 활성화)
 */
export const GithubAppInstallPage: React.FC = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [installUrl, setInstallUrl] = useState<string | null>(null);
    const bootCheckedRef = useRef(false);

    const accessToken = useAuthStore((s) => s.accessToken);
    const needsProfileSetup = useAuthStore((s) => s.needsProfileSetup);
    const githubInstalled = useAuthStore((s) => s.githubInstalled);
    const bootstrapped = useAuthStore((s) => s.bootstrapped);

    useEffect(() => {
        if (!bootstrapped) return;
        if (bootCheckedRef.current) return;
        bootCheckedRef.current = true;

        // 1. 토큰 미획득 → 로그인 필요
        if (!accessToken) {
            navigate('/login', { replace: true });
            return;
        }

        // 2. 프로필 미완료 → 온보딩/서비스 안내 먼저
        if (needsProfileSetup) {
            navigate('/onboarding', { replace: true });
            return;
        }

        // 3. GitHub App 이미 연동 완료 → 프로젝트 목록
        if (githubInstalled) {
            navigate('/my-projects', { replace: true });
            return;
        }

        // 4. 미설치 → installUrl 획득
        (async () => {
            try {
                const returnTo = '/install-app';
                const res = await githubApi.installationsAvailable(returnTo, { silent: true });
                if (res.installed) {
                    // 설치 완료됨을 스토어에 반영하여 가드들이 즉시 인지하게 함
                    useAuthStore.setState({ githubInstalled: true });
                    navigate('/my-projects', { replace: true });
                } else {
                    setInstallUrl(res.installUrl ?? null);
                }
            } catch {
                // 네트워크 실패 등 — 현 화면 유지, 재시도 유도
            }
        })();
    }, [bootstrapped, accessToken, needsProfileSetup, githubInstalled, navigate]);

    const handleInstall = () => {
        if (!installUrl) {
            alert('설치 URL 을 가져올 수 없습니다. 잠시 후 다시 시도해 주세요.');
            return;
        }
        setIsLoading(true);
        window.location.href = installUrl;
    };

    return (
        <AuthLayout>
            <div className={styles.installContainer}>

                <div className={styles.installCard}>
                    <div className={styles.iconConnection}>
                        <div className={styles.iconWrapper}>
                            <svg viewBox="0 0 24 24" width="36" height="36" fill="currentColor">
                                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.379.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.161 22 16.418 22 12c0-5.523-4.477-10-10-10z"></path>
                            </svg>
                        </div>
                        <div className={styles.connectionLine}>
                            <div className={styles.animatedDot}></div>
                        </div>
                        <div className={`${styles.iconWrapper} ${styles.brandIcon}`}>
                            <svg viewBox="0 0 24 24" width="32" height="32">
                                <path
                                    d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinejoin="round"
                                    fill="none"
                                />
                            </svg>
                        </div>
                    </div>

                    <div className={styles.textContent}>
                        <h2>GitHub 연동 및 앱 설치</h2>
                        <p className={styles.subtitle}>
                            DevXP의 모든 기능(경험치 획득, 잔디 분석, AI 퀘스트)을 사용하려면<br/>권한 연동이 필요합니다.
                        </p>
                    </div>

                    <div className={styles.permissionsBox}>
                        <h3>요청 권한</h3>
                        <ul>
                            <li><span className={styles.checkIcon}>✓</span> 활동 내역 및 커밋 기록 접근 (Read-only)</li>
                            <li><span className={styles.checkIcon}>✓</span> 분석용 퍼블릭 리포지토리 접근</li>
                            <li><span className={styles.checkIcon}>✓</span> GitHub 웹훅을 통한 실시간 성장 트래킹</li>
                        </ul>
                    </div>

                    <button
                        className={`${styles.installButton} ${isLoading ? styles.loading : ''}`}
                        onClick={handleInstall}
                        disabled={isLoading || !installUrl}
                    >
                        {isLoading ? (
                            <div className={styles.spinner}></div>
                        ) : (
                            installUrl ? '권한 부여 및 앱 설치하기' : '설치 상태 확인 중…'
                        )}
                    </button>

                    <p className={styles.secureNotice}>
                        🔒 DevXP는 소스 코드를 무단 수집하지 않고, 분석에 필요한 최소한의 데이터만 가져옵니다.
                    </p>
                </div>
            </div>
        </AuthLayout>
    );
};
