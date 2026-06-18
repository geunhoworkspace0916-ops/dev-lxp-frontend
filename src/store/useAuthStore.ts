// 메모리 기반 access token 저장소.
// - Refresh 토큰은 HttpOnly 쿠키로 백엔드가 관리
// - accessTokenExpiredAt 기준 "만료 3분 전" 자동 reissue 타이머 구동
// - 앱 부팅 시 reissue 한 번 호출해서 기존 로그인 세션 복구
// - reissue 동시 호출 dedup: rotation 환경에서 병렬 reissue로 refresh cookie 무효화 방지

import { create } from 'zustand';
import { API_BASE_URL } from '../api/client';
import type { AccessTokenReissueResponse } from '../api/types';
import { useUserStore } from './useUserStore';

const REFRESH_MARGIN_MS = 3 * 60 * 1000; // 만료 3분 전에 재발급
// 만료 시간 파싱 실패 시 폴백 (token lifetime 15분 기준, 3분 마진 적용)
const REFRESH_FALLBACK_MS = 12 * 60 * 1000;

function parseLocalDateTimeToMs(s: string | null | undefined): number | null {
    if (!s) return null;
    // 백엔드 LocalDateTime 은 타임존 없음 → 서버와 클라이언트가 같은 타임존이라 가정
    // 나노초 등 밀리초 이하 자리수 제거 (비표준 형식 대응)
    const normalized = s.replace(/(\.\d{3})\d+/, '$1');
    const d = new Date(normalized);
    const t = d.getTime();
    return Number.isFinite(t) ? t : null;
}

interface AuthState {
    accessToken: string | null;
    accessTokenExpiresAtMs: number | null;
    /** 프로필 설정 미완료 여부 — reissue 응답에서 수신 */
    needsProfileSetup: boolean | null;
    /** GitHub App 설치 연동 여부 — reissue 응답에서 수신 */
    githubInstalled: boolean | null;
    // 부팅 시 reissue 완료 여부
    bootstrapped: boolean;
    refreshTimer: ReturnType<typeof setTimeout> | null;

    setTokens: (res: AccessTokenReissueResponse) => void;
    clearTokens: () => void;
    /**
     * refresh 쿠키로 reissue 호출. 성공 시 true.
     * - apiClient 를 거치지 않고 직접 fetch (무한 루프 방지)
     * - 동시에 여러 곳에서 호출되면 단일 HTTP 요청으로 dedup (rotation 충돌 방지)
     */
    reissue: () => Promise<boolean>;
    bootstrap: () => Promise<void>;
    scheduleAutoRefresh: () => void;
    stopAutoRefresh: () => void;
}

// reissue 진행 중인 Promise를 공유해 동시 호출을 단일 요청으로 dedup
// rotation 환경에서 병렬 reissue 요청이 refresh cookie를 무효화하는 문제 방지
let reissueInFlight: Promise<boolean> | null = null;

export const useAuthStore = create<AuthState>((set, get) => ({
    accessToken: null,
    accessTokenExpiresAtMs: null,
    needsProfileSetup: null,
    githubInstalled: null,
    bootstrapped: false,
    refreshTimer: null,

    setTokens: (res) => {
        set({
            accessToken: res.accessToken,
            accessTokenExpiresAtMs: parseLocalDateTimeToMs(res.accessTokenExpiredAt),
            needsProfileSetup: res.needsProfileSetup,
            githubInstalled: res.githubInstalled,
        });
        get().scheduleAutoRefresh();
    },

    clearTokens: () => {
        get().stopAutoRefresh();
        set({
            accessToken: null,
            accessTokenExpiresAtMs: null,
            needsProfileSetup: null,
            githubInstalled: null,
        });
    },

    reissue: () => {
        if (reissueInFlight) return reissueInFlight;

        reissueInFlight = (async () => {
            try {
                const res = await fetch(`${API_BASE_URL}/api/v1/auth/reissue`, {
                    method: 'POST',
                    credentials: 'include',
                    headers: { Accept: 'application/json' },
                });
                if (!res.ok) return false;
                const data = (await res.json()) as AccessTokenReissueResponse;
                get().setTokens(data);
                return true;
            } catch {
                return false;
            } finally {
                reissueInFlight = null;
            }
        })();

        return reissueInFlight;
    },

    bootstrap: async () => {
        if (get().bootstrapped) return;
        const success = await get().reissue();
        if (success) {
            try {
                // 프로필 설정이 이미 완료된 유저인 경우에만 상세 정보 자동 동기화
                if (!get().needsProfileSetup) {
                    await useUserStore.getState().fetchMe({ silent: true });
                }
            } catch (e) {
                console.error('Failed to fetch user info during bootstrap', e);
            }
        }
        set({ bootstrapped: true });
    },

    scheduleAutoRefresh: () => {
        get().stopAutoRefresh();
        const expMs = get().accessTokenExpiresAtMs;
        // 만료 시간 파싱 성공 시: 만료 3분 전에 재발급
        // 파싱 실패 시: 폴백 타이머로 proactive refresh 보장 (token 만료 후 reactive reissue 방지)
        const delay = expMs != null
            ? Math.max(expMs - Date.now() - REFRESH_MARGIN_MS, 1000)
            : REFRESH_FALLBACK_MS;
        const timer = setTimeout(() => {
            void get().reissue();
        }, delay);
        set({ refreshTimer: timer });
    },

    stopAutoRefresh: () => {
        const timer = get().refreshTimer;
        if (timer) clearTimeout(timer);
        set({ refreshTimer: null });
    },
}));
