
import { useState, useEffect } from 'react';

export const useGeolocation = (onPositionUpdate: (position: GeolocationPosition) => void) => {
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!navigator.geolocation) {
            setError('Geolocation is not supported by your browser.');
            return;
        }

        const options = {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0,
        };

        const onSuccess = (position: GeolocationPosition) => {
            setError(null);
            onPositionUpdate(position);
        };

        const onError = (err: GeolocationPositionError) => {
            switch (err.code) {
                case err.PERMISSION_DENIED:
                    setError("Location access denied. Please enable it in your browser settings.");
                    break;
                case err.POSITION_UNAVAILABLE:
                    setError("Location information is unavailable.");
                    break;
                case err.TIMEOUT:
                    setError("The request to get user location timed out.");
                    break;
                default:
                    setError("An unknown error occurred.");
                    break;
            }
        };

        const watcher = navigator.geolocation.watchPosition(onSuccess, onError, options);

        return () => {
            navigator.geolocation.clearWatch(watcher);
        };
    }, [onPositionUpdate]);

    return { error };
};
