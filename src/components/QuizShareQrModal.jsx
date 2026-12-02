import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { X, Copy, Check, Download, QrCode, AlertTriangle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const encodeQuizToHash = (quizObj) => {
  const jsonStr = JSON.stringify(quizObj);
  const bytes = new TextEncoder().encode(jsonStr);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return '#quiz=' + encodeURIComponent(btoa(binary));
};

export default function QuizShareQrModal({ quiz, onClose }) {
  const { themeStyles, accent } = useTheme();
  const canvasRef = useRef(null);

  const [embedQuizData, setEmbedQuizData] = useState(true);
  const [copied, setCopied] = useState(false);
  const [qrError, setQrError] = useState('');

  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  const pinCode = String(quiz?.pinCode || '').trim();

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
        errorCorrectionLevel: isUrlTooLongForQr ? 'L' : 'M'
      },
      (err) => {
        if (err) {
          console.error('Lỗi tạo mã QR:', err);
          setQrError('Liên kết hiện tại quá dài để tạo mã QR rõ nét. Hãy bỏ gắn dữ liệu đề hoặc dùng đề ngắn hơn.');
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

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className={`max-w-md w-full p-6 rounded-2xl ${themeStyles.card} border shadow-2xl space-y-5`}>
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

        {/* Tùy chọn gắn dữ liệu đề vào link */}
        <label className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs cursor-pointer ${themeStyles.cardInner}`}>
          <div>
            <p className="font-semibold">Gắn sẵn dữ liệu đề thi vào link/QR</p>
            <p className="opacity-75">Giúp máy khác tự nhận đề; nên tắt nếu đề có nhiều ảnh/âm thanh</p>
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
              Liên kết dài ({shareUrl.length} ký tự) nên mã QR sẽ dày và khó quét trên điện thoại. Nếu quét chậm, hãy tắt tùy chọn gắn dữ liệu đề hoặc rút gọn đề.
            </span>
          </div>
        )}

        {/* Khu vực hiển thị QR */}
        <div className={`p-4 rounded-2xl border ${themeStyles.cardInner} flex flex-col items-center justify-center`}>
          {qrError ? (
            <p className="text-xs text-rose-400 text-center py-6">{qrError}</p>
          ) : (
            <div className="bg-white p-3 rounded-xl shadow">
              <canvas ref={canvasRef} />
            </div>
          )}
          <p className="text-[11px] opacity-75 mt-3 text-center">
            Học sinh quét QR bằng camera/Zalo (hoặc mở link) và nhập mã PIN <strong>{pinCode}</strong> để vào làm bài.
          </p>
        </div>

        {/* Ô liên kết & nút thao tác */}
        <div className="space-y-2">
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