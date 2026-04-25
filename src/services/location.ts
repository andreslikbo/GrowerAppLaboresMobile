import * as ExpoLocation from 'expo-location';

export interface LocationFix {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  flag: 'HIGH' | 'LOW';
}

export async function requestLocationPermission(): Promise<boolean> {
  const { status } = await ExpoLocation.requestForegroundPermissionsAsync();
  return status === 'granted';
}

export async function getHighAccuracyFix(opts: {
  timeoutMs: number;
  desiredAccuracy: number;
}): Promise<LocationFix | null> {
  const { status } = await ExpoLocation.getForegroundPermissionsAsync();
  if (status !== 'granted') return null;

  let bestReading: ExpoLocation.LocationObject | null = null;
  let resolved = false;

  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      if (!resolved) {
        resolved = true;
        if (bestReading) {
          resolve({
            latitude: bestReading.coords.latitude,
            longitude: bestReading.coords.longitude,
            accuracy: bestReading.coords.accuracy,
            flag: 'LOW',
          });
        } else {
          resolve(null);
        }
        subscription.then((s) => s.remove());
      }
    }, opts.timeoutMs);

    const subscription = ExpoLocation.watchPositionAsync(
      {
        accuracy: ExpoLocation.Accuracy.BestForNavigation,
        timeInterval: 1000,
        distanceInterval: 0,
      },
      (location) => {
        const acc = location.coords.accuracy;
        if (!bestReading || (acc !== null && acc < (bestReading.coords.accuracy ?? Infinity))) {
          bestReading = location;
        }
        if (acc !== null && acc <= opts.desiredAccuracy && !resolved) {
          resolved = true;
          clearTimeout(timer);
          resolve({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            accuracy: acc,
            flag: 'HIGH',
          });
          subscription.then((s) => s.remove());
        }
      }
    );
  });
}
