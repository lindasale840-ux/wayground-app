import React from 'react';
import { GraduationCap } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function StudentPortal({ pinCodeInput, setPinCodeInput, onStartQuiz }) {
  const { themeStyles, accent } = useTheme();

  const handlePinChange = (e) => {
    const cleaned = String(e.target.value || '').replace(/\D+/g, '').slice(0, 6);
    setPinCodeInput(cleaned);
  };

  const handleStartClick = () => {
    const cleaned = String(pinCodeInput || '').replace(/\D+/g, '').trim();
    setPinCodeInput(cleaned);
    if (onStartQuiz) {
      onStartQuiz(cleaned);
    }
  };

  return (
    <div className={`max-w-lg mx-auto p-8 rounded-2xl ${themeStyles.card} border text-center shadow-xl`}>
      <GraduationCap className={`w-12 h-12 ${accent.text} mx-auto mb-3`} />
      <h3 className="text-xl font-bold mb-2">Phòng Thi Trực Tuyến</h3>
      <p className={`text-xs ${themeStyles.subText} mb-6`}>Nhập mã PIN gồm 6 chữ số từ giáo viên để bắt đầu.</p>

      <input
        type="text"
        inputMode="numeric"
        maxLength={6}
        placeholder="Ví dụ: 123456"
        value={pinCodeInput}
        onChange={handlePinChange}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            handleStartClick();
          }
        }}
        className={`w-full text-center text-2xl font-mono tracking-widest p-4 rounded-xl border mb-4 focus:outline-none ${themeStyles.input}`}
      />
      <button
        type="button"
        onClick={handleStartClick}
        className={`w-full py-3.5 bg-gradient-to-r ${accent.gradient} text-white font-bold rounded-xl shadow-lg transition transform active:scale-95`}
      >
        Vào Làm Bài Thi Ngay
      </button>
    </div>
  );
}