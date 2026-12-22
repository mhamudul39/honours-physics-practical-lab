import React, { createContext, useContext } from 'react';
import { AppRoute } from '../data/experimentsRegistry';

export type NavigateFn = (route: AppRoute, hash?: string) => void;

const NavigationContext = createContext<NavigateFn>(() => {});

export const NavigationProvider: React.FC<{
  navigate: NavigateFn;
  children: React.ReactNode;
}> = ({ navigate, children }) => (
  <NavigationContext.Provider value={navigate}>
    {children}
  </NavigationContext.Provider>
);

export function useAppNavigate(): NavigateFn {
  return useContext(NavigationContext);
}
