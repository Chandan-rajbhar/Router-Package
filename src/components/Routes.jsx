import { Children, isValidElement, useMemo } from 'react';
import { RouteContext } from '../context/RouterContext.js';
import { useLocation } from '../hooks/useLocation.js';
import { matchRoutes } from '../utils/pathUtils.js';
import { Route } from './Route.js';

/**
 * Convert <Route> React elements into a normalized route configuration tree.
 */
function createRoutesFromChildren(children) {
  const routes = [];

  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;

    if (child.type !== Route) {
      throw new Error(
        `[${typeof child.type === 'string' ? child.type : child.type?.name || 'Component'}] is not a <Route> component. All children of <Routes> must be <Route>.`
      );
    }

    const { path, index, element, children: nestedChildren } = child.props;
    const route = {
      path,
      index: Boolean(index),
      element: element ?? null,
    };

    if (nestedChildren) {
      route.children = createRoutesFromChildren(nestedChildren);
    }

    routes.push(route);
  });

  return routes;
}

/**
 * Renders the best matching <Route> for the current location.
 */
export function Routes({ children }) {
  const location = useLocation();

  const routeTree = useMemo(() => createRoutesFromChildren(children), [children]);

  const matches = useMemo(
    () => matchRoutes(routeTree, location.pathname),
    [routeTree, location.pathname]
  );

  if (!matches || matches.length === 0) {
    return null;
  }

  // Accumulate params across all matched levels (parent + children)
  const mergedParams = matches.reduce((acc, match) => {
    return { ...acc, ...match.params };
  }, {});

  // Build nested RouteContext providers from innermost to outermost
  return matches.reduceRight((outlet, match) => {
    return (
      <RouteContext.Provider
        value={{
          params: mergedParams,
          pathname: match.pathname,
          outlet,
        }}
      >
        {match.route.element}
      </RouteContext.Provider>
    );
  }, null);
}
