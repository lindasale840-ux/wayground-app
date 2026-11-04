import React, { useState } from 'react';
import { CheckCircle2, XCircle, ArrowRight, Award } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useTheme } from '../context/ThemeContext';

export default function StudentQuiz({ quiz, user, onFinish }) {
  const { activeTheme } = useTheme();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [shortAnswerInput, setShortAnswerInput] = useState('');
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]);

  const currentQ = quiz.questions[currentIndex];

  const handleCheckAnswer = (answerGiven) => {
    if (isAnswered) return;

    let correct = false;
    if (currentQ.type === 'short_answer') {
      correct = answerGiven.trim().toLowerCase() === currentQ.correctAnswer.trim().toLowerCase();
    } else {
      correct = answerGiven.trim().toLowerCase() === currentQ.correctAnswer.trim().toLowerCase();
    }

    setIsAnswered(true);
    setIsCorrect(correct);
    if (correct) {
      setScore((prev) => prev + 1);
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.8 } });
    }

    setUserAnswers((prev) => [
      ...prev,
      {
        questionId: currentQ.id,
        question: currentQ.question,
        userAnswer: answerGiven,
        correctAnswer: currentQ.correctAnswer,
        isCorrect: correct,
      },
    ]);
  };

  const handleNextQuestion = () => {
    if (currentIndex < quiz.questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setShortAnswerInput('');
      setIsAnswered(false);
      setIsCorrect(false);
    } else {
      // Hoàn thành bài kiểm tra
      const finalResult = {
        quizId: quiz.id,
        quizTitle: quiz.title,
        studentName: user.name,
        studentEmail: user.email,
        score: score + (isCorrect ? 0 : 0),
        totalQuestions: quiz.questions.length,
        submittedAt: new Date().toLocaleString('vi-VN'),
        details: userAnswers
      };
      onFinish(finalResult);
    }
  };

  return (
    <div className={`max-w-3xl mx-auto p-6 rounded-2xl ${activeTheme.card} border transition-all`}>
      {/* Header Tiến Trình */}
      <div className="flex justify-between items-center mb-6 border-b border-gray-700/40 pb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">Câu hỏi {currentIndex + 1} / {quiz.questions.length}</span>
          <h2 className="text-xl font-bold mt-1">{quiz.title}</h2>
        </div>
        <div className="text-right">
          <span className="text-sm text-slate-400">Thí sinh:</span>
          <p className="font-semibold text-indigo-300">{user.name} ({user.email})</p>
        </div>
      </div>

      {/* Nội dung câu hỏi */}
      <h3 className="text-lg font-medium mb-6">{currentQ.question}</h3>

      {/* Lựa chọn đáp án */}
      <div className="space-y-3 mb-6">
        {currentQ.type === 'short_answer' ? (
          <div className="flex gap-2">
            <input
              type="text"
              disabled={isAnswered}
              value={shortAnswerInput}
              onChange={(e) => setShortAnswerInput(e.target.value)}
              placeholder="Nhập câu trả lời của bạn..."
              className="flex-1 px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 focus:outline-none focus:border-indigo-500"
            />
            {!isAnswered && (
              <button
                onClick={() => handleCheckAnswer(shortAnswerInput)}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 font-semibold rounded-xl"
              >
                Trả lời
              </button>
            )}
          </div>
        ) : (
          currentQ.options.map((option, idx) => {
            let btnStyle = "bg-slate-800/60 border-slate-700 hover:border-indigo-500";
            
            // Xử lý phản hồi màu sắc tức thì khi chọn đáp án
            if (isAnswered) {
              if (option.trim().toLowerCase() === currentQ.correctAnswer.trim().toLowerCase()) {
                btnStyle = "bg-emerald-500/20 border-emerald-500 text-emerald-300 font-semibold";
              } else if (selectedOption === option) {
                btnStyle = "bg-rose-500/20 border-rose-500 text-rose-300";
              } else {
                btnStyle = "bg-slate-800/30 border-slate-800 opacity-50";
              }
            }

            return (
              <button
                key={idx}
                disabled={isAnswered}
                onClick={() => {
                  setSelectedOption(option);
                  handleCheckAnswer(option);
                }}
                className={`w-full text-left p-4 rounded-xl border transition flex items-center justify-between ${btnStyle}`}
              >
                <span>{option}</span>
                {isAnswered && option.trim().toLowerCase() === currentQ.correctAnswer.trim().toLowerCase() && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                )}
                {isAnswered && selectedOption === option && option.trim().toLowerCase() !== currentQ.correctAnswer.trim().toLowerCase() && (
                  <XCircle className="w-5 h-5 text-rose-400" />
                )}
              </button>
            );
          })
        )}
      </div>

      {/* Hiển thị kết quả & Giải thích TỨC THÌ (Yêu cầu 2) */}
      {isAnswered && (
        <div className={`p-4 rounded-xl mb-6 border ${isCorrect ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-200' : 'bg-rose-950/40 border-rose-800/60 text-rose-200'}`}>
          <div className="flex items-center gap-2 font-bold mb-1">
            {isCorrect ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : <XCircle className="w-5 h-5 text-rose-400" />}
            <span>{isCorrect ? 'Chính xác! Đã cộng điểm.' : 'Chưa chính xác!'}</span>
          </div>
          {!isCorrect && (
            <p className="text-sm mt-1">Đáp án đúng là: <strong className="underline">{currentQ.correctAnswer}</strong></p>
          )}
          {currentQ.explanation && (
            <p className="text-xs text-slate-300 mt-2 italic">Giải thích: {currentQ.explanation}</p>
          )}
        </div>
      )}

      {/* Nút chuyển câu tiếp theo */}
      {isAnswered && (
        <button
          onClick={handleNextQuestion}
          className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg"
        >
          <span>{currentIndex < quiz.questions.length - 1 ? 'Câu tiếp theo' : 'Xem kết quả bài nộp'}</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}