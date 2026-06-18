import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

/**
 * 인증 가드.
 * 1. bootstrapped 이전 → null 반환 (AppBootstrap이 로딩 처리)
 * 2. accessToken 없음 → /login
 * 3. needsProfileSetup === true → /onboarding (프로필 미완료 유저, 셋업 경로 제외)
 * 4. needsProfileSetup === false → /setup-profile 또는 /onboarding 접근 시 /my-projects 리다이렉트
 * 5. 통과 → children 렌더
 */
export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const accessToken = useAuthStore((s) => s.accessToken);
    const needsProfileSetup = useAuthStore((s) => s.needsProfileSetup);
    const bootstrapped = useAuthStore((s) => s.bootstrapped);
    const location = useLocation();

    // 아직 bootstrap(reissue) 완료 전이면 AppBootstrap이 로딩 UI 처리하므로 여기선 null
    if (!bootstrapped) return null;

    if (!accessToken) {
        return <Navigate to="/login" replace />;
    }

    // 프로필 설정이 필요한데 셋업 관련 경로가 아니면 온보딩으로 리다이렉트
    const isSetupPath = location.pathname === '/setup-profile' || location.pathname === '/onboarding';
    if (needsProfileSetup === true && !isSetupPath) {
        return <Navigate to="/onboarding" replace />;
    }

    // 이미 설정 완료한 유저가 /setup-profile 또는 /onboarding에 접근하면 메인으로
    const isOnboardingOrSetup = location.pathname === '/setup-profile' || location.pathname === '/onboarding';
    if (needsProfileSetup === false && isOnboardingOrSetup) {
        return <Navigate to="/my-projects" replace />;
    }

    return <>{children}</>;
};
