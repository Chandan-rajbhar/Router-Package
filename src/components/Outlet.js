import { useContext } from 'react';
import { RouteContext } from '../context/RouterContext.js';

/**
 * Renders the matched child route element in a nested route hierarchy.
 */
export function Outlet() {
  const { outlet } = useContext(RouteContext);
  return outlet ?? null;
}
