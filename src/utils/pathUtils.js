/**
 * Normalize a URL pathname:
 * - Ensures a leading slash
 * - Collapses consecutive slashes
 * - Removes trailing slashes (except for root "/")
 */
export function normalizePath(path = '/') {
  if (typeof path !== 'string' || path.trim() === '') {
    return '/';
  }
  let normalized = path.replace(/\/+/g, '/');
  if (!normalized.startsWith('/')) {
    normalized = '/' + normalized;
  }
  if (normalized.length > 1 && normalized.endsWith('/')) {
    normalized = normalized.slice(0, -1);
  }
  return normalized;
}

/**
 * Split a normalized pathname into non-empty segments.
 */
export function splitSegments(pathname) {
  const normalized = normalizePath(pathname);
  if (normalized === '/') return [];
  return normalized.slice(1).split('/');
}

/**
 * Join a parent path and a child path into a normalized absolute path.
 */
export function joinPaths(parentPath, childPath) {
  const base = normalizePath(parentPath);
  if (!childPath || childPath === '/') {
    return base;
  }
  if (childPath.startsWith('/')) {
    return normalizePath(childPath);
  }
  return normalizePath(base === '/' ? `/${childPath}` : `${base}/${childPath}`);
}

/**
 * Resolve a target `to` (string or location object) against the current pathname.
 */
export function parseTo(to, currentPathname = '/') {
  if (typeof to === 'object' && to !== null) {
    const pathname = to.pathname
      ? resolveRelativePath(to.pathname, currentPathname)
      : normalizePath(currentPathname);
    const search = to.search
      ? to.search.startsWith('?')
        ? to.search
        : `?${to.search}`
      : '';
    const hash = to.hash
      ? to.hash.startsWith('#')
        ? to.hash
        : `#${to.hash}`
      : '';
    return {
      pathname,
      search,
      hash,
      fullPath: `${pathname}${search}${hash}`,
    };
  }

  if (typeof to !== 'string') {
    throw new TypeError(`Invalid navigation target: expected string or object, got ${typeof to}`);
  }

  let remaining = to;
  let hash = '';
  let search = '';

  const hashIndex = remaining.indexOf('#');
  if (hashIndex !== -1) {
    hash = remaining.slice(hashIndex);
    remaining = remaining.slice(0, hashIndex);
  }

  const searchIndex = remaining.indexOf('?');
  if (searchIndex !== -1) {
    search = remaining.slice(searchIndex);
    remaining = remaining.slice(0, searchIndex);
  }

  const pathname = remaining
    ? resolveRelativePath(remaining, currentPathname)
    : normalizePath(currentPathname);

  return {
    pathname,
    search,
    hash,
    fullPath: `${pathname}${search}${hash}`,
  };
}

/**
 * Resolve relative paths like "profile", "./settings", "../users" against currentPathname.
 */
export function resolveRelativePath(toPathname, currentPathname = '/') {
  if (toPathname.startsWith('/')) {
    return normalizePath(toPathname);
  }

  const baseSegments = splitSegments(currentPathname);
  const relSegments = toPathname.split('/');

  for (const seg of relSegments) {
    if (seg === '' || seg === '.') continue;
    if (seg === '..') {
      baseSegments.pop();
    } else {
      baseSegments.push(seg);
    }
  }

  return normalizePath('/' + baseSegments.join('/'));
}

/**
 * Safe URI component decoding that falls back to the raw string if malformed.
 */
function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/**
 * Match a route pattern against a pathname.
 * Supports:
 * - Static segments: /users/profile
 * - Dynamic params: /users/:id
 * - Wildcard / splat: * or /files/*
 * - Prefix matching (end = false) for nested parent routes
 *
 * Returns { params, pathname, pattern, score } or null.
 */
export function matchPath(pattern, pathname, { end = true } = {}) {
  const normPathname = normalizePath(pathname);

  if (pattern === '*' || pattern === '/*') {
    const splatValue = normPathname === '/' ? '' : normPathname.slice(1);
    return {
      params: { '*': safeDecode(splatValue) },
      pathname: normPathname,
      pattern,
      score: 1,
    };
  }

  const normPattern = normalizePath(pattern);
  const patternSegments = splitSegments(normPattern);
  const pathSegments = splitSegments(normPathname);
  const hasSplat = patternSegments[patternSegments.length - 1] === '*';

  if (end && !hasSplat && patternSegments.length !== pathSegments.length) {
    return null;
  }

  if (!end && !hasSplat && pathSegments.length < patternSegments.length) {
    return null;
  }

  if (hasSplat && pathSegments.length < patternSegments.length - 1) {
    return null;
  }

  const params = {};
  let score = 0;
  const matchedSegments = [];

  for (let i = 0; i < patternSegments.length; i++) {
    const patSeg = patternSegments[i];

    if (patSeg === '*') {
      params['*'] = pathSegments.slice(i).map(safeDecode).join('/');
      matchedSegments.push(...pathSegments.slice(i));
      score += 1;
      break;
    }

    const pathSeg = pathSegments[i];
    if (pathSeg === undefined) {
      return null;
    }

    if (patSeg.startsWith(':')) {
      const paramName = patSeg.slice(1);
      params[paramName] = safeDecode(pathSeg);
      matchedSegments.push(pathSeg);
      score += 2;
    } else if (patSeg === pathSeg) {
      matchedSegments.push(pathSeg);
      score += 4;
    } else {
      return null;
    }
  }

  if (end && !hasSplat) {
    score += 1;
  }

  return {
    params,
    pathname: normalizePath('/' + matchedSegments.join('/')),
    pattern: normPattern,
    score,
  };
}

/**
 * Recursively find the best matching route branch for a given pathname.
 * Returns an array of match objects [{ route, params, pathname, score }] or null.
 */
export function matchRoutes(routes, pathname, parentPath = '') {
  const normPathname = normalizePath(pathname);
  const candidates = [];

  for (const route of routes) {
    if (route.index) {
      const parentNorm = normalizePath(parentPath || '/');
      if (normPathname === parentNorm) {
        candidates.push([
          {
            route,
            params: {},
            pathname: normPathname,
            score: 5,
          },
        ]);
      }
      continue;
    }

    const fullPattern =
      route.path === '*' ? '*' : joinPaths(parentPath || '/', route.path || '/');
    const hasChildren = Array.isArray(route.children) && route.children.length > 0;

    if (hasChildren) {
      const prefixMatch = matchPath(fullPattern, normPathname, { end: false });
      if (!prefixMatch) continue;

      const childMatches = matchRoutes(route.children, normPathname, fullPattern);
      if (childMatches) {
        candidates.push([
          {
            route,
            params: prefixMatch.params,
            pathname: prefixMatch.pathname,
            score: prefixMatch.score,
          },
          ...childMatches,
        ]);
      } else if (prefixMatch.pathname === normPathname) {
        candidates.push([
          {
            route,
            params: prefixMatch.params,
            pathname: prefixMatch.pathname,
            score: prefixMatch.score,
          },
        ]);
      }
    } else {
      const exactMatch = matchPath(fullPattern, normPathname, { end: true });
      if (exactMatch) {
        candidates.push([
          {
            route,
            params: exactMatch.params,
            pathname: exactMatch.pathname,
            score: exactMatch.score,
          },
        ]);
      }
    }
  }

  if (candidates.length === 0) {
    return null;
  }

  // Sort by highest total score, then by deeper match length
  candidates.sort((a, b) => {
    const scoreA = a.reduce((sum, m) => sum + m.score, 0);
    const scoreB = b.reduce((sum, m) => sum + m.score, 0);
    if (scoreB !== scoreA) return scoreB - scoreA;
    return b.length - a.length;
  });

  return candidates[0];
}
