import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { scopeFor, type Scope } from '../data/selectors';
import { linkedClients, entityById, type Entity } from '../data/live';

export type Range = 7 | 30 | 90;

interface Filters {
  clientId: string; // 'all' (every client) or an entity id
  range: Range;
  setClientId: (id: string) => void;
  setRange: (r: Range) => void;
  /** Real Meta entities in scope. 'all' means every linked client (the agency's own account is separate). */
  entities: Entity[];
  /** Sample-data scope for the screens that wait on GoHighLevel. */
  scope: Scope;
}

const Ctx = createContext<Filters | null>(null);

export function FiltersProvider({ children }: { children: ReactNode }) {
  const [clientId, setClientId] = useState('all');
  const [range, setRange] = useState<Range>(30);
  const value = useMemo(() => {
    const one = clientId === 'all' ? undefined : entityById(clientId);
    return {
      clientId, range, setClientId, setRange,
      entities: one ? [one] : linkedClients(),
      // The agency account has no GHL pipeline; sample screens fall back to all clients.
      scope: scopeFor(one?.kind === 'client' ? clientId : 'all', 'USD', range),
    };
  }, [clientId, range]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useFilters() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useFilters must be used inside FiltersProvider');
  return v;
}
