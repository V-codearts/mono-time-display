import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'theme';

/** Light/dark setting, remembered between visits. Dark by default. */
export const useTheme = () => {
  const [isDarkMode, setIsDarkMode] = useState(() => (localStorage.getItem(STORAGE_KEY) ?? 'dark') === 'dark');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    localStorage.setItem(STORAGE_KEY, isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const toggleTheme = useCallback(() => setIsDarkMode((dark) => !dark), []);

  return { isDarkMode, toggleTheme };
};
