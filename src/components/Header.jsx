import React from 'react';
import { Palette, LogOut, ShieldCheck, User } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function Header({ user, onLogout, onThemeChange }) {
  const { themes, currentTheme, setCurrentTheme } = useTheme();

  return (
    <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-md px-6 py-4 flex justify-between items-center">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-extrabold text-xl shadow-lg">
          W
        </div>
        <div>
          <h1 className="text-lg font-bold bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">Wayground Offline</h1>
          <p className="text-xs text-slate-400">Hệ thống bài tập không giới hạn</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Bộ chọn Theme */}
        <div className="flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700">
          <Palette className="w-4 h-4 text-indigo-400" />
          <select
            value={currentTheme}
            onChange={(e) => setCurrentTheme(e.target.value)}
            className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer"
          >
            {themes.map(t => <option key={t.id} value={t.id} className="bg-slate-900 text-white">{t.name}</option>)}
          </select>
        </div>

        {/* Thông tin User */}
        {user ? (
          <div className="flex items-center gap-3 bg-slate-800/50 px-3 py-1.5 rounded-lg border border-slate-700/60">
            <User className="w-4 h-4 text-emerald-400" />
            <div className="text-xs">
              <p className="font-semibold text-slate-200">{user.name}</p>
              <p className="text-slate-400 text-[10px]">{user.email}</p>
            </div>
            <button onClick={onLogout} title="Đăng xuất" className="ml-2 text-slate-400 hover:text-rose-400">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : null}
      </div>
    </header>
  );
}