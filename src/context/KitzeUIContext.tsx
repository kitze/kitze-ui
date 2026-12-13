"use client";

import { ReactFC } from "../types";
import { createContext, useContext } from "react";

export interface KitzeUILinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href?: string;
  prefetch?: boolean;
}

export type KitzeUILinkComponent = React.ComponentType<KitzeUILinkProps>;

interface KitzeUIContextType {
  isMobile: boolean;
  LinkComponent?: KitzeUILinkComponent;
}

const KitzeUIContext = createContext<KitzeUIContextType | undefined>(undefined);

export interface KitzeUIProviderProps {
  isMobile: boolean;
  /** Optional framework link component (e.g. Next.js `Link`) for internal navigation. Defaults to native `<a>`. */
  LinkComponent?: KitzeUILinkComponent;
  children: React.ReactNode;
}

export const KitzeUIProvider: ReactFC<KitzeUIProviderProps> = ({
  children,
  isMobile,
  LinkComponent,
}) => {
  return (
    <KitzeUIContext.Provider value={{ isMobile, LinkComponent }}>
      {children}
    </KitzeUIContext.Provider>
  );
};

export const useOptionalKitzeUI = (): KitzeUIContextType | undefined => {
  return useContext(KitzeUIContext);
};

export const useKitzeUI = () => {
  const context = useContext(KitzeUIContext);
  if (context === undefined) {
    throw new Error("useKitzeUI must be used within a KitzeUIProvider");
  }
  return context;
};
