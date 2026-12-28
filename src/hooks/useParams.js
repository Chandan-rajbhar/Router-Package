import { useContext } from 'react';
import { RouterContext, RouteContext } from '../context/RouterContext.js';

/**
 * Returns an object of dynamic route parameters for the current matched route.
 * Example: for route "/users/:id" and URL "/users/42", returns { id: "42" }.
 */
export function useParams() {
  const routerContext = useContext(RouterContext);
  if (!routerContext) {
    throw new Error('useParams() must be used within a <Router> component.');
  }
  const routeContext = useContext(RouteContext);
  return routeContext.params || {};
}
