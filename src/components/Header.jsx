import React from 'react';
import { Moon, Sun, LogOut, User } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function Header({ user, onLogout }) {
  const { isDarkMode, setIsDarkMode, accent, setAccent, accentColors, themeStyles } = useTheme();

  return (
    <header className={`border-b backdrop-blur-md px-6 py-4 flex justify-between items-center sticky top-0 z-50 transition-colors ${themeStyles.header}`}>
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${accent.gradient} flex items-center justify-center text-white font-extrabold text-xl shadow-lg`}>
          W
        </div>
        <div>
          <h1 className="text-lg font-bold bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">Wayground App</h1>
          <p className={`text-xs ${themeStyles.subText}`}>Hệ thống bài tập không giới hạn</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Bảng chọn màu chủ đạo trực tiếp */}
        <div className="flex items-center gap-1.5 bg-slate-800/20 dark:bg-slate-800/60 p-1.5 rounded-xl border border-slate-700/40">
          <span className={`text-xs font-semibold px-1 hidden md:inline ${themeStyles.subText}`}>Màu:</span>
          {accentColors.map((color) => (
            <button
              key={color.id}
              type="button"
              onClick={() => setAccent(color)}
              title={color.name}
              className={`w-5 h-5 rounded-full ${color.bg} transition transform hover:scale-110 ${accent.id === color.id ? 'ring-2 ring-white scale-110 shadow-md' : 'opacity-70 hover:opacity-100'}`}
            />
          ))}
        </div>

        {/* Nút bật/tắt Dark - Light Mode */}
        <button
          type="button"
          onClick={() => setIsDarkMode(!isDarkMode)}
          className={`p-2 rounded-xl border transition ${isDarkMode ? 'bg-slate-800 border-slate-700 text-amber-400' : 'bg-white border-slate-300 text-indigo-600 shadow-sm'}`}
          title="Đổi giao diện Sáng / Tối"
        >
          {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Thông tin User */}
        {user && (
          <div className={`flex items-center gap-3 px-3 py-1.5 rounded-xl border ${themeStyles.cardInner}`}>
            <User className={`w-4 h-4 ${accent.text}`} />
            <div className="text-xs">
              <p className="font-semibold">{user.name}</p>
              <p className={`text-[10px] ${themeStyles.subText}`}>{user.email}</p>
            </div>
            <button type="button" onClick={onLogout} title="Đăng xuất" className="ml-2 text-slate-400 hover:text-rose-400">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}