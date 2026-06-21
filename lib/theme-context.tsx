import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ACCENT_KEY = 'accent_color';

export const ACCENT_OPTIONS = [
  { name: 'Lime', value: '#c8f135' },
  { name: 'Blue', value: '#60a5fa' },
  { name: 'Pink', value: '#f472b6' },
  { name: 'Orange', value: '#fb923c' },
  { name: 'Purple', value: '#a78bfa' },
  { name: 'Cyan', value: '#22d3ee' },
];

type ThemeContextType = {
  accent: string;
  setAccent: (color: string) => void;
};

const ThemeContext = createContext<ThemeContextType>({
  accent: '#c8f135',
  setAccent: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [accent, setAccentState] = useState('#c8f135');

  useEffect(() => {
    AsyncStorage.getItem(ACCENT_KEY).then((stored) => {
      if (stored) setAccentState(stored);
    });
  }, []);

  const setAccent = (color: string) => {
    setAccentState(color);
    AsyncStorage.setItem(ACCENT_KEY, color);
  };

  return (
    <ThemeContext.Provider value={{ accent, setAccent }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
