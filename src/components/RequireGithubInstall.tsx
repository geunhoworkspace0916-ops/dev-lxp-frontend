// 인증 이후 접근 가능한 모든 페이지를 감싸는 게이트.
// - githubInstalled(store) 를 초기값으로 사용 → 불필요한 API 재호출 제거
// - store 값이 false/null 인 경우에만 GET /api/v1/github/installations/available 호출
// - installed === false 면 오버레이 모달로 차단 (children 위에 렌더)
// - 응답 실패(네트워크 등)는 일시적이라 보고 차단하지 않음

import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { githubApi } from '../api/github';
import { useAuthStore } from '../store/useAuthStore';

export const RequireGithubInstall: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const githubInstalledFromStore = useAuthStore((s) => s.githubInstalled);
    const location = useLocation();

    // reissue 에서 이미 true 임을 알고 있으면 즉시 통과 (API 호출 불필요)
    const [blocked, setBlocked] = useState(githubInstalledFromStore === false);
    const [installUrl, setInstallUrl] = useState<string | null>(null);

    useEffect(() => {
        // store에 이미 installed=true 가 확인된 경우 API 호출 스킵
        if (githubInstalledFromStore === true) return;

        let cancelled = false;
        (async () => {
            try {
                const returnTo = `${location.pathname}${location.search}${location.hash}` || '/install-app';
                const res = await githubApi.installationsAvailable(returnTo);
                if (!cancelled) {
                    if (!res.installed) {
                        setBlocked(true);
                        setInstallUrl(res.installUrl ?? null);
                    } else {
                        // API 결과 기준 설치 완료 -> 스토어 업데이트 및 차단 해제
                        useAuthStore.setState({ githubInstalled: true });
                        setBlocked(false);
                    }
                }
            } catch {
                // 조회 실패 시 차단하지 않음
            }
        })();
        return () => { cancelled = true; };
    }, [githubInstalledFromStore, location.hash, location.pathname, location.search]);

    const go = () => {
        if (!installUrl) {
            alert('설치 URL 을 가져올 수 없습니다. 잠시 후 다시 시도해 주세요.');
            return;
        }
        window.location.href = installUrl;
    };

    return (
        <>
            {children}
            {blocked && (
                <div style={overlayStyle} role="dialog" aria-modal="true">
                    <div style={modalStyle}>
                        <div style={iconStyle}>🔒</div>
                        <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.4rem' }}>GitHub App 설치가 필요합니다</h2>
                        <p style={{ margin: 0, lineHeight: 1.6, opacity: 0.85 }}>
                            DevXP 서비스를 이용하려면 먼저 GitHub App 을 설치하고 권한을 부여해야 합니다.
                            <br />아래 버튼으로 이동해 설치를 완료해 주세요.
                        </p>
                        <ul style={{ textAlign: 'left', margin: '1rem 0 1.25rem', paddingLeft: '1.25rem', opacity: 0.85 }}>
                            <li>활동 내역 및 커밋 기록 접근 (Read-only)</li>
                            <li>분석용 리포지토리 접근</li>
                            <li>GitHub 웹훅을 통한 실시간 성장 트래킹</li>
                        </ul>
                        <button onClick={go} disabled={!installUrl} style={buttonStyle}>
                            {installUrl ? 'GitHub App 설치하기' : '설치 URL 로딩 중…'}
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

const overlayStyle: React.CSSProperties = {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0, 0, 0, 0.72)',
    backdropFilter: 'blur(6px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
};

const modalStyle: React.CSSProperties = {
    maxWidth: 480,
    width: '90%',
    padding: '2rem',
    borderRadius: 16,
    background: 'var(--glass-surface-main, #1f2937)',
    color: 'var(--text-primary, #f1f5f9)',
    border: '1px solid rgba(255,255,255,0.08)',
    boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
    textAlign: 'center',
};

const iconStyle: React.CSSProperties = {
    fontSize: '2.25rem',
    marginBottom: '0.5rem',
};

const buttonStyle: React.CSSProperties = {
    padding: '12px 24px',
    borderRadius: 10,
    background: '#6366f1',
    color: '#fff',
    border: 'none',
    fontWeight: 600,
    cursor: 'pointer',
    fontSize: '1rem',
    width: '100%',
};
