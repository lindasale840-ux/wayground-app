import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { Clock, CheckCircle2, XCircle, ArrowRight, Volume2, Mic, MicOff } from 'lucide-react';

const playSound = (type) => {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'correct') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime);
      osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.1);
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
  } catch (e) {}
};

export default function StudentQuiz({ quiz, user, onFinish }) {
  const { themeStyles, accent } = useTheme();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState([]);
  const [isAnswered, setIsAnswered] = useState(false);
  const [totalEarnedScore, setTotalEarnedScore] = useState(0);
  const [details, setDetails] = useState([]);
  const [answerStatus, setAnswerStatus] = useState(null);

  // State cho nhận diện giọng nói (Speaking)
  const [isListening, setIsListening] = useState(false);
  const [spokenText, setSpokenText] = useState('');

  // State cho câu hỏi điền vào chỗ trống (Fill in the blank)
  const [textAnswer, setTextAnswer] = useState('');

  // State cho nút nghe đọc tiếng Trung (Text-to-Speech)
  const [isSpeaking, setIsSpeaking] = useState(false);

  const currentQuestion = quiz.questions[currentIndex];
  const questionTime = currentQuestion.timeLimit || 30;
  const [timeLeft, setTimeLeft] = useState(questionTime);

  useEffect(() => {
    setTimeLeft(currentQuestion.timeLimit || 30);
    setSelectedAnswers([]);
    setIsAnswered(false);
    setAnswerStatus(null);
    setSpokenText('');
    setTextAnswer('');
    setIsSpeaking(false);

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [currentIndex, quiz]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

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

  const handleSpeakChinese = (rawText) => {
    if (!('speechSynthesis' in window)) {
      alert("Trình duyệt này chưa hỗ trợ đọc văn bản. Hãy dùng Google Chrome hoặc Edge.");
      return;
    }

    const textToRead = String(rawText || '').trim();
    if (!textToRead) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.9;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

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

  const handleStartListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Trình duyệt của bạn không hỗ trợ tính năng nhận diện giọng nói! Vui lòng dùng Google Chrome.");
      return;
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'zh-CN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setSpokenText("Đang lắng nghe giọng đọc của bạn...");
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setSpokenText(transcript);
      setIsListening(false);
      checkAndSubmitAnswer([transcript]);
    };

    recognition.onerror = () => {
      setIsListening(false);
      setSpokenText("Không nhận diện được giọng nói. Hãy thử lại!");
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleTextSubmit = () => {
    if (!textAnswer.trim()) {
      alert("Vui lòng nhập câu trả lời của bạn!");
      return;
    }
    checkAndSubmitAnswer([textAnswer.trim()]);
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

    const userArr = answersToCheck.map(s => s.trim().toLowerCase());

    if (qType === 'multiple_select') {
      isCorrect = correctArr.length === userArr.length && correctArr.every(val => userArr.includes(val));
    } else if (qType === 'speaking') {
      const userStr = userArr[0] || "";
      const correctStr = correctArr[0] || "";
      isCorrect = userStr.includes(correctStr) || correctStr.includes(userStr);
    } else if (qType === 'fill_in_the_blank') {
      const userStr = String(answersToCheck[0] || '').trim().toLowerCase();
      const correctStr = String(currentQuestion.correctAnswer || '').trim().toLowerCase();
      isCorrect = userStr === correctStr;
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

  const isOptionCorrect = (opt) => {
    const rawCorrect = currentQuestion.correctAnswer || "";
    if (typeof rawCorrect === 'string') {
      return rawCorrect.split(',').map(s => s.trim().toLowerCase()).includes(String(opt).trim().toLowerCase());
    }
    return Array.isArray(rawCorrect) && rawCorrect.map(s => String(s).trim().toLowerCase()).includes(String(opt).trim().toLowerCase());
  };

  const textForSpeech = currentQuestion.ttsText || currentQuestion.question;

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

      <div className="mb-6 space-y-4">
        <p className="text-base font-semibold leading-relaxed">{currentQuestion.question}</p>

        {/* Nút nghe đọc tiếng Trung bằng giọng máy */}
        {!currentQuestion.audioUrl && textForSpeech && (
          <div className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${themeStyles.cardInner}`}>
            <div className="text-xs">
              <p className="font-semibold">Nghe đọc tiếng Trung</p>
              <p className="opacity-75">Đọc trực tiếp trên trình duyệt, không cần link file âm thanh</p>
            </div>
            <button
              type="button"
              onClick={() => handleSpeakChinese(textForSpeech)}
              className={`py-2 px-3.5 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 shadow transition whitespace-nowrap ${
                isSpeaking ? 'bg-amber-500' : `${accent.bg} ${accent.hover}`
              }`}
            >
              <Volume2 className="w-4 h-4" />
              <span>{isSpeaking ? 'Đang đọc...' : 'Nghe đọc'}</span>
            </button>
          </div>
        )}

        {currentQuestion.audioUrl && (
          <div className={`p-4 rounded-xl border flex items-center gap-3 ${themeStyles.cardInner}`}>
            <Volume2 className={`w-6 h-6 ${accent.text} animate-bounce`} />
            <div className="flex-1">
              <p className="text-xs font-semibold mb-1">Đoạn ghi âm bài nghe:</p>
              <audio controls src={currentQuestion.audioUrl} className="w-full h-8">
                Trình duyệt không hỗ trợ thẻ audio.
              </audio>
            </div>
          </div>
        )}

        {currentQuestion.imageUrl && (
          <div className="rounded-xl overflow-hidden border border-slate-700/50 max-h-60 flex justify-center bg-slate-900/50">
            <img src={currentQuestion.imageUrl} alt="Minh họa" className="object-contain max-h-60" />
          </div>
        )}
      </div>

      {/* Phân loại giao diện theo từng dạng câu hỏi */}
      {currentQuestion.type === 'speaking' ? (
        <div className="text-center py-6 space-y-4 mb-6">
          <div className={`p-6 rounded-2xl border ${themeStyles.cardInner} flex flex-col items-center justify-center`}>
            <button
              onClick={handleStartListening}
              disabled={isAnswered || isListening}
              className={`w-20 h-20 rounded-full flex items-center justify-center text-white shadow-lg transition transform active:scale-95 ${
                isListening ? 'bg-rose-500 animate-pulse' : `${accent.bg} ${accent.hover}`
              }`}
            >
              {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
            </button>
            <p className="text-xs mt-3 font-medium opacity-80">
              {isListening ? "Đang nghe bạn đọc... Hãy nói rõ ràng!" : "Bấm vào micro để bắt đầu đọc tiếng Trung"}
            </p>
            {spokenText && (
              <div className="mt-4 p-3 rounded-xl bg-black/20 w-full text-sm">
                <span className="opacity-70 text-xs">Hệ thống nhận diện:</span> <strong className="text-amber-400">{spokenText}</strong>
              </div>
            )}
          </div>
        </div>
      ) : currentQuestion.type === 'fill_in_the_blank' ? (
        <div className="space-y-4 mb-6">
          <div className={`p-4 rounded-xl border ${themeStyles.cardInner}`}>
            <p className="text-xs font-semibold mb-2 opacity-80">Nhập đáp án của bạn (Chữ Hán hoặc Pinyin):</p>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ví dụ: 是 hoặc shi"
                value={textAnswer}
                onChange={(e) => setTextAnswer(e.target.value)}
                disabled={isAnswered}
                className={`w-full p-3 rounded-xl border text-base font-semibold focus:outline-none ${themeStyles.input}`}
              />
              {!isAnswered && (
                <button
                  onClick={handleTextSubmit}
                  className={`py-3 px-6 ${accent.bg} text-white font-bold rounded-xl shadow transition whitespace-nowrap`}
                >
                  Nộp đáp án
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 mb-6">
          {currentQuestion.options && currentQuestion.options.map((opt, idx) => {
            const isSelected = selectedAnswers.includes(opt);
            const correct = isOptionCorrect(opt);

            let buttonStyle = `${themeStyles.cardInner} hover:border-slate-500`;
            let icon = null;

            if (isAnswered) {
              if (correct) {
                buttonStyle = 'bg-emerald-500/20 border-emerald-500 text-emerald-200 font-bold';
                icon = <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
              } else if (isSelected && !correct) {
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
      )}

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
            <span>{answerStatus === 'correct' ? 'Chính xác tuyệt vời!' : 'Chưa chính xác!'}</span>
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