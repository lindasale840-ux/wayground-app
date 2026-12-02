import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import LZString from 'lz-string';
import { X, Copy, Check, Download, QrCode, AlertTriangle, FileCode } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { getStoredQuizzes } from '../services/storage';
import { PRESET_QUIZZES } from '../data/presetQuizzes';

const normalizePin = (rawPin) => String(rawPin || '').replace(/\D+/g, '').trim();

const buildCompactQuizPayload = (quizObj) => {
  return {
    id: String(quizObj.id),
    pinCode: normalizePin(quizObj.pinCode),
    title: quizObj.title,
    maxAttempts: quizObj.maxAttempts ?? 1,
    shuffleQuestions: quizObj.shuffleQuestions ?? true,
    createdAt: quizObj.createdAt,
    questions: Array.isArray(quizObj.questions) ? quizObj.questions : [],
  };
};

const encodeQuizToHash = (quizObj) => {
  const compactQuiz = buildCompactQuizPayload(quizObj);
  const jsonStr = JSON.stringify(compactQuiz);
  const compressed = LZString.compressToEncodedURIComponent(jsonStr);
  return `#quiz=${compressed}`;
};

const collectAllQuizzesForExport = (currentQuiz) => {
  const byPin = new Map();
  const withoutPin = [];

  const addItem = (item) => {
    if (!item || !item.id) return;
    const clean = {
      ...item,
      id: String(item.id),
      pinCode: normalizePin(item.pinCode),
      questions: Array.isArray(item.questions) ? item.questions : [],
    };
    if (clean.pinCode) {
      byPin.set(clean.pinCode, clean);
    } else {
      const idx = withoutPin.findIndex((q) => String(q.id) === clean.id);
      if (idx >= 0) withoutPin[idx] = clean;
      else withoutPin.unshift(clean);
    }
  };

  (PRESET_QUIZZES || []).forEach(addItem);
  (getStoredQuizzes() || []).forEach(addItem);
  if (currentQuiz) addItem(currentQuiz);

  return [...Array.from(byPin.values()), ...withoutPin];
};

export default function QuizShareQrModal({ quiz, onClose }) {
  const { themeStyles, accent } = useTheme();
  const canvasRef = useRef(null);

  // Mặc định tắt gắn thẳng toàn bộ đề vào URL để QR luôn ngắn, quét mượt cho đề 20 câu dài
  const [embedQuizData, setEmbedQuizData] = useState(false);
  const [copied, setCopied] = useState(false);
  const [qrError, setQrError] = useState('');

  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  const pinCode = normalizePin(quiz?.pinCode);

  const shareUrl = embedQuizData && quiz
    ? `${baseUrl}?pin=${encodeURIComponent(pinCode)}${encodeQuizToHash(quiz)}`
    : `${baseUrl}?pin=${encodeURIComponent(pinCode)}`;

  const isUrlTooLongForQr = shareUrl.length > 1400;

  useEffect(() => {
    if (!quiz || !canvasRef.current) return;
    setQrError('');

    QRCode.toCanvas(
      canvasRef.current,
      shareUrl,
      {
        width: 240,
        margin: 2,
        errorCorrectionLevel: isUrlTooLongForQr ? 'L' : 'M',
      },
      (err) => {
        if (err) {
          console.error('Lỗi tạo mã QR:', err);
          setQrError('Liên kết hiện tại quá dài để tạo mã QR rõ nét. Hãy tắt gắn dữ liệu đề hoặc dùng đề ngắn hơn.');
        }
      }
    );
  }, [quiz, shareUrl, isUrlTooLongForQr]);

  if (!quiz) return null;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert('Không tự động sao chép được, hãy copy thủ công liên kết bên dưới.');
    }
  };

  const handleDownloadQr = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `QR_${(quiz.title || 'BaiKiemTra').replace(/\s+/g, '_')}_PIN_${pinCode}.png`;
    link.click();
  };

  const handleExportPresetFile = () => {
    const allQuizzes = collectAllQuizzesForExport(quiz);
    const fileContent =
      `// Danh sách đề thi được đóng gói sẵn cho link/QR ngắn (?pin=XXXXXX)\n` +
      `export const PRESET_QUIZZES = ${JSON.stringify(allQuizzes, null, 2)};\n`;

    const blob = new Blob([fileContent], { type: 'application/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'presetQuizzes.js';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className={`max-w-md w-full p-6 rounded-2xl ${themeStyles.card} border shadow-2xl space-y-4`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className={`p-2.5 rounded-xl ${accent.bg} text-white`}>
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">Chia sẻ link & Mã QR bài thi</h3>
              <p className={`text-xs ${themeStyles.subText}`}>
                {quiz.title} • Mã PIN: <strong className="text-amber-400 font-mono">{pinCode}</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-500/20 transition"
            title="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className={`p-3 rounded-xl border text-xs space-y-2 ${themeStyles.cardInner}`}>
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-semibold">Đóng gói đề vào dự án (Khuyên dùng cho đề dài / 20 câu)</p>
              <p className="opacity-75">Tải file presetQuizzes.js, đè vào src/data/presetQuizzes.js rồi push lên Vercel</p>
            </div>
            <button
              type="button"
              onClick={handleExportPresetFile}
              className="shrink-0 py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold flex items-center gap-1 transition"
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>Tải presetQuizzes.js</span>
            </button>
          </div>
        </div>

        <label className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs cursor-pointer ${themeStyles.cardInner}`}>
          <div>
            <p className="font-semibold">Gắn trực tiếp dữ liệu đề vào URL (chỉ dùng cho đề ngắn)</p>
            <p className="opacity-75">Mặc định tắt để QR luôn ngắn gọn, không bị cắt khi quét</p>
          </div>
          <input
            type="checkbox"
            checked={embedQuizData}
            onChange={(e) => setEmbedQuizData(e.target.checked)}
            className="w-4 h-4 accent-indigo-500"
          />
        </label>

        {isUrlTooLongForQr && (
          <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Liên kết dài ({shareUrl.length} ký tự) nên dễ bị cắt khi quét QR. Hãy tắt gắn dữ liệu vào URL và dùng <strong>Tải presetQuizzes.js</strong>.
            </span>
          </div>
        )}

        <div className={`p-4 rounded-2xl border ${themeStyles.cardInner} flex flex-col items-center justify-center`}>
          {qrError ? (
            <p className="text-xs text-rose-400 text-center py-6">{qrError}</p>
          ) : (
            <div className="bg-white p-3 rounded-xl shadow">
              <canvas ref={canvasRef} />
            </div>
          )}
          <p className="text-[11px] opacity-75 mt-3 text-center">
            Học sinh quét QR hoặc mở link, hệ thống tự điền mã PIN <strong>{pinCode}</strong> để vào làm bài.
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] opacity-75 px-1">
            <span>Độ dài liên kết: <strong>{shareUrl.length}</strong> ký tự</span>
            <span>Chế độ: {embedQuizData ? 'Nén LZString trên URL' : 'Mã PIN ngắn gọn'}</span>
          </div>

          <input
            type="text"
            readOnly
            value={shareUrl}
            onFocus={(e) => e.target.select()}
            className={`w-full p-2.5 rounded-xl border text-xs font-mono opacity-85 focus:outline-none ${themeStyles.input}`}
          />

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-white ${accent.bg} ${accent.hover} flex items-center justify-center gap-1.5 transition`}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Đã sao chép link' : 'Sao chép link'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadQr}
              disabled={Boolean(qrError)}
              className="py-2.5 px-4 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white flex items-center justify-center gap-1.5 transition"
            >
              <Download className="w-4 h-4" />
              <span>Tải ảnh QR</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}