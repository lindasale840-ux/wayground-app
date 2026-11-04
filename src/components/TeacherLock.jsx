import React from 'react';
import { Lock } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function TeacherLock({ teacherPinInput, setTeacherPinInput, onUnlock }) {
  const { themeStyles, accent } = useTheme();

  return (
    <div className={`max-w-md mx-auto p-8 rounded-2xl ${themeStyles.card} border text-center`}>
      <Lock className="w-12 h-12 text-amber-400 mx-auto mb-3" />
      <h3 className="text-xl font-bold mb-2">Xác Thực Mật Khẩu Quản Trị</h3>
      <p className={`text-xs ${themeStyles.subText} mb-4`}>Nhập mật khẩu (Mặc định: 888888)</p>
      <form onSubmit={onUnlock} className="space-y-3">
        <input
          type="password"
          placeholder="Mật khẩu bảo vệ"
          value={teacherPinInput}
          onChange={(e) => setTeacherPinInput(e.target.value)}
          className={`w-full p-3 rounded-xl border text-center focus:outline-none ${themeStyles.input}`}
        />
        <button type="submit" className={`w-full py-3 ${accent.bg} text-white font-bold rounded-xl shadow`}>
          Mở Khóa Quản Trị
        </button>
      </form>
    </div>
  );
}