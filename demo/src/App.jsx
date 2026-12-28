import { useState } from 'react';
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
} from 'yaamirouter';

function Navbar({ isAuth, onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <header className="navbar">
      <div className="nav-brand">
        <Link to="/" className="brand-link">
          yaamiRouter Demo
        </Link>
        <span className="location-pill">
          {location.pathname}
          {location.search}
        </span>
      </div>

      <nav className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/users/42?tab=profile">User 42</Link>
        <Link to="/users/7/posts/108">User Post</Link>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/admin">Admin (Protected)</Link>
        <Link to="/legacy">Legacy Redirect</Link>
        <Link to="/does-not-exist">404 Test</Link>
      </nav>

      <div className="nav-actions">
        <button type="button" onClick={() => navigate(-1)}>
          ← Back
        </button>
        <button type="button" onClick={() => navigate(1)}>
          Forward →
        </button>
        {isAuth ? (
          <button type="button" className="danger" onClick={onLogout}>
            Sign Out
          </button>
        ) : (
          <Link to="/login" className="btn-link">
            Sign In
          </Link>
        )}
      </div>
    </header>
  );
}

function HomePage() {
  const navigate = useNavigate();

  return (
    <section className="card">
      <h1>Welcome to yaamiRouter</h1>
      <p>
        A lightweight React routing library built from scratch with React Context and the Browser
        History API. Zero page reloads.
      </p>
      <div className="button-row">
        <button
          type="button"
          onClick={() =>
            navigate('/users/99?role=admin', { state: { source: 'Home CTA button' } })
          }
        >
          Programmatic Navigate → /users/99
        </button>
        <Link to="/dashboard/analytics" className="btn-link">
          Jump to Nested Analytics
        </Link>
      </div>
    </section>
  );
}

function UserProfilePage() {
  const { id, postId } = useParams();
  const location = useLocation();

  return (
    <section className="card">
      <h1>Dynamic Route Parameters</h1>
      <dl className="meta-grid">
        <dt>User ID (useParams)</dt>
        <dd>{id}</dd>
        {postId && (
          <>
            <dt>Post ID (useParams)</dt>
            <dd>{postId}</dd>
          </>
        )}
        <dt>Pathname</dt>
        <dd>{location.pathname}</dd>
        <dt>Search Query</dt>
        <dd>{location.search || '(none)'}</dd>
        <dt>Location State</dt>
        <dd>{location.state ? JSON.stringify(location.state) : '(none)'}</dd>
      </dl>
    </section>
  );
}

function DashboardLayout() {
  return (
    <section className="card">
      <h1>Dashboard (Nested Routes)</h1>
      <div className="subnav">
        <Link to="/dashboard">Overview (Index)</Link>
        <Link to="analytics">Analytics</Link>
        <Link to="settings">Settings</Link>
      </div>
      <div className="outlet-box">
        <Outlet />
      </div>
    </section>
  );
}

function LoginPage({ isAuth, onLogin }) {
  const location = useLocation();
  const navigate = useNavigate();
  const from = location.state?.from?.pathname || '/admin';

  if (isAuth) {
    return <Navigate to={from} replace />;
  }

  return (
    <section className="card">
      <h1>Sign In</h1>
      <p>
        {location.state?.from
          ? `You were redirected from ${location.state.from.pathname}. Sign in to continue.`
          : 'Sign in to access protected routes.'}
      </p>
      <button
        type="button"
        onClick={() => {
          onLogin();
          navigate(from, { replace: true });
        }}
      >
        Sign In &amp; Continue
      </button>
    </section>
  );
}

function AdminPage() {
  return (
    <section className="card">
      <h1>Admin Area (Protected)</h1>
      <p>You are authenticated and viewing a protected route.</p>
    </section>
  );
}

function NotFoundPage() {
  const location = useLocation();
  return (
    <section className="card">
      <h1>404 — Page Not Found</h1>
      <p>
        No route matched <code>{location.pathname}</code>.
      </p>
      <Link to="/" className="btn-link">
        Return Home
      </Link>
    </section>
  );
}

export default function App() {
  const [isAuth, setIsAuth] = useState(false);

  return (
    <Router>
      <div className="app-shell">
        <Navbar isAuth={isAuth} onLogout={() => setIsAuth(false)} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/users/:id" element={<UserProfilePage />} />
            <Route path="/users/:id/posts/:postId" element={<UserProfilePage />} />
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<p>Dashboard Overview (index route rendered via Outlet).</p>} />
              <Route path="analytics" element={<p>Analytics sub-page rendered via Outlet.</p>} />
              <Route path="settings" element={<p>Settings sub-page rendered via Outlet.</p>} />
            </Route>
            <Route
              path="/login"
              element={<LoginPage isAuth={isAuth} onLogin={() => setIsAuth(true)} />}
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute isAllowed={isAuth} redirectTo="/login">
                  <AdminPage />
                </ProtectedRoute>
              }
            />
            <Route path="/legacy" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
