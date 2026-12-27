import React, { createContext, useContext } from 'react';
import { pathFor } from './routes.js';

export const NavContext = createContext({ go: () => {}, hrefFor: pathFor, page: 'home' });
export const useNav = () => useContext(NavContext);

/** A real link (open in new tab works) that changes page without a reload. */
export function Go({ to, id = '', anchor = '', children, ...rest }) {
  const { go, hrefFor } = useNav();
  const onClick = (e) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    go(to, id, anchor);
  };
  return (
    <a href={hrefFor(to, id)} onClick={onClick} {...rest}>
      {children}
    </a>
  );
}
