import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useTheme } from '../context/ThemeContext';
import { Clock, CheckCircle2, XCircle, ArrowRight, Volume2, Mic, MicOff, Lock, ArrowLeft, RotateCcw, Copy, Check } from 'lucide-react';
import { buildZaloResultMessage } from '../utils/resultTransfer';

const PINYIN_TONES = [
  'ā', 'á', 'ǎ', 'à',
  'ē', 'é', 'ě', 'è',
  'ī', 'í', 'ǐ', 'ì',
  'ō', 'ó', 'ǒ', 'ò',
  'ū', 'ú', 'ǔ', 'ù',
  'ü', 'ǖ', 'ǘ', 'ǚ', 'ǜ'
];

const shuffleArray = (arr = []) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const buildShuffledQuestions = (questions = [], shouldShuffle = true) => {
  const normalized = questions.map((q, idx) => ({
    ...q,
    _originalIndex: idx,
    options: Array.isArray(q.options) && shouldShuffle ? shuffleArray(q.options) : q.options
  }));
  return shouldShuffle ? shuffleArray(normalized) : normalized;
};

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

export default function StudentQuiz({
  quiz,
  user,
  onFinish,
  onExit,
  previousAttemptsCount = 0,
  maxAttempts = 1,
  shuffleQuestions = true
}) {
  const { themeStyles, accent } = useTheme();

  const studentKeyPart = encodeURIComponent(user?.email || user?.name || 'guest');
  const attemptStorageKey = `wayground_active_attempt_${studentKeyPart}_${quiz.id}`;
  const allowedAttempts = Number(quiz.maxAttempts ?? maxAttempts) || 1;

  const [isAttemptLocked, setIsAttemptLocked] = useState(
    () => previousAttemptsCount >= allowedAttempts
  );
  const [restoredNotice, setRestoredNotice] = useState(false);
  const [completedResult, setCompletedResult] = useState(null);
  const [copiedResult, setCopiedResult] = useState(false);

  const preparedQuestions = useMemo(() => {
    return buildShuffledQuestions(quiz.questions || [], shuffleQuestions);
  }, [quiz.id, shuffleQuestions]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState([]);
  const [isAnswered, setIsAnswered] = useState(false);
  const [totalEarnedScore, setTotalEarnedScore] = useState(0);
  const [details, setDetails] = useState([]);
  const [answerStatus, setAnswerStatus] = useState(null);

  const [isListening, setIsListening] = useState(false);
  const [spokenText, setSpokenText] = useState('');

  const [textAnswer, setTextAnswer] = useState('');
  const fillInputRef = useRef(null);

  const [isSpeaking, setIsSpeaking] = useState(false);

  const isSubmittedRef = useRef(false);
  const isRestoringRef = useRef(false);
  const hasInitializedRef = useRef(false);
  const detailsRef = useRef([]);
  const scoreRef = useRef(0);
  const indexRef = useRef(0);

  useEffect(() => {
    detailsRef.current = details;
  }, [details]);

  useEffect(() => {
    scoreRef.current = totalEarnedScore;
  }, [totalEarnedScore]);

  useEffect(() => {
    indexRef.current = currentIndex;
  }, [currentIndex]);

  const currentQuestion = preparedQuestions[currentIndex] || preparedQuestions[0];
  const questionTime = currentQuestion?.timeLimit || 30;
  const [timeLeft, setTimeLeft] = useState(questionTime);

  useEffect(() => {
    if (previousAttemptsCount >= allowedAttempts) {
      setIsAttemptLocked(true);
      hasInitializedRef.current = true;
      return;
    }

    let existingActive = null;
    try {
      const raw = localStorage.getItem(attemptStorageKey);
      if (raw) existingActive = JSON.parse(raw);
    } catch {
      existingActive = null;
    }

    if (existingActive && !isSubmittedRef.current) {
      const maxIdx = Math.max(0, (preparedQuestions.length || 1) - 1);
      const savedIndex = Math.min(Math.max(Number(existingActive.currentIndex) || 0, 0), maxIdx);
      const savedDetails = Array.isArray(existingActive.details) ? existingActive.details : [];
      const savedScore = Number(existingActive.score) || 0;

      isRestoringRef.current = true;
      setCurrentIndex(savedIndex);
      setDetails(savedDetails);
      setTotalEarnedScore(savedScore);
      setRestoredNotice(true);
      hasInitializedRef.current = true;
      return;
    }

    try {
      localStorage.setItem(
        attemptStorageKey,
        JSON.stringify({
          startedAt: Date.now(),
          currentIndex: 0,
          score: 0,
          details: []
        })
      );
    } catch {}

    hasInitializedRef.current = true;
  }, [attemptStorageKey, allowedAttempts, previousAttemptsCount, preparedQuestions.length]);

  useEffect(() => {
    if (!hasInitializedRef.current || isAttemptLocked || isSubmittedRef.current) return;
    try {
      localStorage.setItem(
        attemptStorageKey,
        JSON.stringify({
          startedAt: Date.now(),
          currentIndex: indexRef.current,
          score: scoreRef.current,
          details: detailsRef.current
        })
      );
    } catch {}
  }, [details, totalEarnedScore, currentIndex, isAttemptLocked, attemptStorageKey]);

  useEffect(() => {
    if (isAttemptLocked || completedResult) return;

    const handleBeforeUnload = (e) => {
      if (isSubmittedRef.current) return;
      e.preventDefault();
      e.returnValue = 'Tiến độ của bạn sẽ được lưu lại để tiếp tục làm bài.';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isAttemptLocked, completedResult]);

  useEffect(() => {
    if (!currentQuestion) return;
    setTimeLeft(currentQuestion.timeLimit || 30);
    setSelectedAnswers([]);
    setIsAnswered(false);
    setAnswerStatus(null);
    setSpokenText('');
    setTextAnswer('');
    setIsSpeaking(false);

    if (isRestoringRef.current) {
      isRestoringRef.current = false;
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [currentIndex, quiz.id]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (isAttemptLocked || isAnswered || completedResult) return;
    if (timeLeft <= 0) {
      handleTimeOut();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, isAnswered, isAttemptLocked, completedResult]);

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
    if (isAnswered || !currentQuestion) return;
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

  const handleInsertToneChar = (char) => {
    if (isAnswered) return;

    const inputEl = fillInputRef.current;
    if (!inputEl) {
      setTextAnswer((prev) => prev + char);
      return;
    }

    const start = inputEl.selectionStart ?? textAnswer.length;
    const end = inputEl.selectionEnd ?? textAnswer.length;
    const nextValue = textAnswer.slice(0, start) + char + textAnswer.slice(end);

    setTextAnswer(nextValue);

    requestAnimationFrame(() => {
      inputEl.focus();
      const nextCursorPos = start + char.length;
      inputEl.setSelectionRange(nextCursorPos, nextCursorPos);
    });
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
    const qType = currentQuestion?.type || 'multiple_choice';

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
    if (isAnswered || !currentQuestion) return;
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
    const totalMax = preparedQuestions.reduce((sum, q) => sum + (Number(q.points) || 1), 0);

    if (currentIndex + 1 < preparedQuestions.length) {
      setCurrentIndex(prev => prev + 1);
    } else {
      isSubmittedRef.current = true;
      try {
        localStorage.removeItem(attemptStorageKey);
      } catch {}

      const finalResult = {
        id: `res_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        quizId: String(quiz.id),
        quizTitle: quiz.title,
        studentName: user?.name,
        studentEmail: user?.email,
        score: totalEarnedScore,
        maxScore: totalMax,
        totalQuestions: preparedQuestions.length,
        submittedAt: new Date().toLocaleString('vi-VN'),
        details
      };
      setCompletedResult(finalResult);
    }
  };

  const handleCopyResultMessage = async () => {
    if (!completedResult) return;
    const text = buildZaloResultMessage(completedResult);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedResult(true);
      setTimeout(() => setCopiedResult(false), 3000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedResult(true);
      setTimeout(() => setCopiedResult(false), 3000);
    }
  };

  useEffect(() => {
    if (isAttemptLocked || completedResult || !currentQuestion) return;

    const handleKeyDown = (e) => {
      const activeTag = document.activeElement?.tagName?.toLowerCase();
      const isTypingInInput = activeTag === 'input' || activeTag === 'textarea';

      if (isAnswered && e.key === 'Enter') {
        e.preventDefault();
        handleNextQuestion();
        return;
      }

      if (isTypingInInput) {
        if (!isAnswered && currentQuestion.type === 'fill_in_the_blank' && e.key === 'Enter') {
          e.preventDefault();
          handleTextSubmit();
        }
        return;
      }

      const qType = currentQuestion.type || 'multiple_choice';

      if (!isAnswered && (qType === 'multiple_choice' || qType === 'multiple_select') && currentQuestion.options) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < currentQuestion.options.length) {
          e.preventDefault();
          handleSelectOption(currentQuestion.options[idx]);
        }
      }

      if (!isAnswered && qType === 'multiple_select' && e.key === 'Enter' && selectedAnswers.length > 0) {
        e.preventDefault();
        checkAndSubmitAnswer(selectedAnswers);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAttemptLocked, completedResult, isAnswered, currentIndex, currentQuestion, selectedAnswers, textAnswer]);

  if (completedResult) {
    return (
      <div className={`max-w-xl mx-auto p-8 rounded-2xl ${themeStyles.card} border shadow-2xl text-center space-y-5`}>
        <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">Hoàn thành bài thi!</h2>
          <p className="text-sm opacity-80 mt-1">
            Học sinh: <strong>{completedResult.studentName}</strong> • Bài: <strong>{completedResult.quizTitle}</strong>
          </p>
        </div>

        <div className={`p-4 rounded-xl border ${themeStyles.cardInner}`}>
          <p className="text-xs opacity-75">Điểm số đạt được</p>
          <p className="text-3xl font-extrabold text-emerald-400 mt-1">
            {completedResult.score} / {completedResult.maxScore}
          </p>
        </div>

        <div className={`p-4 rounded-xl border space-y-3 ${themeStyles.cardInner}`}>
          <p className="text-xs font-semibold leading-relaxed">
            Bấm nút bên dưới để sao chép kết quả rồi dán gửi vào Zalo cho cô giáo:
          </p>
          <button
            type="button"
            onClick={handleCopyResultMessage}
            className="w-full py-3 px-5 rounded-xl font-bold text-sm text-white bg-sky-600 hover:bg-sky-500 inline-flex items-center justify-center gap-2 transition active:scale-95"
          >
            {copiedResult ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedResult ? 'Đã sao chép kết quả! Hãy dán vào Zalo gửi cô' : 'Sao chép kết quả gửi cô'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onFinish && onFinish(completedResult)}
          className={`w-full py-3.5 rounded-xl font-bold text-white bg-gradient-to-r ${accent.gradient} shadow-lg transition active:scale-95`}
        >
          Hoàn tất & lưu trên máy này
        </button>
      </div>
    );
  }

  if (isAttemptLocked) {
    return (
      <div className={`max-w-xl mx-auto p-8 rounded-2xl ${themeStyles.card} border shadow-2xl text-center space-y-4`}>
        <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
          <Lock className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold">Đã hoàn thành số lượt làm bài cho phép</h2>
        <p className="text-sm opacity-80 leading-relaxed">
          Bài kiểm tra <strong>{quiz.title}</strong> giới hạn tối đa <strong>{allowedAttempts}</strong> lượt làm.
          Nếu cần làm lại, hãy báo giáo viên mở lại lượt làm bài cho bạn.
        </p>
        {onExit && (
          <button
            type="button"
            onClick={onExit}
            className={`py-3 px-6 rounded-xl font-bold text-white bg-gradient-to-r ${accent.gradient} inline-flex items-center gap-2 shadow-lg transition`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại danh sách bài kiểm tra</span>
          </button>
        )}
      </div>
    );
  }

  if (!currentQuestion) return null;

  const isOptionCorrect = (opt) => {
    const rawCorrect = currentQuestion.correctAnswer || "";
    if (typeof rawCorrect === 'string') {
      return rawCorrect.split(',').map(s => s.trim().toLowerCase()).includes(String(opt).trim().toLowerCase());
    }
    return Array.isArray(rawCorrect) && rawCorrect.map(s => String(s).trim().toLowerCase()).includes(String(opt).trim().toLowerCase());
  };

  const textForSpeech = currentQuestion.ttsText || currentQuestion.question;
  const progressPercent = Math.round(((currentIndex + (isAnswered ? 1 : 0)) / preparedQuestions.length) * 100);

  return (
    <div className={`max-w-2xl mx-auto p-8 rounded-2xl ${themeStyles.card} border shadow-2xl transition-all duration-300`}>
      {restoredNotice && (
        <div className="mb-4 p-3 rounded-xl bg-sky-500/15 border border-sky-500/40 text-sky-300 text-xs flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 font-medium">
            <RotateCcw className="w-4 h-4 shrink-0" />
            Đã khôi phục tiến độ bài làm từ câu {currentIndex + 1} (điểm tạm tính: {totalEarnedScore}).
          </span>
          <button
            type="button"
            onClick={() => setRestoredNotice(false)}
            className="underline font-semibold shrink-0"
          >
            Ẩn
          </button>
        </div>
      )}

      <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-700/30">
        <div>
          <span className={`text-xs font-bold px-3 py-1 rounded-full bg-slate-800/50 ${accent.text} border border-slate-700/50`}>
            Câu {currentIndex + 1} / {preparedQuestions.length} • ({Number(currentQuestion.points) || 1} điểm)
          </span>
          <h2 className="text-lg font-bold mt-2">{quiz.title}</h2>
        </div>

        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border ${timeLeft <= 10 ? 'bg-rose-500/20 border-rose-500 text-rose-400 animate-pulse' : themeStyles.cardInner}`}>
          <Clock className="w-4 h-4" />
          <span className="font-mono font-bold text-base">{timeLeft}s</span>
        </div>
      </div>

      <div className="mb-6 space-y-1.5">
        <div className="flex justify-between text-xs opacity-75">
          <span>Tiến độ làm bài</span>
          <span>{progressPercent}%</span>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-800/60 overflow-hidden">
          <div
            className={`h-full bg-gradient-to-r ${accent.gradient} transition-all duration-300`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <p className="text-[11px] opacity-60">
          Phím tắt: <kbd className="px-1.5 py-0.5 rounded bg-slate-800">1</kbd>–<kbd className="px-1.5 py-0.5 rounded bg-slate-800">4</kbd> chọn đáp án • <kbd className="px-1.5 py-0.5 rounded bg-slate-800">Enter</kbd> nộp / câu tiếp theo
        </p>
      </div>

      <div className="mb-6 space-y-4">
        <p className="text-base font-semibold leading-relaxed">{currentQuestion.question}</p>

        {!currentQuestion.audioUrl && currentQuestion.type !== 'speaking' && textForSpeech && (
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

      {currentQuestion.type === 'speaking' ? (
        <div className="text-center py-6 space-y-4 mb-6">
          <div className={`p-6 rounded-2xl border ${themeStyles.cardInner} flex flex-col items-center justify-center`}>
            <button
              type="button"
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
            {!isAnswered && (
              <div className="mb-3">
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-xs font-semibold opacity-85">
                    Chèn chữ cái có thanh điệu vào vị trí con trỏ:
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setTextAnswer('');
                      fillInputRef.current?.focus();
                    }}
                    className="text-[11px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 transition"
                  >
                    Xóa ô nhập
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PINYIN_TONES.map((toneChar) => (
                    <button
                      key={toneChar}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleInsertToneChar(toneChar)}
                      className="w-8 h-8 rounded-lg text-sm font-bold bg-slate-800/70 hover:bg-slate-700 border border-slate-700/60 transition active:scale-95"
                    >
                      {toneChar}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <p className="text-xs font-semibold mb-2 opacity-80">
              Nhập đáp án của bạn (Chữ Hán hoặc Pinyin):
            </p>
            <div className="flex gap-2">
              <input
                ref={fillInputRef}
                type="text"
                placeholder="Ví dụ: nǐ hǎo hoặc 是"
                value={textAnswer}
                onChange={(e) => setTextAnswer(e.target.value)}
                disabled={isAnswered}
                className={`w-full p-3 rounded-xl border text-base font-semibold focus:outline-none ${themeStyles.input}`}
              />
              {!isAnswered && (
                <button
                  type="button"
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
                type="button"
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
          type="button"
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
          type="button"
          onClick={handleNextQuestion}
          className={`w-full py-3.5 bg-gradient-to-r ${accent.gradient} text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 transition transform active:scale-95`}
        >
          <span>{currentIndex + 1 < preparedQuestions.length ? 'Câu tiếp theo' : 'Xem kết quả tổng kết'}</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}