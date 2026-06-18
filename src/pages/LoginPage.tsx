import React from 'react';

import { AuthLayout } from '../components/AuthLayout';
import { ThemeToggle } from '../components/ThemeToggle';
import { githubOAuthUrl } from '../api/auth';

import styles from './LoginPage.module.css';

export const LoginPage: React.FC = () => {



    const handleGithubLogin = () => {
        // 백엔드 OAuth 엔드포인트로 top-level 네비게이션.
        // 성공 시 백엔드가 front-redirect-url(/install-app)로 리다이렉트하며 Refresh 쿠키를 세팅함.
        window.location.href = githubOAuthUrl();
    };

    return (
        <AuthLayout>
            <section className={styles.heroSection}>
                <div className={styles.heroDecoration}></div>
                <div className={styles.brand}>
                    <div className={styles.brandIcon}>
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
                    <div className={styles.brandName}>DevXP</div>
                </div>

                <h1>나만의 개발 여정,<br />경험치가 되다</h1>
                <p>단순한 커밋 기록을 넘어, 내 성장을 게임처럼 즐겁게 증명하세요. 진짜 실력을 키우는 AI 조언자가 성장을 돕습니다.</p>

                <ul className={styles.featureList}>
                    <li>🌱 일일 커밋과 알고리즘 풀이로 쌓이는 내 포트폴리오</li>
                    <li>👾 목표 달성이 즐거워지는 퀘스트 & 배지 시스템</li>
                    <li>💡 정답 대신 '설계와 구조'를 고민하게 만드는 AI 리뷰</li>
                </ul>
            </section>

            <section className={styles.authSection}>
                <div className={styles.themeToggleWrapper}>
                    <ThemeToggle />
                </div>

                <div className={styles.loginCard}>
                    <h2>로그인</h2>
                    <p>GitHub 계정으로 즉시 성장의 여정을 시작하세요.</p>

                    <div className={styles.authActions}>
                        <button
                            className={styles.githubMainBtn}
                            onClick={handleGithubLogin}
                        >
                            <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.379.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.161 22 16.418 22 12c0-5.523-4.477-10-10-10z"></path>
                            </svg>
                            GitHub으로 1초 로그인
                        </button>
                    </div>


                </div>
            </section>
        </AuthLayout>
    );
};
