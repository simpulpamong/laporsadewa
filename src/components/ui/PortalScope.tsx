import { createContext, useContext } from 'react';

type PortalScopeValue = {
  container: HTMLElement | null;
  /** when true, overlays should be absolute (scoped to container) instead of fixed to viewport */
  scoped: boolean;
};

const PortalScopeContext = createContext<PortalScopeValue>({ container: null, scoped: false });

export function PortalScopeProvider({ container, scoped, children }: { container: HTMLElement | null; scoped: boolean; children: React.ReactNode }) {
  return <PortalScopeContext.Provider value={{ container, scoped }}>{children}</PortalScopeContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePortalScope() {
  return useContext(PortalScopeContext);
}
