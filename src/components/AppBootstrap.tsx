import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';

export const AppBootstrap: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const bootstrap = useAuthStore((s) => s.bootstrap);
    const bootstrapped = useAuthStore((s) => s.bootstrapped);
    const [ready, setReady] = useState(bootstrapped);

    // Landing page (/) doesn't need auth — render immediately without waiting
    const isLandingPage = window.location.pathname === '/';

    useEffect(() => {
        let cancelled = false;
        (async () => {
            await bootstrap();
            if (!cancelled) setReady(true);
        })();
        return () => {
            cancelled = true;
        };
    }, [bootstrap]);

    if (!ready && !isLandingPage) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
                로딩 중…
            </div>
        );
    }
    return <>{children}</>;
};
