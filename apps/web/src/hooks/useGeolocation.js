import { useState, useCallback } from 'react';

export function useGeolocation() {
  const [coordinates, setCoordinates] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const getLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('La geolocalización no es soportada por este navegador.');
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoordinates({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
        setLoading(false);
      },
      (err) => {
        let msg = 'Ocurrió un error al obtener la ubicación.';
        if (err.code === 1) {
          msg = 'Permiso de ubicación denegado. Por favor, actívalo en tu dispositivo.';
        } else if (err.code === 2) {
          msg = 'Ubicación no disponible (señal GPS débil).';
        } else if (err.code === 3) {
          msg = 'Tiempo de espera agotado al obtener la ubicación.';
        }
        setError(msg);
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }, []);

  return { coordinates, error, loading, getLocation, setCoordinates };
}
