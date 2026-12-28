import { Children, isValidElement, useCallback, useEffect, useMemo, useState } from 'react';
import { RouterContext } from '../context/RouterContext.js';
import { normalizePath, parseTo } from '../utils/pathUtils.js';
import { Route } from './Route.js';
import { Routes } from './Routes.jsx';

function createKey() {
  return Math.random().toString(36).slice(2, 10);
}

function getWindowLocation() {
  if (typeof window === 'undefined') {
    return {
      pathname: '/',
      search: '',
      hash: '',
      state: null,
      key: 'default',
    };
  }

  const historyState = window.history.state;
  const userState =
    historyState && typeof historyState === 'object' && '__yaamiState' in historyState
      ? historyState.__yaamiState
      : historyState ?? null;
  const key =
    historyState && typeof historyState === 'object' && historyState.__yaamiKey
      ? historyState.__yaamiKey
      : 'default';

  return {
    pathname: normalizePath(window.location.pathname),
    search: window.location.search || '',
    hash: window.location.hash || '',
    state: userState,
    key,
  };
}

/**
 * Top-level Router component that manages URL state via the Browser History API
 * and provides routing context to all descendants.
 */
export function Router({ children }) {
  const [location, setLocation] = useState(getWindowLocation);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const handlePopState = () => {
      setLocation(getWindowLocation());
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback(
    (to, options = {}) => {
      if (typeof window === 'undefined') return;

      if (typeof to === 'number') {
        window.history.go(to);
        return;
      }

      const { replace = false, state = null } = options;
      const target = parseTo(to, location.pathname);
      const key = createKey();
      const wrappedState = {
        __yaamiKey: key,
        __yaamiState: state,
      };

      if (replace) {
        window.history.replaceState(wrappedState, '', target.fullPath);
      } else {
        window.history.pushState(wrappedState, '', target.fullPath);
      }

      setLocation({
        pathname: target.pathname,
        search: target.search,
        hash: target.hash,
        state,
        key,
      });
    },
    [location.pathname]
  );

  const contextValue = useMemo(
    () => ({
      location,
      navigate,
    }),
    [location, navigate]
  );

  // Support both <Routes><Route .../></Routes> and direct <Route .../> children inside <Router>
  const renderedChildren = useMemo(() => {
    const childArray = Children.toArray(children);
    const hasDirectRoutes = childArray.some(
      (child) => isValidElement(child) && child.type === Route
    );

    if (!hasDirectRoutes) {
      return children;
    }

    const nonRouteChildren = [];
    const directRouteChildren = [];

    for (const child of childArray) {
      if (isValidElement(child) && child.type === Route) {
        directRouteChildren.push(child);
      } else {
        nonRouteChildren.push(child);
      }
    }

    return (
      <>
        {nonRouteChildren}
        <Routes>{directRouteChildren}</Routes>
      </>
    );
  }, [children]);

  return <RouterContext.Provider value={contextValue}>{renderedChildren}</RouterContext.Provider>;
}
