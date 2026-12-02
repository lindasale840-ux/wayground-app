import React from 'react';
import { UserCheck } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function AuthCard({
  nameInput,
  setNameInput,
  gmailInput,
  setGmailInput,
  passwordInput = '',
  setPasswordInput = () => {},
  onLogin
}) {
  const { themeStyles, accent } = useTheme();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onLogin) {
      onLogin();
    }
  };

  return (
    <div className={`max-w-md mx-auto p-8 rounded-2xl ${themeStyles.card} border text-center mt-12 shadow-2xl`}>
      <UserCheck className={`w-12 h-12 ${accent.text} mx-auto mb-4`} />
      <h2 className="text-2xl font-bold mb-2">Đăng Nhập Hệ Thống</h2>
      <p className={`text-xs ${themeStyles.subText} mb-6`}>
        Học sinh dùng đúng Gmail và mật khẩu đã được tạo; giáo viên nhập Gmail giáo viên để vào quản trị.
      </p>

      <form onSubmit={handleSubmit} className="space-y-3 text-left">
        <div>
          <label className="block text-xs font-semibold mb-1 opacity-80">Họ và tên</label>
          <input
            type="text"
            placeholder="Họ và tên của bạn"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            className={`w-full p-3 rounded-xl border focus:outline-none ${themeStyles.input}`}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1 opacity-80">Địa chỉ Gmail</label>
          <input
            type="email"
            placeholder="Ví dụ: nguyenvanan@gmail.com"
            value={gmailInput}
            onChange={(e) => setGmailInput(e.target.value)}
            className={`w-full p-3 rounded-xl border focus:outline-none ${themeStyles.input}`}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1 opacity-80">
            Mật khẩu (học sinh nhập mật khẩu được cấp)
          </label>
          <input
            type="password"
            placeholder="Ví dụ: nguyenvanan123"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            className={`w-full p-3 rounded-xl border focus:outline-none ${themeStyles.input}`}
          />
        </div>

        <button
          type="submit"
          className={`w-full py-3 mt-2 ${accent.bg} ${accent.hover} text-white font-semibold rounded-xl transition shadow-lg`}
        >
          Tiếp tục vào ứng dụng
        </button>
      </form>
    </div>
  );
}