import React from 'react';
import { UserCheck } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function AuthCard({ nameInput, setNameInput, gmailInput, setGmailInput, onLogin }) {
  const { themeStyles, accent } = useTheme();

  return (
    <div className={`max-w-md mx-auto p-8 rounded-2xl ${themeStyles.card} border text-center mt-12 shadow-2xl`}>
      <UserCheck className={`w-12 h-12 ${accent.text} mx-auto mb-4`} />
      <h2 className="text-2xl font-bold mb-2">Đăng Nhập Hệ Thống</h2>
      <p className={`text-xs ${themeStyles.subText} mb-6`}>Hệ thống bảo mật kết quả học sinh & phân quyền giáo viên.</p>

      <button 
        onClick={onLogin}
        className="w-full py-3 bg-white text-gray-800 font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-gray-100 mb-4 shadow border border-gray-200"
      >
        <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="Google" />
        <span>Đăng nhập với Google Gmail</span>
      </button>

      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-700/30"></div></div>
        <div className="relative text-xs uppercase px-2 text-slate-500 inline-block bg-inherit">Hoặc Nhập Nhanh</div>
      </div>

      <input
        type="text"
        placeholder="Họ và tên của bạn"
        value={nameInput}
        onChange={(e) => setNameInput(e.target.value)}
        className={`w-full p-3 rounded-xl border mb-3 focus:outline-none ${themeStyles.input}`}
      />
      <input
        type="email"
        placeholder="Địa chỉ Gmail"
        value={gmailInput}
        onChange={(e) => setGmailInput(e.target.value)}
        className={`w-full p-3 rounded-xl border mb-4 focus:outline-none ${themeStyles.input}`}
      />
      <button
        onClick={onLogin}
        className={`w-full py-3 ${accent.bg} ${accent.hover} text-white font-semibold rounded-xl transition shadow-lg`}
      >
        Tiếp tục vào ứng dụng
      </button>
    </div>
  );
}