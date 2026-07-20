import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}

// Context (rather than local state in DarkModeToggle) so any component can
// read/toggle theme later without prop-drilling or duplicating the
// localStorage + classList sync logic.
const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  // Respect an explicit user choice from a previous visit first; only fall
  // back to the OS-level preference if they've never toggled it themselves.
  const stored = localStorage.getItem('theme');
  if (stored === 'dark' || stored === 'light') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  // Tailwind's `dark:` variant is driven by a `.dark` class on <html>, not by
  // this state directly, so keep the DOM in sync on every change.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  // Throwing here (instead of returning a default) surfaces a missing
  // <ThemeProvider> immediately, at the call site, rather than as a silent
  // no-op toggle button somewhere deep in the tree.
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
}
