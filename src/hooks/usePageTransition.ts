import { useContext } from 'react';
import { PageTransitionContext } from '../providers/PageTransitionProvider';

export function usePageTransition() {
  const context = useContext(PageTransitionContext);
  if (!context) throw new Error('usePageTransition requires PageTransitionProvider');
  return context;
}
