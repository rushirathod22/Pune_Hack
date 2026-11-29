import { useCallback, useEffect, useRef, useState } from 'react';
import type { RealLocationState } from '../types/map';

const INITIAL_STATE: RealLocationState = {
  status: 'LOCATION_NOT_ENABLED',
  coords: null,
  accuracyMeters: null,
  errorMessage: null,
};

export function useRealLocation() {
  const [state, setState] = useState<RealLocationState>(INITIAL_STATE);
  const watchIdRef = useRef<number | null>(null);

  const stopLocation = useCallback(() => {
    if (watchIdRef.current !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setState(INITIAL_STATE);
  }, []);

  const requestLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setState({
        status: 'LOCATION_UNAVAILABLE',
        coords: null,
        accuracyMeters: null,
        errorMessage: 'Geolocation is not supported by this browser.',
      });
      return;
    }

    setState({
      status: 'REQUESTING_LOCATION',
      coords: null,
      accuracyMeters: null,
      errorMessage: null,
    });

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setState({
          status: 'LOCATION_AVAILABLE',
          coords: [pos.coords.longitude, pos.coords.latitude],
          accuracyMeters: pos.coords.accuracy ?? null,
          errorMessage: null,
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setState({
            status: 'LOCATION_PERMISSION_DENIED',
            coords: null,
            accuracyMeters: null,
            errorMessage: 'Location permission denied. Continuing in Demo Journey mode.',
          });
        } else if (err.code === err.TIMEOUT) {
          setState({
            status: 'LOCATION_STALE',
            coords: null,
            accuracyMeters: null,
            errorMessage: 'Location request timed out. Continuing in Demo Journey mode.',
          });
        } else {
          setState({
            status: 'LOCATION_UNAVAILABLE',
            coords: null,
            accuracyMeters: null,
            errorMessage: 'Location currently unavailable.',
          });
        }
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 8000 }
    );
  }, []);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  return {
    realLocation: state,
    requestLocation,
    stopLocation,
  };
}
