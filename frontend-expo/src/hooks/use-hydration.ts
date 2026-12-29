import { useSyncExternalStore } from 'react';
import { useWindowDimensions } from 'react-native';

const subscribeOnce = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

// Web renders on the server before the browser knows its viewport or time zone.
export function useHydrated() {
  return useSyncExternalStore(subscribeOnce, clientReady, serverReady);
}

export function useResponsiveWidth() {
  const { width } = useWindowDimensions();
  const hydrated = useHydrated();
  return hydrated ? width : 0;
}

export function localToday() {
  const date = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
}

export function useTodayLabel() {
  const today = useLocalToday();
  if (!today) return '';
  const [year, month, day] = today.split('-');
  return day + '/' + month + '/' + year;
}

const subscribeToDay = (notify: () => void) => {
  const timer = setInterval(notify, 60_000);
  return () => clearInterval(timer);
};
export function useLocalToday() {
  return useSyncExternalStore(subscribeToDay, localToday, () => '');
}
