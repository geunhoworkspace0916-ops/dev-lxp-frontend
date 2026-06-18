import React, { useEffect } from 'react';
import { useNotificationStore } from '../store/useNotificationStore';
import { useSocialStore } from '../store/useSocialStore';

/**
 * 전역 사이드 이펙트 관리 컴포넌트.
 * 인증된 환경의 최상위 라우터(App.tsx)에서 한 번만 마운트되어,
 * 탭을 이동해도 언마운트되지 않고 SSE 연결 및 글로벌 상태 업데이트를 유지합니다.
 */
export const GlobalEffects: React.FC = () => {
    const { initSse, clearSse, fetchUnread } = useNotificationStore();
    const { fetchInvites } = useSocialStore();

    useEffect(() => {
        // 최초 마운트 시 읽지 않은 알림 1회 로드
        void fetchUnread();

        // SSE 알림 리스너 등록
        void initSse();
        
        // 내 팀 초대 내역 최초 로드
        void fetchInvites();

        return () => {
            clearSse();
        };
    }, [initSse, clearSse, fetchUnread, fetchInvites]);

    return null;
};
