import React, { createContext, useContext, useState } from 'react';

const ThemeContext = createContext();

// Bảng màu pastel nhẹ nhàng
export const accentColors = [
  { 
    id: 'pink-pastel', 
    name: 'Hồng Pastel', 
    ring: 'focus:ring-pink-400', 
    text: 'text-pink-400', 
    bg: 'bg-pink-500/80 hover:bg-pink-500', 
    gradient: 'from-pink-500 to-rose-400',
    // Thêm ánh sắc màu trong suốt cho nền body theo từng chủ đề màu
    tintDark: 'bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(244,114,182,0.15),rgba(255,255,255,0))]',
    tintLight: 'bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(244,114,182,0.2),rgba(255,255,255,1))]'
  },
  { 
    id: 'blue-pastel', 
    name: 'Xanh Da Trời Pastel', 
    ring: 'focus:ring-sky-400', 
    text: 'text-sky-400', 
    bg: 'bg-sky-500/80 hover:bg-sky-500', 
    gradient: 'from-sky-500 to-blue-400',
    tintDark: 'bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(56,189,248,0.15),rgba(255,255,255,0))]',
    tintLight: 'bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(56,189,248,0.2),rgba(255,255,255,1))]'
  },
  { 
    id: 'mint-pastel', 
    name: 'Xanh Bạc Hà Pastel', 
    ring: 'focus:ring-teal-400', 
    text: 'text-teal-400', 
    bg: 'bg-teal-500/80 hover:bg-teal-500', 
    gradient: 'from-teal-500 to-emerald-400',
    tintDark: 'bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(45,212,191,0.15),rgba(255,255,255,0))]',
    tintLight: 'bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(45,212,191,0.2),rgba(255,255,255,1))]'
  },
];

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [accent, setAccent] = useState(accentColors[0]);

  // Thiết lập hiệu ứng kính mờ (Glassmorphism) và pha màu nền trong suốt
  const themeStyles = {
    bg: isDarkMode 
      ? `bg-slate-950 text-slate-100 ${accent.tintDark}` 
      : `bg-slate-50 text-slate-900 ${accent.tintLight}`,
      
    // Thêm độ trong suốt (opacity / backdrop-blur) cho các thẻ card để hiện ánh màu nền phía sau
    card: isDarkMode 
      ? 'bg-slate-900/70 backdrop-blur-md border-slate-800/80 shadow-2xl' 
      : 'bg-white/70 backdrop-blur-md border-slate-200/80 shadow-2xl',
      
    cardInner: isDarkMode 
      ? 'bg-slate-800/40 backdrop-blur-sm border-slate-700/50 text-slate-200' 
      : 'bg-slate-100/60 backdrop-blur-sm border-slate-200/60 text-slate-800',
      
    input: isDarkMode 
      ? 'bg-slate-800/60 border-slate-700 text-white placeholder-slate-500 focus:border-pink-400' 
      : 'bg-white/80 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-pink-500',
      
    header: isDarkMode 
      ? 'bg-slate-900/60 backdrop-blur-xl border-slate-800/60' 
      : 'bg-white/60 backdrop-blur-xl border-slate-200/60 shadow-sm',
      
    subText: isDarkMode ? 'text-slate-400' : 'text-slate-500',
  };

  return (
    <ThemeContext.Provider value={{ isDarkMode, setIsDarkMode, accent, setAccent, accentColors, themeStyles }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);