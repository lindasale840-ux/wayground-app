import React, { useState } from 'react';
import ExcelImporter from './ExcelImporter';
import StudentResultModal from './StudentResultModal';
import { useTheme } from '../context/ThemeContext';
import { Plus, FileText, Download, Trash2, Search, Key, Calendar, Eye, RefreshCw } from 'lucide-react';
import { clearAllResults, deleteResultItem } from '../services/storage';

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
  onRefreshResults
}) {
  const { themeStyles, accent, isDarkMode } = useTheme();
  const [selectedResultForDetail, setSelectedResultForDetail] = useState(null);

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
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold flex items-center gap-2">
                <FileText className={`w-4 h-4 ${accent.text}`} /> Quản lý danh sách đề thi ({quizzes.length})
              </h3>
              <div className="relative w-48">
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
                          <button
                            type="button"
                            onClick={() => handleDeleteQuiz(q.id, q.title)}
                            className="p-1.5 bg-rose-500/20 hover:bg-rose-500/40 text-rose-500 rounded-lg transition"
                            title="Xóa bài kiểm tra này"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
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

      {/* BẢNG BÁO CÁO KẾT QUẢ & NÚT DỌN DẸP */}
      <div className={`p-6 rounded-2xl ${themeStyles.card} border`}>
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

      <StudentResultModal
        result={selectedResultForDetail}
        onClose={() => setSelectedResultForDetail(null)}
      />
    </div>
  );
}