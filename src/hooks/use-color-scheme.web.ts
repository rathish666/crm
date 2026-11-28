import { useEffect, useRef, useState } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';

/**
 * To support static rendering, this value needs to be re-calculated on the client side for web
 *
 * ⚠️ Lint warning: setState in effect is acceptable here for SSR hydration.
 */
export function useColorScheme() {
  const colorScheme = useRNColorScheme();
  const [hasHydrated, setHasHydrated] = useState(false);
  const hasHydratedRef = useRef(false);

  useEffect(() => {
    if (!hasHydratedRef.current) {
      hasHydratedRef.current = true;
      setHasHydrated(true);
    }
  }, []);

  if (hasHydrated) {
    return colorScheme;
  }

  return 'light';
}