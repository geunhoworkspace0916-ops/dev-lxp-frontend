import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { ThemeToggle } from '../components/ThemeToggle';
import { githubOAuthUrl } from '../api/auth';
import { useAuthStore } from '../store/useAuthStore';
import loginStyles from './LoginPage.module.css'; // 공통 컴포넌트 재사용
import styles from './SignUpPage.module.css'; // SignUp 전용 스타일


export const SignUpPage: React.FC = () => {
    const navigate = useNavigate();
    const accessToken = useAuthStore((s) => s.accessToken);

    React.useEffect(() => {
        if (accessToken) {
            navigate('/my-projects', { replace: true });
        }
    }, [accessToken, navigate]);

    const handleGithubSignup = () => {
        window.location.href = githubOAuthUrl();
    };

    return (
        <AuthLayout>
            <section className={loginStyles.heroSection}>
                <div className={loginStyles.brand}>
                    <div className={loginStyles.brandIcon}>
                        <svg viewBox="0 0 24 24">
                            <path
                                d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinejoin="round"
                                fill="none"
                            />
                        </svg>
                    </div>
                    <div className={loginStyles.brandName}>DevXP</div>
                </div>

                <h1>매일 쓰는 코드,<br />나를 증명하는 레벨</h1>
                <p>어제보다 성장한 나를 잔디가 아닌 레벨로 확인하세요. DevXP에서 여정을 시작합니다.</p>

                <div className={styles.features}>
                    <div className={styles.featureItem}>
                        <div className={styles.featureIcon}>🚀</div>
                        <div className={styles.featureText}>
                            <h4>커밋 = 경험치</h4>
                            <p>작은 코드 수정도 모두 성장의 발자취가 됩니다.</p>
                        </div>
                    </div>
                    <div className={styles.featureItem}>
                        <div className={styles.featureIcon}>🤖</div>
                        <div className={styles.featureText}>
                            <h4>사수같은 코드 리뷰</h4>
                            <p>단순 오타 수정이 아닌, 아키텍처와 패턴을 리뷰받으세요.</p>
                        </div>
                    </div>
                </div>
            </section>

            <section className={loginStyles.authSection}>
                <div className={loginStyles.themeToggleWrapper}>
                    <ThemeToggle />
                </div>

                <div className={loginStyles.loginCard}>
                    <h2>회원가입</h2>
                    <p>이미 진행 중인 성장이 있다면, GitHub 연동으로 불러오세요.</p>

                    <div className={styles.authActions}>
                        <button
                            className={styles.githubMainBtn}
                            onClick={handleGithubSignup}
                        >
                            <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.379.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.161 22 16.418 22 12c0-5.523-4.477-10-10-10z"></path>
                            </svg>
                            GitHub 계정 연동하여 시작하기
                        </button>
                    </div>

                    <div className={loginStyles.signupPrompt}>
                        이미 계정이 있으신가요? <a href="#" onClick={(e) => { e.preventDefault(); navigate('/login'); }}>로그인</a>
                    </div>
                </div>
            </section>
        </AuthLayout>
    );
};
