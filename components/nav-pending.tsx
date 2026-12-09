'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Box } from '@chakra-ui/react';

type PendingState = {
  pendingHref: string | null;
  start: (href: string) => void;
};

const PendingContext = createContext<PendingState>({ pendingHref: null, start: () => {} });

const SWEEP = `@keyframes nav-sweep{0%{transform:translateX(-70%)}100%{transform:translateX(300%)}}`;

export function NavPendingProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  const start = useCallback((href: string) => setPendingHref(href), []);

  // The route has committed: the page's own loading skeleton takes over from here.
  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  // Capture phase, so any internal link in the app (sidebar, a row, a card) shows the
  // indicator the moment it is clicked instead of only the nav links.
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const anchor = target && typeof target.closest === 'function' ? (target.closest('a[href]') as HTMLAnchorElement | null) : null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== '_self') return;
      if (anchor.hasAttribute('download')) return;
      let url: URL;
      try {
        url = new URL(anchor.getAttribute('href') || '', window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      const next = `${url.pathname}${url.search}`;
      if (next === `${window.location.pathname}${window.location.search}`) return;
      setPendingHref(next);
    }
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  // Safety net: a cancelled navigation must never leave the indicator stuck up.
  useEffect(() => {
    if (!pendingHref) return;
    const timer = window.setTimeout(() => setPendingHref(null), 10000);
    return () => window.clearTimeout(timer);
  }, [pendingHref]);

  const value = useMemo(() => ({ pendingHref, start }), [pendingHref, start]);
  return <PendingContext.Provider value={value}>{children}</PendingContext.Provider>;
}

export function useNavPending() {
  return useContext(PendingContext);
}

export function NavProgress() {
  const { pendingHref } = useNavPending();
  const active = Boolean(pendingHref);

  return (
    <Box
      position="fixed"
      top={0}
      left={0}
      right={0}
      h="2px"
      zIndex={200}
      pointerEvents="none"
      overflow="hidden"
      opacity={active ? 1 : 0}
      transition="opacity 140ms ease"
      aria-hidden
    >
      <style>{SWEEP}</style>
      {active ? (
        <Box
          h="full"
          w="32%"
          bgGradient="linear(to-r, transparent, lime.400, transparent)"
          style={{ animation: 'nav-sweep 850ms linear infinite' }}
        />
      ) : null}
    </Box>
  );
}
