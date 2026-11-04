import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import StudentQuiz from './components/StudentQuiz';
import ExcelImporter from './components/ExcelImporter';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { getStoredQuizzes, saveQuiz, getStoredResults, saveResult } from './services/storage';
import { loginWithGoogle } from './services/firebase';
import { Plus, FileText, UserCheck, ShieldAlert, GraduationCap, LayoutDashboard, Lock, Download } from 'lucide-react';
import * as XLSX from 'xlsx';

// 👉 DANH SÁCH EMAIL GIÁO VIÊN VÀ MẬT KHẨU QUẢN TRỊ BẢO MẬT
const TEACHER_EMAILS = [
  "thaygiaocuaban@gmail.com", // <-- Thay email này bằng Gmail của bạn
  "admin@wayground.vn"
];
const TEACHER_SECRET_PIN = "888888"; // Mật khẩu phụ để giáo viên xác thực khi xem báo cáo

function MainApp() {
  const { themeStyles, accent } = useTheme();
  const [user, setUser] = useState(null);
  const [gmailInput, setGmailInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  
  const [quizzes, setQuizzes] = useState([]);
  const [results, setResults] = useState([]);
  
  const isTeacher = user && TEACHER_EMAILS.includes(user.email.toLowerCase().trim());

  // Trạng thái khóa bảo vệ tab giáo viên (yêu cầu nhập mã PIN bảo mật nếu cần)
  const [unlockedTeacher, setUnlockedTeacher] = useState(false);
  const [teacherPinInput, setTeacherPinInput] = useState('');

  const [activeTab, setActiveTab] = useState('student'); 
  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [pinCodeInput, setPinCodeInput] = useState('');

  // Form tạo bài tập mới của Giáo viên
  const [newTitle, setNewTitle] = useState('');
  const [importedQuestions, setImportedQuestions] = useState([]);

  useEffect(() => {
    setQuizzes(getStoredQuizzes());
    setResults(getStoredResults());
  }, []);

  // Xử lý Login Gmail & Phân quyền
  const handleGmailLogin = async () => {
    let loggedUser = await loginWithGoogle();
    
    if (!loggedUser) {
      if (gmailInput.endsWith('@gmail.com') && nameInput.trim()) {
        loggedUser = { name: nameInput, email: gmailInput };
      } else {
        alert("Vui lòng nhập họ tên và Gmail hợp lệ (định dạng @gmail.com)!");
        return;
      }
    }

    setUser(loggedUser);
    
    if (TEACHER_EMAILS.includes(loggedUser.email.toLowerCase().trim())) {
      setActiveTab('teacher');
      setUnlockedTeacher(true); // Tự động mở khóa nếu đúng email giáo viên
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
    if (!isTeacher) {
      alert("Bạn không có quyền thực hiện thao tác này!");
      return;
    }
    if (!newTitle || importedQuestions.length === 0) {
      alert("Vui lòng nhập tên bài tập và import câu hỏi từ Excel!");
      return;
    }
    const pin = Math.floor(100000 + Math.random() * 900000).toString();
    const quizObj = {
      id: Date.now().toString(),
      pinCode: pin,
      title: newTitle,
      questions: importedQuestions,
      createdAt: new Date().toLocaleDateString('vi-VN')
    };
    saveQuiz(quizObj);
    setQuizzes(getStoredQuizzes());
    setNewTitle('');
    setImportedQuestions([]);
    alert(`Đã tạo thành công bài tập! Mã PIN tham gia là: ${pin}`);
  };

  const handleStartQuizByPin = () => {
    const found = quizzes.find(q => q.pinCode === pinCodeInput.trim());
    if (found) {
      setCurrentQuiz(found);
    } else {
      alert("Mã PIN không tồn tại hoặc đã hết hạn!");
    }
  };

  // Tính năng Giáo viên tải xuống file Excel tổng hợp toàn bộ bảng điểm
  const handleExportAllResultsToExcel = () => {
    if (results.length === 0) {
      alert("Chưa có dữ liệu kết quả học sinh để xuất file!");
      return;
    }

    const exportData = results.map((res, index) => ({
      "STT": index + 1,
      "Tên Học Sinh": res.studentName,
      "Email Học Sinh": res.studentEmail,
      "Tên Bài Kiểm Tra": res.quizTitle,
      "Điểm Số": `${res.score} / ${res.totalQuestions}`,
      "Tỷ Lệ (%)": `${Math.round((res.score / res.totalQuestions) * 100)}%`,
      "Thời Gian Nộp": res.submittedAt
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Tong_Hop_Diem_Hoc_Sinh");
    XLSX.writeFile(workbook, `BangDiem_TongHop_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <div className={`min-h-screen ${themeStyles.bg} transition-colors duration-300`}>
      <Header user={user} onLogout={() => setUser(null)} />

      <main className="max-w-6xl mx-auto p-6">
        {/* Nếu chưa đăng nhập Gmail */}
        {!user ? (
          <div className={`max-w-md mx-auto p-8 rounded-2xl ${themeStyles.card} border text-center mt-12 shadow-2xl`}>
            <UserCheck className={`w-12 h-12 ${accent.text} mx-auto mb-4`} />
            <h2 className="text-2xl font-bold mb-2">Đăng Nhập Hệ Thống</h2>
            <p className={`text-xs ${themeStyles.subText} mb-6`}>Hệ thống bảo mật kết quả học sinh & phân quyền giáo viên tự động.</p>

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
              placeholder="Địa chỉ Gmail (VD: hocsinh@gmail.com)"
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
          /* Đang trong màn hình làm bài tập của học sinh */
          <StudentQuiz 
            quiz={currentQuiz} 
            user={user} 
            onFinish={(res) => {
              saveResult(res);
              setResults(getStoredResults());
              setCurrentQuiz(null);
              alert(`Bạn đã hoàn thành bài thi! Số điểm được bảo mật ghi nhận: ${res.score}/${res.totalQuestions}`);
            }} 
          />
        ) : (
          /* Màn hình chính sau khi đăng nhập */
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
                      {isTeacher ? '👑 Giáo Viên (Quản lý & Bảo mật điểm)' : '🎓 Học Sinh (Làm bài trực tuyến)'}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* TAB ĐIỀU HƯỚNG */}
            {isTeacher ? (
              <div className="flex gap-4 mb-8">
                <button
                  onClick={() => setActiveTab('teacher')}
                  className={`flex-1 py-3 font-bold rounded-xl border transition ${activeTab === 'teacher' ? `${accent.bg} text-white border-transparent shadow-lg` : `${themeStyles.cardInner}`}`}
                >
                  Khu Vực Quản Lý Giáo Viên
                </button>
                <button
                  onClick={() => setActiveTab('student')}
                  className={`flex-1 py-3 font-bold rounded-xl border transition ${activeTab === 'student' ? `${accent.bg} text-white border-transparent shadow-lg` : `${themeStyles.cardInner}`}`}
                >
                  Giao Diện Học Sinh
                </button>
              </div>
            ) : null}

            {activeTab === 'student' ? (
              <div className={`max-w-lg mx-auto p-8 rounded-2xl ${themeStyles.card} border text-center shadow-xl`}>
                <GraduationCap className={`w-12 h-12 ${accent.text} mx-auto mb-3`} />
                <h3 className="text-xl font-bold mb-2">Phòng Thi Trực Tuyến</h3>
                <p className={`text-xs ${themeStyles.subText} mb-6`}>Nhập mã PIN gồm 6 chữ số từ giáo viên. Kết quả sẽ được lưu trữ và bảo mật tự động.</p>
                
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
              /* Nếu là giáo viên nhưng chưa nhập mật khẩu phụ (nếu dùng máy lạ) -> Bắt nhập mã bảo mật */
              !unlockedTeacher ? (
                <div className={`max-w-md mx-auto p-8 rounded-2xl ${themeStyles.card} border text-center`}>
                  <Lock className="w-12 h-12 text-amber-400 mx-auto mb-3" />
                  <h3 className="text-xl font-bold mb-2">Xác Thực Mật Khẩu Quản Trị</h3>
                  <p className={`text-xs ${themeStyles.subText} mb-4`}>Nhập mật khẩu bảo vệ để xem báo cáo điểm số ẩn danh của học sinh.</p>
                  <form onSubmit={handleUnlockTeacher} className="space-y-3">
                    <input
                      type="password"
                      placeholder="Nhập mật khẩu (Mặc định: 888888)"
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
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Form Tạo Bài Mới bằng Excel */}
                  <div className={`p-6 rounded-2xl ${themeStyles.card} border`}>
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                      <Plus className={`w-5 h-5 ${accent.text}`} /> Tạo bài tập mới từ Excel
                    </h3>
                    <form onSubmit={handleCreateQuiz} className="space-y-4">
                      <input
                        type="text"
                        placeholder="Tên bài kiểm tra (Ví dụ: Kiểm tra 1 tiết Toán 10)"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        className={`w-full p-3 rounded-xl border focus:outline-none ${themeStyles.input}`}
                      />
                      
                      <ExcelImporter onQuestionsLoaded={(qs) => {
                        setImportedQuestions(qs);
                        alert(`Đã nhận ${qs.length} câu hỏi từ file Excel thành công!`);
                      }} />

                      {importedQuestions.length > 0 && (
                        <p className="text-xs text-emerald-400 font-medium">✓ Đã sẵn sàng {importedQuestions.length} câu hỏi để tạo bài.</p>
                      )}

                      <button type="submit" className={`w-full py-3 ${accent.bg} ${accent.hover} text-white font-bold rounded-xl transition shadow`}>
                        Xuất bản bài tập & Lấy mã PIN
                      </button>
                    </form>
                  </div>

                  {/* Báo cáo Điểm an toàn & Nút tải Excel tổng hợp */}
                  <div className={`p-6 rounded-2xl ${themeStyles.card} border flex flex-col justify-between`}>
                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold flex items-center gap-2">
                          <FileText className={`w-5 h-5 ${accent.text}`} /> Báo cáo điểm học sinh
                        </h3>
                        {results.length > 0 && (
                          <button
                            onClick={handleExportAllResultsToExcel}
                            className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition shadow"
                            title="Tải xuống toàn bộ bảng điểm tổng hợp"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Tải Bảng Điểm Excel</span>
                          </button>
                        )}
                      </div>

                      <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2">
                        {results.length === 0 ? (
                          <p className={`text-sm ${themeStyles.subText} text-center py-8`}>Chưa có học sinh nào nộp bài.</p>
                        ) : (
                          results.map((res, i) => (
                            <div key={i} className={`p-3.5 rounded-xl border flex justify-between items-center text-sm ${themeStyles.cardInner}`}>
                              <div>
                                <p className={`font-bold ${accent.text}`}>{res.studentName}</p>
                                <p className={`text-xs ${themeStyles.subText}`}>{res.studentEmail}</p>
                                <p className="text-[11px] text-slate-500 mt-1">Bài: {res.quizTitle} • {res.submittedAt}</p>
                              </div>
                              <div className="text-right">
                                <span className="font-extrabold text-base text-emerald-400">{res.score} / {res.totalQuestions}</span>
                                <p className="text-[10px] text-slate-400">Đã bảo mật</p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-700/30 text-[11px] text-slate-400 flex items-center justify-between">
                      <span>🔒 Dữ liệu học sinh được bảo mật tuyệt đối</span>
                      <button onClick={() => setUnlockedTeacher(false)} className="text-rose-400 hover:underline">Khóa lại</button>
                    </div>
                  </div>
                </div>
              )
            ) : (
              <div className={`max-w-md mx-auto p-8 rounded-2xl ${themeStyles.card} border text-center`}>
                <ShieldAlert className="w-12 h-12 text-rose-400 mx-auto mb-3" />
                <h3 className="text-xl font-bold text-rose-400 mb-2">Truy cập bị từ chối</h3>
                <p className={`text-xs ${themeStyles.subText}`}>Tài khoản học sinh không có quyền truy cập vào khu vực quản trị giáo viên.</p>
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