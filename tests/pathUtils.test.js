import { describe, expect, it } from 'vitest';
import {
  joinPaths,
  matchPath,
  matchRoutes,
  normalizePath,
  parseTo,
} from '../src/utils/pathUtils.js';

describe('pathUtils', () => {
  it('normalizes paths consistently', () => {
    expect(normalizePath('')).toBe('/');
    expect(normalizePath('/')).toBe('/');
    expect(normalizePath('users')).toBe('/users');
    expect(normalizePath('/users/')).toBe('/users');
    expect(normalizePath('//users///42//')).toBe('/users/42');
  });

  it('joins parent and child paths', () => {
    expect(joinPaths('/dashboard', 'settings')).toBe('/dashboard/settings');
    expect(joinPaths('/', 'users')).toBe('/users');
    expect(joinPaths('/dashboard', '/profile')).toBe('/profile');
  });

  it('parses string and object navigation targets including relative paths', () => {
    expect(parseTo('/users/42?tab=posts#bio')).toEqual({
      pathname: '/users/42',
      search: '?tab=posts',
      hash: '#bio',
      fullPath: '/users/42?tab=posts#bio',
    });

    expect(parseTo('settings', '/dashboard/profile')).toEqual({
      pathname: '/dashboard/profile/settings',
      search: '',
      hash: '',
      fullPath: '/dashboard/profile/settings',
    });

    expect(parseTo('../billing', '/dashboard/profile')).toEqual({
      pathname: '/dashboard/billing',
      search: '',
      hash: '',
      fullPath: '/dashboard/billing',
    });

    expect(parseTo({ pathname: '/search', search: 'q=react', hash: 'top' })).toEqual({
      pathname: '/search',
      search: '?q=react',
      hash: '#top',
      fullPath: '/search?q=react#top',
    });

    expect(() => parseTo(123)).toThrow(TypeError);
  });

  it('matches static, dynamic, decoded, and wildcard paths', () => {
    expect(matchPath('/about', '/about')).toMatchObject({ params: {}, pathname: '/about' });
    expect(matchPath('/about', '/contact')).toBeNull();

    expect(matchPath('/users/:id', '/users/42')).toMatchObject({
      params: { id: '42' },
      pathname: '/users/42',
    });

    expect(matchPath('/users/:id/posts/:postId', '/users/7/posts/hello%20world')).toMatchObject({
      params: { id: '7', postId: 'hello world' },
    });

    expect(matchPath('/files/*', '/files/docs/readme.md')).toMatchObject({
      params: { '*': 'docs/readme.md' },
    });

    expect(matchPath('*', '/anything/here')).toMatchObject({
      params: { '*': 'anything/here' },
    });
  });

  it('ranks static routes higher than dynamic routes and wildcards', () => {
    const routes = [
      { path: '*', element: '404' },
      { path: '/users/:id', element: 'user-detail' },
      { path: '/users/new', element: 'user-new' },
    ];

    const staticMatch = matchRoutes(routes, '/users/new');
    expect(staticMatch[0].route.element).toBe('user-new');

    const dynamicMatch = matchRoutes(routes, '/users/99');
    expect(dynamicMatch[0].route.element).toBe('user-detail');
    expect(dynamicMatch[0].params).toEqual({ id: '99' });

    const notFoundMatch = matchRoutes(routes, '/unknown/page');
    expect(notFoundMatch[0].route.element).toBe('404');
  });

  it('matches nested routes and index routes', () => {
    const routes = [
      {
        path: '/dashboard',
        element: 'layout',
        children: [
          { index: true, element: 'index' },
          { path: 'analytics', element: 'analytics' },
        ],
      },
    ];

    const indexMatch = matchRoutes(routes, '/dashboard');
    expect(indexMatch.map((m) => m.route.element)).toEqual(['layout', 'index']);

    const childMatch = matchRoutes(routes, '/dashboard/analytics');
    expect(childMatch.map((m) => m.route.element)).toEqual(['layout', 'analytics']);
  });
});
