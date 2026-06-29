import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { Dimensions, ScrollView } from 'react-native';

export const TAB_KEYS = ['home', 'library', 'stats', 'settings'] as const;
export type TabKey = (typeof TAB_KEYS)[number];

const PAGE_WIDTH = Dimensions.get('window').width;

interface TabNavContextValue {
  tabIndex: number;
  pageWidth: number;
  scrollRef: RefObject<ScrollView | null>;
  goToTab: (index: number) => void;
  onPageChange: (index: number) => void;
  goToLibrary: () => void;
  goToStats: () => void;
  goToSettings: () => void;
}

const TabNavContext = createContext<TabNavContextValue | null>(null);

export function TabNavProvider({ children }: { children: ReactNode }) {
  const [tabIndex, setTabIndex] = useState(0);
  const scrollRef = useRef<ScrollView | null>(null);

  const goToTab = useCallback((index: number) => {
    setTabIndex(index);
    scrollRef.current?.scrollTo({ x: index * PAGE_WIDTH, animated: true });
  }, []);

  const onPageChange = useCallback((index: number) => {
    setTabIndex(index);
  }, []);

  const goToLibrary = useCallback(() => goToTab(1), [goToTab]);
  const goToStats = useCallback(() => goToTab(2), [goToTab]);
  const goToSettings = useCallback(() => goToTab(3), [goToTab]);

  return (
    <TabNavContext.Provider
      value={{ tabIndex, pageWidth: PAGE_WIDTH, scrollRef, goToTab, onPageChange, goToLibrary, goToStats, goToSettings }}
    >
      {children}
    </TabNavContext.Provider>
  );
}

export function useTabNav() {
  const context = useContext(TabNavContext);
  if (!context) {
    throw new Error('useTabNav must be used within TabNavProvider');
  }
  return context;
}
