import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { Clock, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';

// Hàm tạo âm thanh thông báo trực tiếp bằng Web Audio API (Không cần file mp3 ngoài)
const playSound = (type) => {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'correct') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // Nốt D5
      osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.1); // Nốt A5
      gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.3);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, audioCtx.currentTime);
      osc.frequency.setValueAtTime(100, audioCtx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.3);
    }
  } catch (e) {
    // Trình duyệt chặn âm thanh tự động nếu chưa tương tác
  }
};

export default function StudentQuiz({ quiz, user, onFinish }) {
  const { themeStyles, accent } = useTheme();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState([]);
  const [isAnswered, setIsAnswered] = useState(false);
  const [totalEarnedScore, setTotalEarnedScore] = useState(0);
  const [details, setDetails] = useState([]);
  const [answerStatus, setAnswerStatus] = useState(null);

  const currentQuestion = quiz.questions[currentIndex];
  const questionTime = currentQuestion.timeLimit || 30; 
  const [timeLeft, setTimeLeft] = useState(questionTime);

  useEffect(() => {
    setTimeLeft(currentQuestion.timeLimit || 30);
    setSelectedAnswers([]);
    setIsAnswered(false);
    setAnswerStatus(null);
  }, [currentIndex, quiz]);

  useEffect(() => {
    if (isAnswered) return;
    if (timeLeft <= 0) {
      handleTimeOut();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, isAnswered]);

  const handleTimeOut = () => {
    if (isAnswered) return;
    setIsAnswered(true);
    setAnswerStatus('incorrect');
    playSound('incorrect');
    const record = {
      questionId: currentQuestion.id || currentIndex,
      question: currentQuestion.question,
      userAnswer: "Hết thời gian",
      correctAnswer: currentQuestion.correctAnswer,
      isCorrect: false,
      pointsEarned: 0,
      maxPoints: Number(currentQuestion.points) || 1
    };
    setDetails(prev => [...prev, record]);
  };

  const handleSelectOption = (option) => {
    if (isAnswered) return;
    const qType = currentQuestion.type || 'multiple_choice';

    if (qType === 'multiple_select') {
      if (selectedAnswers.includes(option)) {
        setSelectedAnswers(selectedAnswers.filter(item => item !== option));
      } else {
        setSelectedAnswers([...selectedAnswers, option]);
      }
    } else {
      setSelectedAnswers([option]);
      checkAndSubmitAnswer([option]);
    }
  };

  const checkAndSubmitAnswer = (answersToCheck) => {
    if (isAnswered) return;
    setIsAnswered(true);

    const qType = currentQuestion.type || 'multiple_choice';
    let isCorrect = false;

    const rawCorrect = currentQuestion.correctAnswer || "";
    let correctArr = [];
    if (typeof rawCorrect === 'string') {
      correctArr = rawCorrect.split(',').map(s => s.trim().toLowerCase());
    } else if (Array.isArray(rawCorrect)) {
      correctArr = rawCorrect.map(s => String(s).trim().toLowerCase());
    }

    const userArr = answersToCheck.map(s => String(s).trim().toLowerCase());

    if (qType === 'multiple_select') {
      isCorrect = correctArr.length === userArr.length && correctArr.every(val => userArr.includes(val));
    } else {
      isCorrect = userArr.length === 1 && correctArr.includes(userArr[0]);
    }

    const questionPoints = Number(currentQuestion.points) || 1;
    const earned = isCorrect ? questionPoints : 0;

    setTotalEarnedScore(prev => prev + earned);
    setAnswerStatus(isCorrect ? 'correct' : 'incorrect');
    playSound(isCorrect ? 'correct' : 'incorrect');

    const record = {
      questionId: currentQuestion.id || currentIndex,
      question: currentQuestion.question,
      userAnswer: answersToCheck.join(', '),
      correctAnswer: String(currentQuestion.correctAnswer),
      isCorrect,
      pointsEarned: earned,
      maxPoints: questionPoints
    };
    setDetails(prev => [...prev, record]);
  };

  const handleNextQuestion = () => {
    const totalMax = quiz.questions.reduce((sum, q) => sum + (Number(q.points) || 1), 0);

    if (currentIndex + 1 < quiz.questions.length) {
      setCurrentIndex(prev => prev + 1);
    } else {
      const finalResult = {
        quizId: quiz.id,
        quizTitle: quiz.title,
        studentName: user.name,
        studentEmail: user.email,
        score: totalEarnedScore,
        maxScore: totalMax,
        totalQuestions: quiz.questions.length,
        submittedAt: new Date().toLocaleString('vi-VN'),
        details
      };
      onFinish(finalResult);
    }
  };

  // Hàm kiểm tra xem 1 option có phải là đáp án đúng không (để tô sáng trực quan)
  const isOptionCorrect = (opt) => {
    const rawCorrect = currentQuestion.correctAnswer || "";
    if (typeof rawCorrect === 'string') {
      return rawCorrect.split(',').map(s => s.trim().toLowerCase()).includes(String(opt).trim().toLowerCase());
    }
    return Array.isArray(rawCorrect) && rawCorrect.map(s => String(s).trim().toLowerCase()).includes(String(opt).trim().toLowerCase());
  };

  return (
    <div className={`max-w-2xl mx-auto p-8 rounded-2xl ${themeStyles.card} border shadow-2xl transition-all duration-300`}>
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-700/30">
        <div>
          <span className={`text-xs font-bold px-3 py-1 rounded-full bg-slate-800/50 ${accent.text} border border-slate-700/50`}>
            Câu {currentIndex + 1} / {quiz.questions.length} • ({Number(currentQuestion.points) || 1} điểm)
          </span>
          <h2 className="text-lg font-bold mt-2">{quiz.title}</h2>
        </div>

        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border ${timeLeft <= 10 ? 'bg-rose-500/20 border-rose-500 text-rose-400 animate-pulse' : themeStyles.cardInner}`}>
          <Clock className="w-4 h-4" />
          <span className="font-mono font-bold text-base">{timeLeft}s</span>
        </div>
      </div>

      <div className="mb-6">
        <p className="text-base font-semibold mb-4 leading-relaxed">{currentQuestion.question}</p>
        
        {currentQuestion.imageUrl && (
          <div className="mb-4 rounded-xl overflow-hidden border border-slate-700/50 max-h-60 flex justify-center bg-slate-900/50">
            <img src={currentQuestion.imageUrl} alt="Minh họa" className="object-contain max-h-60" />
          </div>
        )}
      </div>

      {/* Danh sách các lựa chọn có tô màu trực quan Đúng/Sai */}
      <div className="space-y-3 mb-6">
        {currentQuestion.options && currentQuestion.options.map((opt, idx) => {
          const isSelected = selectedAnswers.includes(opt);
          const correct = isOptionCorrect(opt);

          let buttonStyle = `${themeStyles.cardInner} hover:border-slate-500`;
          let icon = null;

          if (isAnswered) {
            if (correct) {
              // Đáp án đúng luôn được highlight màu xanh lá kèm dấu tích
              buttonStyle = 'bg-emerald-500/20 border-emerald-500 text-emerald-200 font-bold';
              icon = <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
            } else if (isSelected && !correct) {
              // Lựa chọn của học sinh mà bị sai -> Highlight đỏ kèm dấu X
              buttonStyle = 'bg-rose-500/20 border-rose-500 text-rose-200';
              icon = <XCircle className="w-5 h-5 text-rose-400" />;
            }
          } else if (isSelected) {
            buttonStyle = `${accent.bg} text-white border-transparent shadow-lg`;
            icon = <CheckCircle2 className="w-5 h-5" />;
          }

          return (
            <button
              key={idx}
              onClick={() => handleSelectOption(opt)}
              disabled={isAnswered && (currentQuestion.type !== 'multiple_select')}
              className={`w-full p-4 rounded-xl border text-left font-medium transition flex items-center justify-between ${buttonStyle}`}
            >
              <span>{opt}</span>
              {icon}
            </button>
          );
        })}
      </div>

      {currentQuestion.type === 'multiple_select' && !isAnswered && (
        <button
          onClick={() => checkAndSubmitAnswer(selectedAnswers)}
          disabled={selectedAnswers.length === 0}
          className={`w-full py-3 ${accent.bg} text-white font-bold rounded-xl shadow-lg mb-6 transition disabled:opacity-50`}
        >
          Xác nhận các đáp án đã chọn
        </button>
      )}

      {isAnswered && (
        <div className={`p-4 rounded-xl mb-6 border animate-fadeIn ${
          answerStatus === 'correct' ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300' : 'bg-rose-500/10 border-rose-500/40 text-rose-300'
        }`}>
          <div className="flex items-center gap-2 font-bold mb-1 text-sm">
            {answerStatus === 'correct' ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
            <span>{answerStatus === 'correct' ? 'Chính xác!' : 'Chưa chính xác! (Các đáp án đúng đã được tô xanh ở trên)'}</span>
          </div>
          {currentQuestion.explanation && (
            <p className="text-xs mt-1 opacity-90">💡 <strong>Giải thích:</strong> {currentQuestion.explanation}</p>
          )}
        </div>
      )}

      {isAnswered && (
        <button
          onClick={handleNextQuestion}
          className={`w-full py-3.5 bg-gradient-to-r ${accent.gradient} text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 transition transform active:scale-95`}
        >
          <span>{currentIndex + 1 < quiz.questions.length ? 'Câu tiếp theo' : 'Xem kết quả tổng kết'}</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}