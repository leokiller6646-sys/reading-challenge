import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { PREMIUM_PRICE_LABEL } from '../config/premium';
import {
  getStorePriceLabel,
  initializePremium,
  isPremiumPurchasesAvailable,
  purchaseRemoveAds,
  restorePremiumPurchases,
} from '../services/premium';
import { getIsPremium } from '../services/premiumState';

interface PremiumContextValue {
  ready: boolean;
  isPremium: boolean;
  priceLabel: string;
  purchasesAvailable: boolean;
  purchasing: boolean;
  purchase: () => Promise<boolean>;
  restore: () => Promise<boolean>;
  refresh: () => Promise<void>;
}

const PremiumContext = createContext<PremiumContextValue | null>(null);

export function PremiumProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [isPremium, setPremium] = useState(false);
  const [priceLabel, setPriceLabel] = useState(PREMIUM_PRICE_LABEL);
  const [purchasing, setPurchasing] = useState(false);
  const purchasesAvailable = isPremiumPurchasesAvailable();

  const syncPremiumState = useCallback(async () => {
    const active = await initializePremium();
    setPremium(active);
    const storePrice = await getStorePriceLabel();
    if (storePrice) {
      setPriceLabel(storePrice);
    }
  }, []);

  useEffect(() => {
    syncPremiumState()
      .catch(() => {
        setPremium(getIsPremium());
      })
      .finally(() => {
        setReady(true);
      });
  }, [syncPremiumState]);

  const purchase = useCallback(async () => {
    setPurchasing(true);
    try {
      const active = await purchaseRemoveAds();
      setPremium(active);
      return active;
    } finally {
      setPurchasing(false);
    }
  }, []);

  const restore = useCallback(async () => {
    setPurchasing(true);
    try {
      const active = await restorePremiumPurchases();
      setPremium(active);
      return active;
    } finally {
      setPurchasing(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      ready,
      isPremium,
      priceLabel,
      purchasesAvailable,
      purchasing,
      purchase,
      restore,
      refresh: syncPremiumState,
    }),
    [
      ready,
      isPremium,
      priceLabel,
      purchasesAvailable,
      purchasing,
      purchase,
      restore,
      syncPremiumState,
    ],
  );

  return <PremiumContext.Provider value={value}>{children}</PremiumContext.Provider>;
}

export function usePremium() {
  const context = useContext(PremiumContext);
  if (!context) {
    throw new Error('usePremium must be used within PremiumProvider');
  }
  return context;
}
