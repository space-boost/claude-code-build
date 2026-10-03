import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { scopeFor, type Scope } from '../data/selectors';
import type { Currency } from '../data/mock';

export type Range = 7 | 30 | 90;

interface Filters {
  clientId: string; // 'all' or a client id
  currency: Currency;
  range: Range;
  setClientId: (id: string) => void;
  setCurrency: (c: Currency) => void;
  setRange: (r: Range) => void;
  scope: Scope;
}

const Ctx = createContext<Filters | null>(null);

export function FiltersProvider({ children }: { children: ReactNode }) {
  const [clientId, setClientId] = useState('all');
  const [currency, setCurrency] = useState<Currency>('CAD');
  const [range, setRange] = useState<Range>(30);
  const scope = useMemo(() => scopeFor(clientId, currency, range), [clientId, currency, range]);
  return (
    <Ctx.Provider value={{ clientId, currency, range, setClientId, setCurrency, setRange, scope }}>
      {children}
    </Ctx.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useFilters() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useFilters must be used inside FiltersProvider');
  return v;
}
