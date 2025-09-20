
import { useState, useEffect, useRef } from 'react';

export const useWakeLock = (isActive: boolean) => {
    const [isScreenOn, setIsScreenOn] = useState(false);
    const wakeLockRef = useRef<WakeLockSentinel | null>(null);

    useEffect(() => {
        const requestWakeLock = async () => {
            if ('wakeLock' in navigator && isActive) {
                try {
                    wakeLockRef.current = await navigator.wakeLock.request('screen');
                    setIsScreenOn(true);
                    wakeLockRef.current.addEventListener('release', () => {
                        setIsScreenOn(false);
                    });
                } catch (err) {
                    // Could be because the document is not visible
                    console.error('Failed to request WakeLock:', err);
                    setIsScreenOn(false);
                }
            }
        };

        const releaseWakeLock = async () => {
            if (wakeLockRef.current) {
                await wakeLockRef.current.release();
                wakeLockRef.current = null;
                setIsScreenOn(false);
            }
        };

        if (isActive) {
            requestWakeLock();
        } else {
            releaseWakeLock();
        }

        const handleVisibilityChange = () => {
            if (wakeLockRef.current !== null && document.visibilityState === 'visible') {
                requestWakeLock();
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        document.addEventListener('fullscreenchange', handleVisibilityChange);
        
        return () => {
            releaseWakeLock();
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            document.removeEventListener('fullscreenchange', handleVisibilityChange);
        };
    }, [isActive]);

    return { isScreenOn };
};
