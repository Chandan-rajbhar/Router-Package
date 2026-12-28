import type { AnchorHTMLAttributes, ReactElement, ReactNode } from 'react';

export interface Location<TState = unknown> {
  pathname: string;
  search: string;
  hash: string;
  state: TState;
  key: string;
}

export interface NavigateOptions<TState = unknown> {
  replace?: boolean;
  state?: TState;
}

export type To =
  | string
  | {
      pathname?: string;
      search?: string;
      hash?: string;
    };

export interface NavigateFunction {
  (to: To, options?: NavigateOptions): void;
  (delta: number): void;
}

export interface RouterProps {
  children?: ReactNode;
}

export interface RoutesProps {
  children?: ReactNode;
}

export interface RouteProps {
  path?: string;
  index?: boolean;
  element?: ReactNode;
  children?: ReactNode;
}

export interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: To;
  replace?: boolean;
  state?: unknown;
  children?: ReactNode;
}

export interface NavigateProps {
  to: To;
  replace?: boolean;
  state?: unknown;
}

export interface ProtectedRouteProps {
  isAllowed: boolean;
  redirectTo?: To;
  replace?: boolean;
  children?: ReactNode;
}

export interface PathMatch {
  params: Record<string, string>;
  pathname: string;
  pattern: string;
  score: number;
}

export interface RouteConfig {
  path?: string;
  index?: boolean;
  element?: ReactNode;
  children?: RouteConfig[];
}

export interface RouteMatch {
  route: RouteConfig;
  params: Record<string, string>;
  pathname: string;
  score: number;
}

export function Router(props: RouterProps): ReactElement;
export function Routes(props: RoutesProps): ReactElement | null;
export function Route(props: RouteProps): null;
export function Outlet(): ReactElement | null;
export const Link: React.ForwardRefExoticComponent<
  LinkProps & React.RefAttributes<HTMLAnchorElement>
>;
export function Navigate(props: NavigateProps): null;
export function ProtectedRoute(props: ProtectedRouteProps): ReactElement | null;

export function useNavigate(): NavigateFunction;
export function useParams<
  TParams extends Record<string, string | undefined> = Record<string, string | undefined>
>(): TParams;
export function useLocation<TState = unknown>(): Location<TState>;

export function matchPath(
  pattern: string,
  pathname: string,
  options?: { end?: boolean }
): PathMatch | null;
export function matchRoutes(
  routes: RouteConfig[],
  pathname: string,
  parentPath?: string
): RouteMatch[] | null;
export function normalizePath(path?: string): string;
export function parseTo(
  to: To,
  currentPathname?: string
): {
  pathname: string;
  search: string;
  hash: string;
  fullPath: string;
};
