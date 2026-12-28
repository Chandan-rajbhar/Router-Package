import { useContext } from 'react';
import { RouterContext } from '../context/RouterContext.js';

/**
 * Returns the programmatic `navigate` function:
 * - navigate('/path', { replace?: boolean, state?: any })
 * - navigate(-1) / navigate(1) for history delta navigation
 */
export function useNavigate() {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error('useNavigate() must be used within a <Router> component.');
  }
  return context.navigate;
}
