import React, { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  Link,
  Navigate,
  Outlet,
  ProtectedRoute,
  Route,
  Router,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from '../src/index.js';

function Home() {
  const navigate = useNavigate();
  return (
    <div>
      <h1>Home Page</h1>
      <button onClick={() => navigate('/users/42?tab=bio', { state: { from: 'home' } })}>
        Go to User 42
      </button>
    </div>
  );
}

function UserDetail() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <div>
      <h1>User {id}</h1>
      <p data-testid="search">{location.search}</p>
      <p data-testid="state-from">{location.state?.from ?? 'none'}</p>
      <button onClick={() => navigate(-1)}>Back</button>
    </div>
  );
}

function DashboardLayout() {
  return (
    <div>
      <h1>Dashboard</h1>
      <nav>
        <Link to="/dashboard">Overview</Link>
        <Link to="settings">Settings</Link>
      </nav>
      <Outlet />
    </div>
  );
}

function LoginPage() {
  const location = useLocation();
  return <div data-testid="login-page">Login (from: {location.state?.from?.pathname})</div>;
}

describe('yaamiRouter integration', () => {
  beforeEach(() => {
    cleanup();
    window.history.replaceState(null, '', '/');
  });

  it('navigates with <Link> without full-page reload', () => {
    render(
      <Router>
        <nav>
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
        </nav>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<h1>About Page</h1>} />
        </Routes>
      </Router>
    );

    expect(screen.getByText('Home Page')).toBeInTheDocument();

    const aboutLink = screen.getByText('About');
    const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true });
    fireEvent(aboutLink, clickEvent);

    expect(clickEvent.defaultPrevented).toBe(true);
    expect(screen.getByText('About Page')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/about');
  });

  it('does not intercept modified clicks on <Link>', () => {
    render(
      <Router>
        <Link to="/about">About</Link>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<h1>About Page</h1>} />
        </Routes>
      </Router>
    );

    const aboutLink = screen.getByText('About');
    const ctrlClick = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      ctrlKey: true,
    });
    aboutLink.dispatchEvent(ctrlClick);

    expect(ctrlClick.defaultPrevented).toBe(false);
    expect(screen.getByText('Home Page')).toBeInTheDocument();
  });

  it('supports useNavigate, useParams, useLocation, and history.go(-1)', () => {
    const goSpy = vi.spyOn(window.history, 'go').mockImplementation(() => {});

    render(
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/users/:id" element={<UserDetail />} />
        </Routes>
      </Router>
    );

    fireEvent.click(screen.getByText('Go to User 42'));

    expect(screen.getByText('User 42')).toBeInTheDocument();
    expect(screen.getByTestId('search')).toHaveTextContent('?tab=bio');
    expect(screen.getByTestId('state-from')).toHaveTextContent('home');
    expect(window.location.pathname).toBe('/users/42');

    fireEvent.click(screen.getByText('Back'));
    expect(goSpy).toHaveBeenCalledWith(-1);

    goSpy.mockRestore();
  });

  it('supports nested routes with <Outlet /> and relative links', () => {
    window.history.replaceState(null, '', '/dashboard');

    render(
      <Router>
        <Routes>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<div>Overview Content</div>} />
            <Route path="settings" element={<div>Settings Content</div>} />
          </Route>
        </Routes>
      </Router>
    );

    expect(screen.getByText('Overview Content')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Settings'));
    expect(screen.getByText('Settings Content')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/dashboard/settings');
  });

  it('supports <ProtectedRoute> and <Navigate> redirects', () => {
    function App() {
      const [isAuth, setIsAuth] = useState(false);
      return (
        <Router>
          <button onClick={() => setIsAuth(true)}>Sign In</button>
          <Link to="/secret">Secret</Link>
          <Routes>
            <Route path="/" element={<div>Public</div>} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/old" element={<Navigate to="/new" replace />} />
            <Route path="/new" element={<div>New Page</div>} />
            <Route
              path="/secret"
              element={
                <ProtectedRoute isAllowed={isAuth}>
                  <div>Secret Area</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </Router>
      );
    }

    render(<App />);

    fireEvent.click(screen.getByText('Secret'));
    expect(screen.getByTestId('login-page')).toHaveTextContent('Login (from: /secret)');

    fireEvent.click(screen.getByText('Sign In'));
    fireEvent.click(screen.getByText('Secret'));
    expect(screen.getByText('Secret Area')).toBeInTheDocument();
  });

  it('handles browser popstate back/forward events and 404 routes', () => {
    render(
      <Router>
        <Routes>
          <Route path="/" element={<div>Home</div>} />
          <Route path="/posts" element={<div>Posts</div>} />
          <Route path="*" element={<div>404 Not Found</div>} />
        </Routes>
      </Router>
    );

    expect(screen.getByText('Home')).toBeInTheDocument();

    window.history.pushState(null, '', '/missing-route');
    fireEvent(window, new PopStateEvent('popstate'));
    expect(screen.getByText('404 Not Found')).toBeInTheDocument();

    window.history.pushState(null, '', '/posts');
    fireEvent(window, new PopStateEvent('popstate'));
    expect(screen.getByText('Posts')).toBeInTheDocument();
  });

  it('supports direct <Route> children inside <Router> without <Routes>', () => {
    render(
      <Router>
        <Link to="/hello">Hello Link</Link>
        <Route path="/" element={<div>Root</div>} />
        <Route path="/hello" element={<div>Hello Direct</div>} />
      </Router>
    );

    expect(screen.getByText('Root')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Hello Link'));
    expect(screen.getByText('Hello Direct')).toBeInTheDocument();
  });

  it('throws helpful errors when hooks are called outside <Router>', () => {
    function Broken() {
      useNavigate();
      return null;
    }

    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Broken />)).toThrow(
      'useNavigate() must be used within a <Router> component.'
    );
    consoleError.mockRestore();
  });
});
