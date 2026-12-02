import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import ExcelImporter from './ExcelImporter';
import StudentResultModal from './StudentResultModal';
import { useTheme } from '../context/ThemeContext';
import { Plus, FileText, Download, Trash2, Search, Key, Calendar, Eye, RefreshCw, Share2, QrCode, Copy, Check, X, FileCode, ClipboardPaste } from 'lucide-react';
import { clearAllResults, deleteResultItem, getStoredQuizzes } from '../services/storage';
import { PRESET_QUIZZES } from '../data/presetQuizzes';
import { parseResultsFromZaloText } from '../utils/resultTransfer';
import ClassAllocationManager from './ClassAllocationManager';

const normalizePin = (rawPin) => String(rawPin || '').replace(/\D+/g, '').trim();

const collectAllQuizzesForPreset = (currentQuizzes = [], extraQuiz = null) => {
  const byPin = new Map();
  const withoutPin = [];

  const upsert = (item) => {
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

  (PRESET_QUIZZES || []).forEach(upsert);
  (currentQuizzes || []).forEach(upsert);
  (getStoredQuizzes() || []).forEach(upsert);
  if (extraQuiz) upsert(extraQuiz);

  return [...Array.from(byPin.values()), ...withoutPin];
};

export default function TeacherDashboard({
  newTitle,
  setNewTitle,
  importedQuestions,
  setImportedQuestions,
  onCreateQuiz,
  quizzes,
  searchTerm,
  setSearchTerm,
  handleDeleteQuiz,
  results,
  filteredResults,
  selectedQuizFilter,
  setSelectedQuizFilter,
  handleExportFilteredResultsToExcel,
  onLockAgain,
  onRefreshResults,
  onImportResults
}) {
  const { themeStyles, accent, isDarkMode } = useTheme();
  const [selectedResultForDetail, setSelectedResultForDetail] = useState(null);
  const [shareQuizTarget, setShareQuizTarget] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [qrRenderError, setQrRenderError] = useState('');
  const qrCanvasRef = useRef(null);

  // State cho ô dán nhận kết quả gửi từ Zalo của học sinh
  const [zaloPasteText, setZaloPasteText] = useState('');
  const [zaloImportNotice, setZaloImportNotice] = useState('');

  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  const sharePin = normalizePin(shareQuizTarget?.pinCode);

  const shortShareUrl = shareQuizTarget
    ? `${baseUrl}?pin=${encodeURIComponent(sharePin)}`
    : '';

  useEffect(() => {
    if (!shareQuizTarget || !qrCanvasRef.current || !shortShareUrl) return;
    setQrRenderError('');

    QRCode.toCanvas(
      qrCanvasRef.current,
      shortShareUrl,
      {
        width: 220,
        margin: 2,
        errorCorrectionLevel: 'M'
      },
      (err) => {
        if (err) {
          console.error('Lỗi tạo QR code:', err);
          setQrRenderError('Không tạo được mã QR. Vui lòng thử lại.');
        }
      }
    );
  }, [shareQuizTarget, shortShareUrl]);

  const handleOpenShareModal = (quizItem) => {
    setShareQuizTarget(quizItem);
    setCopiedLink(false);
    setQrRenderError('');
  };

  const handleCopyShareLink = async () => {
    if (!shortShareUrl) return;
    try {
      await navigator.clipboard.writeText(shortShareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      alert('Không sao chép tự động được, vui lòng copy thủ công đường link.');
    }
  };

  const handleDownloadQrImage = () => {
    if (!qrCanvasRef.current || !shareQuizTarget) return;
    const url = qrCanvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `QR_${(shareQuizTarget.title || 'BaiThi').replace(/\s+/g, '_')}_${sharePin}.png`;
    a.click();
  };

  const handleExportPresetQuizzesFile = () => {
    const allQuizzes = collectAllQuizzesForPreset(quizzes, shareQuizTarget);
    const content =
      `// Danh sách đề thi được đóng gói sẵn để điện thoại quét QR ngắn (?pin=XXXXXX)\n` +
      `export const PRESET_QUIZZES = ${JSON.stringify(allQuizzes, null, 2)};\n`;

    const blob = new Blob([content], { type: 'application/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'presetQuizzes.js';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportZaloResults = () => {
    const { validResults, errorCount } = parseResultsFromZaloText(zaloPasteText);

    if (validResults.length === 0) {
      setZaloImportNotice(
        errorCount > 0
          ? "Không đọc được mã kết quả. Hãy kiểm tra xem đoạn tin nhắn có bị mất phần [KQ_START]...[KQ_END] không."
          : "Không tìm thấy mã kết quả nào trong nội dung vừa dán."
      );
      return;
    }

    const res = onImportResults ? onImportResults(validResults) : { added: 0, skipped: 0 };
    const msg =
      `Đã thêm ${res.added} bài làm vào bảng điểm` +
      (res.skipped > 0 ? ` (bỏ qua ${res.skipped} bài đã có sẵn)` : '') +
      (errorCount > 0 ? ` — ${errorCount} đoạn bị lỗi.` : '.');

    setZaloImportNotice(msg);
    if (res.added > 0) {
      setZaloPasteText('');
    }
  };

  const handleClearOrphanResults = () => {
    const targetQuizId = selectedQuizFilter === 'all' ? null : selectedQuizFilter;
    const confirmMsg = targetQuizId
      ? "Bạn có chắc chắn muốn xóa toàn bộ kết quả và mở lại lượt làm của bài kiểm tra đang chọn không?"
      : "Bạn có chắc chắn muốn dọn dẹp toàn bộ các kết quả bài test cũ không? Thao tác này sẽ xóa sạch các dữ liệu lịch sử không khớp với đề hiện tại.";

    if (window.confirm(confirmMsg)) {
      if (clearAllResults()) {
        if (onRefreshResults) {
          onRefreshResults({ quizId: targetQuizId });
        }
        alert("Đã làm sạch dữ liệu kết quả cũ thành công!");
      } else {
        alert("Lỗi khi dọn dẹp dữ liệu!");
      }
    }
  };

  const handleDeleteSingleResult = (targetResult, indexInFiltered) => {
    const label = `${targetResult.studentName || 'Học sinh'} - ${targetResult.quizTitle || 'Bài kiểm tra'}`;
    if (!window.confirm(`Xóa kết quả của "${label}" và mở lại lượt làm bài cho học sinh này?`)) {
      return;
    }

    if (deleteResultItem(targetResult)) {
      if (onRefreshResults) {
        onRefreshResults({
          quizId: targetResult.quizId,
          studentEmail: targetResult.studentEmail,
          deletedIndex: indexInFiltered
        });
      }
      alert("Đã xóa kết quả và mở lại lượt làm bài!");
    } else {
      alert("Lỗi khi xóa kết quả!");
    }
  };

  return (
    <div className="space-y-8">
      {/* TẠO BÀI MỚI & QUẢN LÝ ĐỀ THI */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className={`md:col-span-1 p-6 rounded-2xl ${themeStyles.card} border`}>
          <h3 className="text-base font-bold mb-3 flex items-center gap-2">
            <Plus className={`w-4 h-4 ${accent.text}`} /> Tạo bài tập mới
          </h3>
          <form onSubmit={onCreateQuiz} className="space-y-3">
            <input
              type="text"
              placeholder="Tên bài kiểm tra (Duy nhất)"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className={`w-full p-2.5 text-sm rounded-xl border focus:outline-none ${themeStyles.input}`}
            />

            <ExcelImporter onQuestionsLoaded={(qs) => {
              setImportedQuestions(qs);
              alert(`Đã nhận ${qs.length} câu hỏi thành công!`);
            }} />

            {importedQuestions.length > 0 && (
              <p className="text-xs text-emerald-400 font-medium">✓ Đã sẵn sàng {importedQuestions.length} câu hỏi.</p>
            )}

            <button type="submit" className={`w-full py-2.5 text-sm ${accent.bg} ${accent.hover} text-white font-bold rounded-xl transition shadow`}>
              Xuất bản đề thi mới
            </button>
          </form>
        </div>

        {/* BẢNG QUẢN LÝ ĐỀ THI */}
        <div className={`md:col-span-2 p-6 rounded-2xl ${themeStyles.card} border flex flex-col justify-between`}>
          <div>
            <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
              <h3 className="text-base font-bold flex items-center gap-2">
                <FileText className={`w-4 h-4 ${accent.text}`} /> Quản lý danh sách đề thi ({quizzes.length})
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportPresetQuizzesFile}
                  className="py-1.5 px-2.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-[11px] font-semibold inline-flex items-center gap-1 transition"
                  title="Tải file presetQuizzes.js để chép vào src/data/presetQuizzes.js và push lên Vercel"
                >
                  <FileCode className="w-3.5 h-3.5" />
                  <span>Tải presetQuizzes.js</span>
                </button>
                <div className="relative w-44">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Tìm kiếm đề thi..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={`w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border focus:outline-none ${themeStyles.input}`}
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto max-h-[220px] overflow-y-auto pr-1">
              {quizzes.filter(q => q.title.toLowerCase().includes(searchTerm.toLowerCase()) || q.pinCode.includes(searchTerm)).length === 0 ? (
                <p className={`text-xs ${themeStyles.subText} text-center py-6`}>Không tìm thấy bài kiểm tra nào.</p>
              ) : (
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className={`border-b border-slate-700/30 ${isDarkMode ? 'text-slate-400' : 'text-slate-600 font-bold'}`}>
                      <th className="py-2 px-3">Tên Bài Kiểm Tra</th>
                      <th className="py-2 px-3">Mã PIN</th>
                      <th className="py-2 px-3">Số Câu</th>
                      <th className="py-2 px-3">Ngày Tạo</th>
                      <th className="py-2 px-3 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/40 text-slate-200' : 'divide-slate-200 text-slate-800 font-medium'}`}>
                    {quizzes.filter(q => q.title.toLowerCase().includes(searchTerm.toLowerCase()) || q.pinCode.includes(searchTerm)).map((q) => (
                      <tr key={q.id} className="hover:bg-slate-500/10 transition">
                        <td className="py-2.5 px-3 font-bold">{q.title}</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-amber-500"><Key className="w-3 h-3 inline mr-1" />{q.pinCode}</td>
                        <td className="py-2.5 px-3">{q.questions.length} câu</td>
                        <td className="py-2.5 px-3 opacity-80"><Calendar className="w-3 h-3 inline mr-1" />{q.createdAt}</td>
                        <td className="py-2.5 px-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenShareModal(q)}
                              className="p-1.5 bg-sky-500/20 hover:bg-sky-500/40 text-sky-400 rounded-lg transition"
                              title="Lấy link hoặc mã QR bài thi"
                            >
                              <Share2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteQuiz(q.id, q.title)}
                              className="p-1.5 bg-rose-500/20 hover:bg-rose-500/40 text-rose-500 rounded-lg transition"
                              title="Xóa bài kiểm tra này"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* BẢNG BÁO CÁO KẾT QUẢ & NHẬN KẾT QUẢ TỪ ZALO */}
      <div className={`p-6 rounded-2xl ${themeStyles.card} border`}>
        <div className={`mb-5 p-4 rounded-xl border ${themeStyles.cardInner} space-y-2.5`}>
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-bold flex items-center gap-1.5">
              <ClipboardPaste className={`w-4 h-4 ${accent.text}`} />
              <span>Nạp kết quả từ tin nhắn Zalo học sinh gửi (dán 1 hoặc nhiều tin nhắn cùng lúc)</span>
            </h4>
            {zaloPasteText && (
              <button
                type="button"
                onClick={() => {
                  setZaloPasteText('');
                  setZaloImportNotice('');
                }}
                className="text-[11px] opacity-75 hover:opacity-100 underline"
              >
                Xóa ô dán
              </button>
            )}
          </div>

          <textarea
            rows={3}
            value={zaloPasteText}
            onChange={(e) => setZaloPasteText(e.target.value)}
            placeholder="Dán tin nhắn kết quả học sinh/phụ huynh gửi từ Zalo vào đây..."
            className={`w-full p-2.5 rounded-xl border text-xs focus:outline-none ${themeStyles.input}`}
          />

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleImportZaloResults}
              disabled={!zaloPasteText.trim()}
              className={`py-2 px-4 rounded-xl text-xs font-bold text-white ${accent.bg} ${accent.hover} disabled:opacity-50 transition`}
            >
              Nạp vào bảng điểm
            </button>
            {zaloImportNotice && (
              <span className="text-xs font-semibold text-emerald-400">{zaloImportNotice}</span>
            )}
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
          <div className="flex items-center gap-3">
            <h3 className="text-base font-bold flex items-center gap-2">
              <FileText className={`w-4 h-4 ${accent.text}`} /> Báo cáo điểm số chi tiết học sinh
            </h3>
            <button
              type="button"
              onClick={handleClearOrphanResults}
              className="py-1 px-2.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-500 text-[11px] font-semibold rounded-lg flex items-center gap-1 transition"
              title="Xóa sạch toàn bộ kết quả bài test cũ và dọn lượt làm dở"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Dọn dẹp kết quả cũ</span>
            </button>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <select
              value={selectedQuizFilter}
              onChange={(e) => setSelectedQuizFilter(e.target.value)}
              className={`p-2 rounded-xl border text-xs font-semibold focus:outline-none ${themeStyles.input}`}
            >
              <option value="all">📂 Tất cả bài thi ({results.length} bài nộp)</option>
              {quizzes.map(q => (
                <option key={q.id} value={q.id}>📝 {q.title} (PIN: {q.pinCode})</option>
              ))}
            </select>

            {filteredResults.length > 0 && (
              <button
                type="button"
                onClick={handleExportFilteredResultsToExcel}
                className="py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition shadow whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Tải Excel</span>
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto max-h-[300px] overflow-y-auto pr-1">
          {filteredResults.length === 0 ? (
            <p className={`text-xs ${themeStyles.subText} text-center py-8`}>Chưa có học sinh nào nộp bài.</p>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className={`border-b border-slate-700/30 ${isDarkMode ? 'text-slate-400' : 'text-slate-600 font-bold'}`}>
                  <th className="py-2.5 px-3">STT</th>
                  <th className="py-2.5 px-3">Tên Học Sinh</th>
                  <th className="py-2.5 px-3">Email</th>
                  <th className="py-2.5 px-3">Tên Bài Kiểm Tra</th>
                  <th className="py-2.5 px-3">Điểm Số</th>
                  <th className="py-2.5 px-3">Thời Gian Nộp</th>
                  <th className="py-2.5 px-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/40 text-slate-200' : 'divide-slate-200 text-slate-800 font-medium'}`}>
                {filteredResults.map((res, i) => (
                  <tr key={i} className="hover:bg-slate-500/10 transition">
                    <td className="py-3 px-3 opacity-70">{i + 1}</td>
                    <td className="py-3 px-3 font-bold">{res.studentName}</td>
                    <td className="py-3 px-3 opacity-80">{res.studentEmail}</td>
                    <td className="py-3 px-3 font-medium text-amber-500">{res.quizTitle}</td>
                    <td className="py-3 px-3 font-extrabold text-emerald-500 text-sm">{res.score} / {res.maxScore || res.totalQuestions}đ</td>
                    <td className="py-3 px-3 opacity-80">{res.submittedAt}</td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedResultForDetail(res)}
                          className={`py-1.5 px-3 ${accent.bg} hover:opacity-90 text-white font-semibold rounded-lg inline-flex items-center gap-1 transition shadow`}
                          title="Xem lại chi tiết bài làm"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Xem</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSingleResult(res, i)}
                          className="p-1.5 bg-rose-500/20 hover:bg-rose-500/40 text-rose-500 rounded-lg transition"
                          title="Xóa kết quả này & mở lại lượt làm"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-slate-700/30 text-[11px] opacity-70 flex items-center justify-between">
          <span>🔒 Dữ liệu được đồng bộ và làm sạch tự động khi xóa đề thi hoặc kết quả</span>
          <button type="button" onClick={onLockAgain} className="text-rose-500 hover:underline">Khóa lại</button>
        </div>
      </div>

      {/* MODAL CHIA SẺ LINK NGẮN & MÃ QR THEO MÃ PIN */}
      {shareQuizTarget && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`max-w-md w-full p-6 rounded-2xl ${themeStyles.card} border shadow-2xl space-y-4`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold">Chia sẻ bài kiểm tra</h3>
                <p className={`text-xs ${themeStyles.subText}`}>
                  {shareQuizTarget.title} • PIN: <strong className="text-amber-400 font-mono">{sharePin}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShareQuizTarget(null)}
                className="p-1.5 rounded-lg hover:bg-slate-500/20 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 ${themeStyles.cardInner}`}>
              <span>Link ngắn ({shortShareUrl.length} ký tự) — quét QR ổn định cho cả đề dài.</span>
              <button
                type="button"
                onClick={handleExportPresetQuizzesFile}
                className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold inline-flex items-center gap-1 shrink-0"
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>Tải presetQuizzes.js</span>
              </button>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold opacity-80">Link bài kiểm tra:</label>
              <input
                type="text"
                readOnly
                value={shortShareUrl}
                onFocus={(e) => e.target.select()}
                className={`w-full p-2.5 rounded-xl border text-xs font-mono focus:outline-none ${themeStyles.input}`}
              />
              <button
                type="button"
                onClick={handleCopyShareLink}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white ${accent.bg} ${accent.hover} flex items-center justify-center gap-1.5 transition`}
              >
                {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedLink ? 'Đã sao chép link' : 'Sao chép link gửi học sinh'}</span>
              </button>
            </div>

            <div className={`p-4 rounded-2xl border ${themeStyles.cardInner} flex flex-col items-center space-y-2.5`}>
              {qrRenderError ? (
                <p className="text-xs text-rose-400 text-center py-4">{qrRenderError}</p>
              ) : (
                <div className="bg-white p-2.5 rounded-xl shadow">
                  <canvas ref={qrCanvasRef} />
                </div>
              )}
              <p className="text-[11px] opacity-75 text-center flex items-center justify-center gap-1">
                <QrCode className="w-3.5 h-3.5 inline" />
                <span>Quét mã QR để mở trang với mã PIN <strong>{sharePin}</strong>.</span>
              </p>
              {!qrRenderError && (
                <button
                  type="button"
                  onClick={handleDownloadQrImage}
                  className="py-2 px-4 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white inline-flex items-center gap-1.5 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Tải ảnh QR</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <StudentResultModal
        result={selectedResultForDetail}
        onClose={() => setSelectedResultForDetail(null)}
      />
      <ClassAllocationManager />
    </div>
  );
}