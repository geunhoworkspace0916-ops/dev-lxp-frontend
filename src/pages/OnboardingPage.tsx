import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Background } from '../components/Background';
import { ThemeToggle } from '../components/ThemeToggle';
import styles from './OnboardingPage.module.css';

export const OnboardingPage: React.FC = () => {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(0);

    const steps = [
        {
            icon: '🔑',
            title: 'GitHub 가입 및 로그인',
            desc: 'GitHub 계정을 만들고 로그인하여 서비스를 시작하세요.',
            bg: 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.02))',
            border: 'rgba(255,255,255,0.1)',
            visual: (
                <div style={{ width: '100%' }}>
                    <div className={styles.mockBtn}>GitHub 로그인</div>
                    <div className={styles.mockBtnGroup}>
                        <div className={styles.mockBtnOutline}>회원가입</div>
                        <div className={styles.mockBtnOutline}>로그인</div>
                    </div>
                </div>
            )
        },
        {
            icon: '💻',
            title: 'GitHub 커밋 방법',
            desc: '개발 중인 코드의 커밋 내역을 GitHub에 기록하세요.',
            bg: 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.02))',
            border: 'rgba(255,255,255,0.1)',
            visual: (
                <div className={styles.mockTerminal}>
                    <div style={{ opacity: 0.5 }}>git commit -m "feat: 설명"</div>
                    <div>git commit -m "feat: [기능 설명]"</div>
                </div>
            )
        },
        {
            icon: '🧠',
            title: '프로젝트 생성 방법',
            desc: '프로젝트 정보를 입력하고 GitHub 리포지토리와 연동하세요.',
            bg: 'linear-gradient(135deg, rgba(236,72,153,0.2), rgba(236,72,153,0.05))',
            border: 'rgba(236,72,153,0.2)',
            visual: (
                <div className={styles.mockForm}>
                    <div className={styles.mockInput}></div>
                    <div className={styles.mockFormRow}>
                        <div className={styles.mockSelect}></div>
                        <div className={styles.mockSelect}></div>
                    </div>
                </div>
            )
        },
        {
            icon: '🤖',
            title: '리포지토리 분석 및 대기',
            desc: '리포지토리를 가져오는 동안 AI 분석 레포트 생성에 다소 시간이 소요될 수 있습니다.',
            bg: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(99,102,241,0.05))',
            border: 'rgba(99,102,241,0.2)',
            visual: (
                <div className={styles.mockLoadingContainer}>
                    <div className={styles.mockLoadingLine} style={{ width: '100%' }}></div>
                    <div className={styles.mockLoadingLine} style={{ width: '80%', animationDelay: '0.2s' }}></div>
                    <div className={styles.mockLoadingLine} style={{ width: '60%', animationDelay: '0.4s' }}></div>
                </div>
            )
        },
        {
            icon: '⚡',
            title: 'AI 코드 분석 결과 해석 및 풀이',
            desc: 'AI가 분석한 코드 문제점과 풀이를 확인하고 코드를 개선하세요.',
            bg: 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(245,158,11,0.05))',
            border: 'rgba(245,158,11,0.2)',
            visual: (
                <div className={styles.mockReport}>
                    <div className={styles.mockReportHeader}></div>
                    <div className={styles.mockReportCols}>
                        <div className={styles.mockReportCol} style={{ background: 'rgba(239,68,68,0.2)'}}></div>
                        <div className={styles.mockReportCol} style={{ background: 'rgba(59,130,246,0.2)'}}></div>
                    </div>
                </div>
            )
        }
    ];

    const ITEMS_PER_PAGE = 3;
    const totalPages = Math.ceil(steps.length / ITEMS_PER_PAGE);
    const visibleSteps = steps.slice(currentStep * ITEMS_PER_PAGE, (currentStep + 1) * ITEMS_PER_PAGE);

    const handleNext = () => {
        if (currentStep < totalPages - 1) setCurrentStep(c => c + 1);
    };

    const handlePrev = () => {
        if (currentStep > 0) setCurrentStep(c => c - 1);
    };

    const handleSumbit = (e: React.FormEvent | React.MouseEvent) => {
        e.preventDefault();
        navigate('/setup-profile'); // 온보딩 완료 시 개발 성향 설정으로 이동
    };

    return (
        <>
            {/* 온보딩 페이지 전용 오버라이드를 위해 Background를 직접 호출 */}
            <Background variant="auth" />
            
            <main className={styles.onboardingContainer}>
                <div className={styles.themeToggleWrapper}>
                    <ThemeToggle />
                </div>

                <h1>서비스 이용 안내</h1>
                <p className={styles.subtitle}>DevXP를 통해 프로젝트를 효율적으로 관리하고 성장하는 방법을 확인하세요.<br/>아래 단계를 따라 서비스를 시작해보세요.</p>

                <div className={styles.guideContainer}>
                    {visibleSteps.map((step) => (
                        <div className={`${styles.guideItem} animate-fade-in`} key={step.title}>
                            <div className={styles.guideIconWrapper} style={{ background: step.bg, borderColor: step.border }}>
                                <span className={styles.emojiIcon}>{step.icon}</span>
                            </div>
                            <div className={styles.guideContent}>
                                <h3 className={styles.guideTitle}>{step.title}</h3>
                                <p className={styles.guideDesc}>{step.desc}</p>
                            </div>
                            <div className={styles.guideVisual}>
                                {step.visual}
                            </div>
                        </div>
                    ))}
                </div>

                <div className={styles.progressIndicator}>
                    {[...Array(totalPages)].map((_, idx) => (
                        <div 
                            key={idx} 
                            className={`${styles.progressDot} ${idx === currentStep ? styles.active : ''} ${idx < currentStep ? styles.done : ''}`}
                        ></div>
                    ))}
                </div>

                <div className={styles.btnWrapper}>
                    {currentStep > 0 && (
                        <button type="button" className={`${styles.primaryBtn} ${styles.prevBtn}`} onClick={handlePrev} style={{ background: 'transparent', border: '1px solid var(--glass-border-widget)' }}>
                            &larr; 이전
                        </button>
                    )}
                    {currentStep < totalPages - 1 ? (
                        <button type="button" className={styles.primaryBtn} onClick={handleNext}>
                            다음 단계 <span>&rarr;</span>
                        </button>
                    ) : (
                        <button type="button" className={styles.primaryBtn} onClick={handleSumbit}>
                            시작하기 <span>&rarr;</span>
                        </button>
                    )}
                </div>
            </main>
        </>
    );
};
