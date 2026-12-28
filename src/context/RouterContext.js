import { createContext } from 'react';

/**
 * Core navigation context provided by <Router>.
 * Holds current location and the programmatic navigate function.
 */
export const RouterContext = createContext(null);

/**
 * Route-level context provided for each matched route in a branch.
 * Holds accumulated route params, current matched pathname, and the nested <Outlet> element.
 */
export const RouteContext = createContext({
  params: {},
  pathname: '/',
  outlet: null,
});
