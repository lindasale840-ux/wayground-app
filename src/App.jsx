import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import StudentQuiz from './components/StudentQuiz';
import ExcelImporter from './components/ExcelImporter';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { getStoredQuizzes, saveQuiz, deleteQuizById, getStoredResults, saveResult } from './services/storage';
import { loginWithGoogle } from './services/firebase';
import { Plus, FileText, UserCheck, ShieldAlert, GraduationCap, LayoutDashboard, Lock, Download, Trash2, Search, Key, Calendar } from 'lucide-react';
import * as XLSX from 'xlsx';

const TEACHER_EMAILS = [
  "thaygiaocuaban@gmail.com",
  "thaoxinh@gmail.com"
];
const TEACHER_SECRET_PIN = "888888";

function MainApp() {
  const { themeStyles, accent, isDarkMode } = useTheme();
  const [user, setUser] = useState(null);
  const [gmailInput, setGmailInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  
  const [quizzes, setQuizzes] = useState([]);
  const [results, setResults] = useState([]);
  
  const isTeacher = user && TEACHER_EMAILS.includes(user.email.toLowerCase().trim());

  const [unlockedTeacher, setUnlockedTeacher] = useState(false);
  const [teacherPinInput, setTeacherPinInput] = useState('');

  const [activeTab, setActiveTab] = useState('student'); 
  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [pinCodeInput, setPinCodeInput] = useState('');
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedQuizFilter, setSelectedQuizFilter] = useState('all');

  const [newTitle, setNewTitle] = useState('');
  const [importedQuestions, setImportedQuestions] = useState([]);

  useEffect(() => {
    setQuizzes(getStoredQuizzes());
    setResults(getStoredResults());
  }, []);

  const handleGmailLogin = async () => {
    let loggedUser = await loginWithGoogle();
    
    if (!loggedUser) {
      if (gmailInput.endsWith('@gmail.com') && nameInput.trim()) {
        loggedUser = { name: nameInput, email: gmailInput };
      } else {
        alert("Vui lòng nhập họ tên và Gmail hợp lệ!");
        return;
      }
    }

    setUser(loggedUser);
    if (TEACHER_EMAILS.includes(loggedUser.email.toLowerCase().trim())) {
      setActiveTab('teacher');
      setUnlockedTeacher(true);
    } else {
      setActiveTab('student');
    }
  };

  const handleUnlockTeacher = (e) => {
    e.preventDefault();
    if (teacherPinInput === TEACHER_SECRET_PIN) {
      setUnlockedTeacher(true);
    } else {
      alert("Mật khẩu bảo vệ giáo viên không chính xác!");
    }
  };

  const handleCreateQuiz = (e) => {
    e.preventDefault();
    if (!isTeacher) return;
    if (!newTitle.trim() || importedQuestions.length === 0) {
      alert("Vui lòng nhập tên bài tập và import câu hỏi từ Excel!");
      return;
    }

    const pin = Math.floor(100000 + Math.random() * 900000).toString();
    const quizObj = {
      id: Date.now().toString(),
      pinCode: pin,
      title: newTitle.trim(),
      questions: importedQuestions,
      createdAt: new Date().toLocaleDateString('vi-VN')
    };

    const res = saveQuiz(quizObj);
    if (!res.success) {
      alert(res.message);
      return;
    }

    setQuizzes(getStoredQuizzes());
    setResults(getStoredResults()); // Cập nhật lại state
    setNewTitle('');
    setImportedQuestions([]);
    alert(`Đã xuất bản thành công! Mã PIN tham gia: ${pin}`);
  };

  const handleDeleteQuiz = (quizId, quizTitle) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa bài kiểm tra "${quizTitle}" không? (Các kết quả thi của học sinh thuộc bài này cũng sẽ được xóa sạch).`)) {
      if (deleteQuizById(quizId)) {
        setQuizzes(getStoredQuizzes());
        setResults(getStoredResults()); // Đồng bộ lại danh sách kết quả ngay lập tức
        if (selectedQuizFilter === quizId) setSelectedQuizFilter('all');
        alert("Đã xóa bài kiểm tra và làm sạch dữ liệu thành công!");
      } else {
        alert("Lỗi khi xóa bài kiểm tra!");
      }
    }
  };

  const handleStartQuizByPin = () => {
    const found = quizzes.find(q => q.pinCode === pinCodeInput.trim());
    if (found) {
      setCurrentQuiz(found);
    } else {
      alert("Mã PIN không tồn tại hoặc đã hết hạn!");
    }
  };

  const filteredQuizzes = quizzes.filter(q => 
    q.title.toLowerCase().includes(searchTerm.toLowerCase()) || q.pinCode.includes(searchTerm)
  );

  const filteredResults = selectedQuizFilter === 'all' 
    ? results 
    : results.filter(r => r.quizId === selectedQuizFilter);

  const handleExportFilteredResultsToExcel = () => {
    if (filteredResults.length === 0) {
      alert("Không có dữ liệu kết quả nào để xuất file!");
      return;
    }

    const exportData = filteredResults.map((res, index) => ({
      "STT": index + 1,
      "Tên Học Sinh": res.studentName,
      "Email Học Sinh": res.studentEmail,
      "Tên Bài Kiểm Tra": res.quizTitle,
      "Điểm Đạt Được": res.score,
      "Điểm Tối Đa": res.maxScore || res.totalQuestions,
      "Thời Gian Nộp": res.submittedAt
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "BangDiem");
    XLSX.writeFile(workbook, `BangDiem_${selectedQuizFilter === 'all' ? 'TatCa' : selectedQuizFilter}.xlsx`);
  };

  return (
    <div className={`min-h-screen ${themeStyles.bg} transition-colors duration-300`}>
      <Header user={user} onLogout={() => setUser(null)} />

      <main className="max-w-6xl mx-auto p-6">
        {!user ? (
          <div className={`max-w-md mx-auto p-8 rounded-2xl ${themeStyles.card} border text-center mt-12 shadow-2xl`}>
            <UserCheck className={`w-12 h-12 ${accent.text} mx-auto mb-4`} />
            <h2 className="text-2xl font-bold mb-2">Đăng Nhập Hệ Thống</h2>
            <p className={`text-xs ${themeStyles.subText} mb-6`}>Hệ thống bảo mật kết quả học sinh & phân quyền giáo viên.</p>

            <button 
              onClick={handleGmailLogin}
              className="w-full py-3 bg-white text-gray-800 font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-gray-100 mb-4 shadow border border-gray-200"
            >
              <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="Google" />
              <span>Đăng nhập với Google Gmail</span>
            </button>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-700/30"></div></div>
              <div className="relative text-xs uppercase px-2 text-slate-500 inline-block bg-inherit">Hoặc Nhập Nhanh</div>
            </div>

            <input
              type="text"
              placeholder="Họ và tên của bạn"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className={`w-full p-3 rounded-xl border mb-3 focus:outline-none ${themeStyles.input}`}
            />
            <input
              type="email"
              placeholder="Địa chỉ Gmail"
              value={gmailInput}
              onChange={(e) => setGmailInput(e.target.value)}
              className={`w-full p-3 rounded-xl border mb-4 focus:outline-none ${themeStyles.input}`}
            />
            <button
              onClick={handleGmailLogin}
              className={`w-full py-3 ${accent.bg} ${accent.hover} text-white font-semibold rounded-xl transition shadow-lg`}
            >
              Tiếp tục vào ứng dụng
            </button>
          </div>
        ) : currentQuiz ? (
          <StudentQuiz 
            quiz={currentQuiz} 
            user={user} 
            onFinish={(res) => {
              saveResult(res);
              setResults(getStoredResults());
              setCurrentQuiz(null);
              alert(`Hoàn thành bài thi! Điểm của bạn: ${res.score}/${res.maxScore || res.totalQuestions}`);
            }} 
          />
        ) : (
          <div>
            <div className={`p-4 rounded-2xl mb-6 ${themeStyles.card} border flex justify-between items-center`}>
              <div className="flex items-center gap-3">
                {isTeacher ? (
                  <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl">
                    <LayoutDashboard className="w-6 h-6" />
                  </div>
                ) : (
                  <div className="p-2 bg-sky-500/20 text-sky-400 rounded-xl">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                )}
                <div>
                  <h3 className="font-bold text-base">Xin chào, {user.name}</h3>
                  <p className={`text-xs ${themeStyles.subText}`}>
                    Vai trò: <span className={`font-semibold ${isTeacher ? 'text-amber-400' : 'text-sky-400'}`}>
                      {isTeacher ? '👑 Giáo Viên' : '🎓 Học Sinh'}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {isTeacher ? (
              <div className="flex gap-4 mb-8">
                <button
                  onClick={() => setActiveTab('teacher')}
                  className={`flex-1 py-3 font-bold rounded-xl border transition ${activeTab === 'teacher' ? `${accent.bg} text-white border-transparent shadow-lg` : `${themeStyles.cardInner}`}`}
                >
                  Quản Lý Đề Thi & Báo Cáo
                </button>
                <button
                  onClick={() => setActiveTab('student')}
                  className={`flex-1 py-3 font-bold rounded-xl border transition ${activeTab === 'student' ? `${accent.bg} text-white border-transparent shadow-lg` : `${themeStyles.cardInner}`}`}
                >
                  Giao Diện Làm Bài (Học Sinh)
                </button>
              </div>
            ) : null}

            {activeTab === 'student' ? (
              <div className={`max-w-lg mx-auto p-8 rounded-2xl ${themeStyles.card} border text-center shadow-xl`}>
                <GraduationCap className={`w-12 h-12 ${accent.text} mx-auto mb-3`} />
                <h3 className="text-xl font-bold mb-2">Phòng Thi Trực Tuyến</h3>
                <p className={`text-xs ${themeStyles.subText} mb-6`}>Nhập mã PIN gồm 6 chữ số từ giáo viên để bắt đầu.</p>
                
                <input
                  type="text"
                  maxLength={6}
                  placeholder="Ví dụ: 123456"
                  value={pinCodeInput}
                  onChange={(e) => setPinCodeInput(e.target.value)}
                  className={`w-full text-center text-2xl font-mono tracking-widest p-4 rounded-xl border mb-4 focus:outline-none ${themeStyles.input}`}
                />
                <button
                  onClick={handleStartQuizByPin}
                  className={`w-full py-3.5 bg-gradient-to-r ${accent.gradient} text-white font-bold rounded-xl shadow-lg transition transform active:scale-95`}
                >
                  Vào Làm Bài Thi Ngay
                </button>
              </div>
            ) : isTeacher ? (
              !unlockedTeacher ? (
                <div className={`max-w-md mx-auto p-8 rounded-2xl ${themeStyles.card} border text-center`}>
                  <Lock className="w-12 h-12 text-amber-400 mx-auto mb-3" />
                  <h3 className="text-xl font-bold mb-2">Xác Thực Mật Khẩu Quản Trị</h3>
                  <p className={`text-xs ${themeStyles.subText} mb-4`}>Nhập mật khẩu (Mặc định: 888888)</p>
                  <form onSubmit={handleUnlockTeacher} className="space-y-3">
                    <input
                      type="password"
                      placeholder="Mật khẩu bảo vệ"
                      value={teacherPinInput}
                      onChange={(e) => setTeacherPinInput(e.target.value)}
                      className={`w-full p-3 rounded-xl border text-center focus:outline-none ${themeStyles.input}`}
                    />
                    <button type="submit" className={`w-full py-3 ${accent.bg} text-white font-bold rounded-xl shadow`}>
                      Mở Khóa Quản Trị
                    </button>
                  </form>
                </div>
              ) : (
                <div className="space-y-8">
                  <div className="grid md:grid-cols-3 gap-6">
                    <div className={`md:col-span-1 p-6 rounded-2xl ${themeStyles.card} border`}>
                      <h3 className="text-base font-bold mb-3 flex items-center gap-2">
                        <Plus className={`w-4 h-4 ${accent.text}`} /> Tạo bài tập mới
                      </h3>
                      <form onSubmit={handleCreateQuiz} className="space-y-3">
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
                          {filteredQuizzes.length === 0 ? (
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
                                {filteredQuizzes.map((q) => (
                                  <tr key={q.id} className="hover:bg-slate-500/10 transition">
                                    <td className="py-2.5 px-3 font-bold">{q.title}</td>
                                    <td className="py-2.5 px-3 font-mono font-bold text-amber-500"><Key className="w-3 h-3 inline mr-1" />{q.pinCode}</td>
                                    <td className="py-2.5 px-3">{q.questions.length} câu</td>
                                    <td className="py-2.5 px-3 opacity-80"><Calendar className="w-3 h-3 inline mr-1" />{q.createdAt}</td>
                                    <td className="py-2.5 px-3 text-right">
                                      <button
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

                  {/* BẢNG BÁO CÁO KẾT QUẢ */}
                  <div className={`p-6 rounded-2xl ${themeStyles.card} border`}>
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                      <h3 className="text-base font-bold flex items-center gap-2">
                        <FileText className={`w-4 h-4 ${accent.text}`} /> Báo cáo điểm số chi tiết học sinh
                      </h3>
                      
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
                              <th className="py-2.5 px-3 text-right">Thời Gian Nộp</th>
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
                                <td className="py-3 px-3 text-right opacity-80">{res.submittedAt}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-700/30 text-[11px] opacity-70 flex items-center justify-between">
                      <span>🔒 Dữ liệu được đồng bộ và làm sạch tự động khi xóa đề thi</span>
                      <button onClick={() => setUnlockedTeacher(false)} className="text-rose-500 hover:underline">Khóa lại</button>
                    </div>
                  </div>
                </div>
              )
            ) : (
              <div className={`max-w-md mx-auto p-8 rounded-2xl ${themeStyles.card} border text-center`}>
                <ShieldAlert className="w-12 h-12 text-rose-400 mx-auto mb-3" />
                <h3 className="text-xl font-bold text-rose-400 mb-2">Truy cập bị từ chối</h3>
                <p className={`text-xs ${themeStyles.subText}`}>Tài khoản học sinh không có quyền truy cập quản trị.</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <MainApp />
    </ThemeProvider>
  );
}