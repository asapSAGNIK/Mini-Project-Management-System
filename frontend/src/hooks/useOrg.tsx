import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { ORG_STORAGE_KEY } from '../constants';
import { useLocation, useParams } from 'react-router-dom';

type OrgContextValue = {
  orgSlug: string | null;
  setOrgSlug: (slug: string) => void;
};

const OrgContext = createContext<OrgContextValue>({ orgSlug: null, setOrgSlug: () => {} });

export const OrgProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const params = useParams();
  const location = useLocation();
  const [orgSlug, setOrgSlugState] = useState<string | null>(null);

  useEffect(() => {
    const fromUrl = (params as any)?.slug as string | undefined;
    const stored = localStorage.getItem(ORG_STORAGE_KEY) || undefined;
    const resolved = fromUrl || stored || null;
    if (resolved) {
      localStorage.setItem(ORG_STORAGE_KEY, resolved);
    }
    setOrgSlugState(resolved);
  }, [location.pathname]);

  const setOrgSlug = (slug: string) => {
    localStorage.setItem(ORG_STORAGE_KEY, slug);
    setOrgSlugState(slug);
  };

  const value = useMemo(() => ({ orgSlug, setOrgSlug }), [orgSlug]);
  return <OrgContext.Provider value={value}>{children}</OrgContext.Provider>;
};

export const useOrg = () => useContext(OrgContext);


