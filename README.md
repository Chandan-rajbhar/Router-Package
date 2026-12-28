# yaamirouter (`yaamiRouter`)

A lightweight, fast, zero-dependency React routing library built from scratch using React Context and the Browser History API.

## Table of Contents

- [Installation](#installation)
- [Quick Start](#quick-start)
- [Core Components](#core-components)
  - [`<Router>`](#router)
  - [`<Routes>` & `<Route>`](#routes--route)
  - [`<Link>`](#link)
  - [`<Navigate>`](#navigate)
  - [`<Outlet>`](#outlet)
  - [`<ProtectedRoute>`](#protectedroute)
- [Custom Hooks](#custom-hooks)
  - [`useNavigate()`](#usenavigate)
  - [`useParams()`](#useparams)
  - [`useLocation()`](#uselocation)
- [Common Patterns](#common-patterns)
  - [Dynamic Routes & Parameters](#dynamic-routes--parameters)
  - [Nested Routes & Layouts](#nested-routes--layouts)
  - [Protected Routes with Redirect Back](#protected-routes-with-redirect-back)
  - [404 Not Found Page](#404-not-found-page)
  - [Direct `<Route>` Children (Without `<Routes>`)](#direct-route-children-without-routes)
- [TypeScript Support](#typescript-support)
- [Development & Publishing](#development--publishing)

---

## Installation

```bash
npm install yaamirouter
```

**Peer Dependencies:** `react` (`^18.0.0 || ^19.0.0`) and `react-dom` (`^18.0.0 || ^19.0.0`).

---

## Quick Start

Wrap your application with `<Router>`, define your navigation bar with `<Link>`, and declare routes with `<Routes>` and `<Route>`:

```jsx
import { Router, Routes, Route, Link } from 'yaamirouter';

function Home() {
  return <h1>Home Page</h1>;
}

function About() {
  return <h1>About Page</h1>;
}

function NotFound() {
  return <h1>404 — Page Not Found</h1>;
}

export default function App() {
  return (
    <Router>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}
```

---

## Core Components

### `<Router>`

Top-level provider that manages the current URL via `window.history` (`pushState`, `replaceState`, `go`) and listens to `popstate` events for browser Back/Forward navigation.

```jsx
<Router>
  <App />
</Router>
```

### `<Routes>` & `<Route>`

`<Routes>` inspects its `<Route>` children and renders the best match for the current `location.pathname`. Routes are ranked by specificity (static segments > dynamic `:param` segments > `*` wildcard).

| Prop | Type | Description |
| --- | --- | --- |
| `path` | `string` | URL pattern (e.g. `"/"`, `"/users/:id"`, `"*"`) |
| `index` | `boolean` | Marks a default child route for a parent layout route |
| `element` | `ReactNode` | Component/element to render when matched |
| `children` | `ReactNode` | Nested `<Route>` elements |

### `<Link>`

Renders an `<a>` tag that navigates without a full-page reload on unmodified left-clicks (Ctrl/Cmd/Shift/Alt clicks and `target="_blank"` behave normally).

```jsx
<Link to="/users/42">View User</Link>
<Link to="/users/42?tab=posts#bio" replace state={{ from: 'home' }}>
  User Posts
</Link>
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `to` | `string \| { pathname, search, hash }` | — | Target path (supports relative paths like `"settings"` or `"../"`) |
| `replace` | `boolean` | `false` | Replace the current history entry instead of pushing |
| `state` | `any` | `null` | Custom state stored in `history.state` |

### `<Navigate>`

Declaratively redirects to another route when rendered.

```jsx
<Route path="/old-url" element={<Navigate to="/new-url" replace />} />
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `to` | `string \| { pathname, search, hash }` | — | Destination path |
| `replace` | `boolean` | `false` | Replace current history entry |
| `state` | `any` | `null` | Optional location state |

### `<Outlet>`

Renders the matched child route inside a parent layout route.

```jsx
import { Link, Outlet } from 'yaamirouter';

function DashboardLayout() {
  return (
    <div>
      <aside>
        <Link to="/dashboard">Overview</Link>
        <Link to="analytics">Analytics</Link>
        <Link to="settings">Settings</Link>
      </aside>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
```

### `<ProtectedRoute>`

Guards a route behind an `isAllowed` boolean. When `false`, it redirects to `redirectTo` and passes `state={{ from: location }}` so you can redirect users back after login.

```jsx
<ProtectedRoute isAllowed={isAuthenticated} redirectTo="/login">
  <AdminPanel />
</ProtectedRoute>
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `isAllowed` | `boolean` | — | Whether access is granted |
| `redirectTo` | `string \| object` | `"/login"` | Where to redirect when `isAllowed` is `false` |
| `replace` | `boolean` | `true` | Replace history entry on redirect |
| `children` | `ReactNode` | `<Outlet />` | Content to render when allowed |

---

## Custom Hooks

> All hooks must be called inside a `<Router>` component; calling them outside throws a descriptive error.

### `useNavigate()`

Returns a `navigate` function for programmatic navigation or history traversal.

```jsx
import { useNavigate } from 'yaamirouter';

function CheckoutButton() {
  const navigate = useNavigate();

  return (
    <div>
      <button onClick={() => navigate('/thank-you', { replace: true, state: { orderId: 123 } })}>
        Complete Order
      </button>
      <button onClick={() => navigate(-1)}>Go Back</button>
      <button onClick={() => navigate(1)}>Go Forward</button>
    </div>
  );
}
```

### `useParams()`

Returns an object containing dynamic parameters from the matched route.

```jsx
import { useParams } from 'yaamirouter';

// Route: /users/:userId/posts/:postId
function PostPage() {
  const { userId, postId } = useParams();
  return (
    <p>
      Viewing post {postId} by user {userId}
    </p>
  );
}
```

### `useLocation()`

Returns the current location object: `{ pathname, search, hash, state, key }`.

```jsx
import { useLocation } from 'yaamirouter';

function CurrentPathBadge() {
  const location = useLocation();
  return (
    <div>
      <span>Path: {location.pathname}</span>
      <span>Query: {location.search}</span>
      <span>Hash: {location.hash}</span>
    </div>
  );
}
```

---

## Common Patterns

### Dynamic Routes & Parameters

```jsx
<Routes>
  <Route path="/users/new" element={<CreateUser />} />
  <Route path="/users/:id" element={<UserDetail />} />
  <Route path="/files/*" element={<FileViewer />} />
</Routes>
```

- Static routes (`/users/new`) automatically take priority over dynamic routes (`/users/:id`).
- Wildcard splats (`/files/*`) expose the remaining path under `useParams()['*']`.

### Nested Routes & Layouts

```jsx
<Routes>
  <Route path="/dashboard" element={<DashboardLayout />}>
    <Route index element={<DashboardOverview />} />
    <Route path="analytics" element={<Analytics />} />
    <Route path="settings" element={<Settings />} />
  </Route>
</Routes>
```

### Protected Routes with Redirect Back

```jsx
function LoginPage({ onLogin }) {
  const location = useLocation();
  const navigate = useNavigate();
  const from = location.state?.from?.pathname || '/dashboard';

  const handleLogin = () => {
    onLogin();
    navigate(from, { replace: true });
  };

  return <button onClick={handleLogin}>Sign In</button>;
}
```

### 404 Not Found Page

Add a catch-all `<Route path="*" ... />` to handle unmatched URLs:

```jsx
<Routes>
  <Route path="/" element={<Home />} />
  <Route path="*" element={<NotFound />} />
</Routes>
```

### Direct `<Route>` Children (Without `<Routes>`)

For simple apps, `<Router>` also supports `<Route>` children directly:

```jsx
<Router>
  <nav>
    <Link to="/">Home</Link>
    <Link to="/contact">Contact</Link>
  </nav>
  <Route path="/" element={<Home />} />
  <Route path="/contact" element={<Contact />} />
</Router>
```

---

## TypeScript Support

`yaamirouter` ships with built-in type definitions (`dist/index.d.ts`). You can type `useParams` and `useLocation` directly:

```ts
const { id } = useParams<{ id: string }>();
const location = useLocation<{ from?: { pathname: string } }>();
```

---

## Development & Publishing

```bash
# Run unit & integration tests
npm test

# Build ESM, CJS, and TypeScript declarations into dist/
npm run build

# Run the demo React app
cd demo
npm install
npm run dev
```

To publish an updated version (e.g. after updating docs):

```bash
npm version patch
npm publish --access public
```
#   R o u t e r - P a c k a g e  
 