import React, { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { analysisApi } from '../api/analysis';
import { useActiveProjectStore } from '../store/useActiveProjectStore';

type AnalysisReadyState = 'checking' | 'ready' | 'pending';

export const RequireAnalysisReady: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const navigate = useNavigate();
    const activeProjectId = useActiveProjectStore((s) => s.activeProjectId);
    const [status, setStatus] = useState<AnalysisReadyState>('checking');

    useEffect(() => {
        if (activeProjectId == null) return;

        let cancelled = false;
        setStatus('checking');

        (async () => {
            try {
                const res = await analysisApi.ready(activeProjectId);
                if (!cancelled) {
                    setStatus(res.ready ? 'ready' : 'pending');
                }
            } catch {
                // Keep existing behavior on ready-check failure and allow the page through.
                if (!cancelled) {
                    setStatus('ready');
                }
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [activeProjectId]);

    if (activeProjectId == null) {
        return <Navigate to="/my-projects" replace />;
    }

    if (status === 'checking') {
        return (
            <div style={overlayStyle} role="dialog" aria-modal="true" aria-busy="true">
                <div style={modalStyle}>
                    <div style={iconStyle}>...</div>
                    <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.4rem' }}>AI 분석 상태 확인 중</h2>
                    <p style={{ margin: 0, lineHeight: 1.6, opacity: 0.85 }}>
                        프로젝트 분석 결과를 확인하고 있습니다.
                    </p>
                </div>
            </div>
        );
    }

    if (status === 'pending') {
        return (
            <div style={overlayStyle} role="dialog" aria-modal="true">
                <div style={modalStyle}>
                    <div style={iconStyle}>!</div>
                    <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.4rem' }}>AI 분석 진행 중</h2>
                    <p style={{ margin: 0, lineHeight: 1.6, opacity: 0.85 }}>
                        이 프로젝트는 아직 최초 AI 분석이 완료되지 않았습니다.
                        <br />
                        <strong>보통 5~10분</strong> 정도 소요되니 잠시 후에 다시 시도해 주세요.
                    </p>
                    <button
                        onClick={() => navigate('/my-projects', { replace: true })}
                        style={buttonStyle}
                    >
                        프로젝트 목록으로 돌아가기
                    </button>
                </div>
            </div>
        );
    }

    return <>{children}</>;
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
    marginTop: '1.5rem',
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
