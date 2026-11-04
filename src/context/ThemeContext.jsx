import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const themes = [
  { id: 'dark', name: 'Tối Sang Trọng', bg: 'bg-slate-950', text: 'text-white', card: 'bg-slate-900/90 border-slate-800' },
  { id: 'light', name: 'Sáng Thanh Lịch', bg: 'bg-gray-100', text: 'text-gray-900', card: 'bg-white border-gray-200 shadow-md' },
  { id: 'ocean', name: 'Biển Xanh', bg: 'bg-cyan-950', text: 'text-cyan-50', card: 'bg-cyan-900/90 border-cyan-800' },
  { id: 'sunset', name: 'Hoàng Hôn', bg: 'bg-rose-950', text: 'text-rose-50', card: 'bg-rose-900/90 border-rose-800' },
];

export const ThemeProvider = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState('dark');
  const [customBgUrl, setCustomBgUrl] = useState('');

  const activeTheme = themes.find(t => t.id === currentTheme) || themes[0];

  return (
    <ThemeContext.Provider value={{ currentTheme, setCurrentTheme, activeTheme, customBgUrl, setCustomBgUrl, themes }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);