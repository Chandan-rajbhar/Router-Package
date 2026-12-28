import { useContext } from 'react';
import { RouterContext } from '../context/RouterContext.js';

/**
 * Returns the current location object:
 * { pathname, search, hash, state, key }
 */
export function useLocation() {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error('useLocation() must be used within a <Router> component.');
  }
  return context.location;
}
