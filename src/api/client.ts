// 공용 fetch 래퍼.
// - 모든 요청에 credentials: 'include' (Refresh 쿠키)
// - useAuthStore의 accessToken을 Authorization 헤더로 자동 주입
// - 401 수신 시 reissue 1회 시도 후 재시도, 실패 시 /login 리다이렉트
// - 그 외 오류는 alert 로 표시

import { useAuthStore } from '../store/useAuthStore';

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || 'http://localhost:8080';

export class ApiError extends Error {
    status: number;
    data: unknown;
    constructor(status: number, message: string, data: unknown) {
        super(message);
        this.status = status;
        this.data = data;
    }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
    body?: unknown;
    // multipart/form-data 의 경우 body를 FormData 로 넘기면 Content-Type 자동 제거
    raw?: boolean;
    // 401 재시도 무한 루프 방지
    _retry?: boolean;
    // 이 호출은 인증이 필수 아님 (reissue 자체 등)
    skipAuth?: boolean;
    // 실패 시 alert 표시 여부
    silent?: boolean;
}

async function doFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { body, raw, _retry, skipAuth, silent, headers, ...rest } = options;

    const finalHeaders: Record<string, string> = {
        Accept: 'application/json',
        ...(headers as Record<string, string> | undefined),
    };

    let finalBody: BodyInit | undefined = undefined;
    if (body !== undefined) {
        if (body instanceof FormData) {
            finalBody = body;
        } else if (raw) {
            finalBody = body as BodyInit;
        } else {
            finalHeaders['Content-Type'] = 'application/json';
            finalBody = JSON.stringify(body);
        }
    }

    if (!skipAuth) {
        const token = useAuthStore.getState().accessToken;
        if (token) {
            finalHeaders.Authorization = `Bearer ${token}`;
        }
    }

    const url = path.startsWith('http') ? path : `${API_BASE_URL}${path}`;

    let res: Response;
    try {
        res = await fetch(url, {
            ...rest,
            headers: finalHeaders,
            body: finalBody,
            credentials: 'include',
        });
    } catch (e) {
        const msg = e instanceof Error ? e.message : 'Network error';
        if (!silent) alert(`네트워크 오류: ${msg}`);
        throw new ApiError(0, msg, null);
    }

    // 401 → reissue 후 재시도
    if (res.status === 401 && !_retry && !skipAuth) {
        const ok = await useAuthStore.getState().reissue();
        if (ok) {
            return doFetch<T>(path, { ...options, _retry: true });
        }
        useAuthStore.getState().clearTokens();
        // SPA 리다이렉트
        if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
            window.location.href = '/login';
        }
        throw new ApiError(401, '인증이 만료되었습니다.', null);
    }

    if (res.status === 204) {
        return undefined as T;
    }

    let data: unknown = null;
    const text = await res.text();
    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = text;
        }
    }

    if (!res.ok) {
        const message =
            (data && typeof data === 'object' && 'message' in data && typeof (data as { message: unknown }).message === 'string')
                ? (data as { message: string }).message
                : (res.status === 403 ? '접근 권한이 없거나 세션이 유효하지 않습니다.' : `HTTP ${res.status}`);
        
        if (!silent) {
            // 403이나 401은 세션 관련 오류이므로 너무 공격적인 alert보다는 콘솔 로그 권장이나 silent 처리
            if (res.status === 403) {
                console.warn(`[API 403] ${path}: ${message}`);
            } else {
                alert(`요청 실패: ${message}`);
            }
        }
        throw new ApiError(res.status, message, data);
    }

    return data as T;
}

export const apiClient = {
    get: <T>(path: string, options?: Omit<RequestOptions, 'body'>) =>
        doFetch<T>(path, { ...options, method: 'GET' }),
    post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'body'>) =>
        doFetch<T>(path, { ...options, method: 'POST', body }),
    put: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'body'>) =>
        doFetch<T>(path, { ...options, method: 'PUT', body }),
    patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'body'>) =>
        doFetch<T>(path, { ...options, method: 'PATCH', body }),
    delete: <T>(path: string, options?: Omit<RequestOptions, 'body'>) =>
        doFetch<T>(path, { ...options, method: 'DELETE' }),
};
