import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { X, CheckCircle2, XCircle } from 'lucide-react';

export default function StudentResultModal({ result, onClose }) {
  const { themeStyles, accent } = useTheme();

  if (!result) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
      <div className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 rounded-2xl ${themeStyles.card} border shadow-2xl`}>
        {/* Header Modal */}
        <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-700/30">
          <div>
            <h3 className="text-lg font-bold">Chi Tiết Bài Làm</h3>
            <p className={`text-xs ${themeStyles.subText}`}>
              Học sinh: <span className="font-bold text-slate-200">{result.studentName}</span> ({result.studentEmail})
            </p>
            <p className={`text-xs ${themeStyles.subText}`}>
              Bài kiểm tra: <span className="font-bold text-amber-400">{result.quizTitle}</span> • Nộp lúc: {result.submittedAt}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 bg-slate-800/50 hover:bg-slate-800 rounded-xl transition text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tổng kết điểm */}
        <div className={`p-4 rounded-xl mb-6 flex justify-between items-center ${themeStyles.cardInner}`}>
          <div>
            <p className="text-xs text-slate-400">Tổng điểm đạt được</p>
            <p className="text-2xl font-extrabold text-emerald-400">
              {result.score} / {result.maxScore || result.totalQuestions} điểm
            </p>
          </div>
          <div className="text-right">
            <span className={`text-xs font-bold px-3 py-1 rounded-full ${result.score >= (result.maxScore || result.totalQuestions) * 0.5 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
              {result.score >= (result.maxScore || result.totalQuestions) * 0.8 ? 'Xuất sắc' : result.score >= (result.maxScore || result.totalQuestions) * 0.5 ? 'Đạt' : 'Cần cố gắng'}
            </span>
          </div>
        </div>

        {/* Danh sách chi tiết từng câu hỏi */}
        <div className="space-y-4">
          {result.details && result.details.map((item, index) => (
            <div 
              key={index} 
              className={`p-4 rounded-xl border ${
                item.isCorrect 
                  ? 'bg-emerald-500/5 border-emerald-500/30' 
                  : 'bg-rose-500/5 border-rose-500/30'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-800/60 text-slate-300">
                  Câu {index + 1} ({item.pointsEarned || (item.isCorrect ? 1 : 0)}/{item.maxPoints || 1}đ)
                </span>
                {item.isCorrect ? (
                  <span className="flex items-center gap-1 text-xs font-bold text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" /> Đúng
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs font-bold text-rose-400">
                    <XCircle className="w-4 h-4" /> Sai
                  </span>
                )}
              </div>

              <p className="text-sm font-semibold mb-3 text-slate-100">{item.question}</p>

              <div className="text-xs space-y-1.5 bg-black/20 p-3 rounded-lg">
                <p>
                  <strong className="text-slate-400">Học sinh chọn:</strong>{' '}
                  <span className={item.isCorrect ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
                    {item.userAnswer || "Không trả lời"}
                  </span>
                </p>
                <p>
                  <strong className="text-slate-400">Đáp án chuẩn:</strong>{' '}
                  <span className="text-emerald-400 font-bold">{item.correctAnswer}</span>
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-700/30 text-right">
          <button
            onClick={onClose}
            className={`py-2 px-6 ${accent.bg} text-white font-bold rounded-xl shadow transition`}
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}