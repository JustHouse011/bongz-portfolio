import { useSyncExternalStore } from 'react';
const query = '(pointer: fine) and (min-width: 601px)';
const subscribe = (callback: () => void) => {
  const media = matchMedia(query);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
};
export function useFinePointer() {
  return useSyncExternalStore(subscribe, () => matchMedia(query).matches, () => false);
}
