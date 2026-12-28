import { useEffect } from 'react';
import { useNavigate } from '../hooks/useNavigate.js';

/**
 * Declaratively redirects to `to` when rendered.
 */
export function Navigate({ to, replace = false, state = null }) {
  const navigate = useNavigate();

  useEffect(() => {
    navigate(to, { replace, state });
  }, [navigate, to, replace, state]);

  return null;
}
