import React, { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';
type Layout = 'layout-1' | 'layout-2' | 'layout-3' | 'layout-4';
type ColorTheme = 'classic' | 'modern' | 'minimal' | 'bold';

interface ThemeContextType {
  theme: Theme;
  layout: Layout;
  colorTheme: ColorTheme;
  setTheme: (theme: Theme) => void;
  setLayout: (layout: Layout) => void;
  setColorTheme: (colorTheme: ColorTheme) => void;
  toggleTheme: () => void;
  cycleLayout: () => void;
  cycleColorTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const layouts: Layout[] = ['layout-1', 'layout-2', 'layout-3', 'layout-4'];
const colorThemes: ColorTheme[] = ['classic', 'modern', 'minimal', 'bold'];

const colorThemeVariables = {
  classic: {
    primary: 'hsl(249deg 74.6% 10.18%)',
    accent: 'hsl(249deg 74.6% 10.18%)',
    ring: 'hsl(213.6, 88.84%, 53.53%)',
  },
  modern: {
    primary: 'hsl(249deg 74.6% 10.18%)',
    accent: 'hsl(249deg 74.6% 10.18%)',
    ring: 'hsl(249, 100.00%, 1.40%)',
  },
  minimal: {
    primary: 'hsl(0, 0%, 20%)',
    accent: 'hsl(0, 0%, 40%)',
    ring: 'hsl(0, 0%, 20%)',
  },
  bold: {
    primary: 'hsl(0, 84%, 60%)',
    accent: 'hsl(25, 95%, 53%)',
    ring: 'hsl(0, 84%, 60%)',
  },
};

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light');
  const [layout, setLayout] = useState<Layout>('layout-1');
  const [colorTheme, setColorTheme] = useState<ColorTheme>('classic');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme;
    const savedLayout = localStorage.getItem('layout') as Layout;
    const savedColorTheme = localStorage.getItem('colorTheme') as ColorTheme;
    
    if (savedTheme && (savedTheme === 'light' || savedTheme === 'dark')) {
      setTheme(savedTheme);
    }
    if (savedLayout && layouts.includes(savedLayout)) {
      setLayout(savedLayout);
    }
    if (savedColorTheme && colorThemes.includes(savedColorTheme)) {
      setColorTheme(savedColorTheme);
    }
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('layout', layout);
  }, [layout]);

  useEffect(() => {
    const root = window.document.documentElement;
    const colors = colorThemeVariables[colorTheme];
    
    if (colors) {
      root.style.setProperty('--primary', colors.primary);
      root.style.setProperty('--accent', colors.accent);
      root.style.setProperty('--ring', colors.ring);
    }
    
    localStorage.setItem('colorTheme', colorTheme);
  }, [colorTheme]);

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const cycleLayout = () => {
    const currentIndex = layouts.indexOf(layout);
    const nextIndex = (currentIndex + 1) % layouts.length;
    setLayout(layouts[nextIndex]);
  };

  const cycleColorTheme = () => {
    const currentIndex = colorThemes.indexOf(colorTheme);
    const nextIndex = (currentIndex + 1) % colorThemes.length;
    setColorTheme(colorThemes[nextIndex]);
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        layout,
        colorTheme,
        setTheme,
        setLayout,
        setColorTheme,
        toggleTheme,
        cycleLayout,
        cycleColorTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
