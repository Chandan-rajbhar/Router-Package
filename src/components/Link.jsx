import { forwardRef } from 'react';
import { useLocation } from '../hooks/useLocation.js';
import { useNavigate } from '../hooks/useNavigate.js';
import { parseTo } from '../utils/pathUtils.js';

function isModifiedEvent(event) {
  return Boolean(event.metaKey || event.altKey || event.ctrlKey || event.shiftKey);
}

/**
 * Declarative navigation link that updates the URL without a full-page reload.
 */
export const Link = forwardRef(function Link(
  { to, replace = false, state = null, target, onClick, children, ...rest },
  ref
) {
  const navigate = useNavigate();
  const location = useLocation();

  const resolved = parseTo(to, location.pathname);

  const handleClick = (event) => {
    if (onClick) {
      onClick(event);
    }

    if (
      !event.defaultPrevented &&
      event.button === 0 &&
      (!target || target === '_self') &&
      !isModifiedEvent(event)
    ) {
      event.preventDefault();
      navigate(resolved.fullPath, { replace, state });
    }
  };

  return (
    <a ref={ref} href={resolved.fullPath} target={target} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
});
