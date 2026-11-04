import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import StudentQuiz from './components/StudentQuiz';
import ExcelImporter from './components/ExcelImporter';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { getStoredQuizzes, saveQuiz, getStoredResults, saveResult } from './services/storage';
import { loginWithGoogle } from './services/firebase';
import { Plus, Play, CheckCircle, FileText, UserCheck } from 'lucide-react';

function MainApp() {
  const { activeTheme, customBgUrl } = useTheme();
  const [user, setUser] = useState(null);
  const [gmailInput, setGmailInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  
  const [quizzes, setQuizzes] = useState([]);
  const [results, setResults] = useState([]);
  const [activeTab, setActiveTab] = useState('student'); // 'student' | 'teacher'
  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [pinCodeInput, setPinCodeInput] = useState('');

  // Form tạo bài tập mới của Giáo viên
  const [newTitle, setNewTitle] = useState('');
  const [importedQuestions, setImportedQuestions] = useState([]);

  useEffect(() => {
    setQuizzes(getStoredQuizzes());
    setResults(getStoredResults());
  }, []);

  // Xử lý Login Gmail (Yêu cầu 3)
  const handleGmailLogin = async () => {
    const res = await loginWithGoogle();
    if (res) {
      setUser(res);
    } else if (gmailInput.endsWith('@gmail.com') && nameInput.trim()) {
      setUser({ name: nameInput, email: gmailInput });
    } else {
      alert("Vui lòng nhập họ tên và Gmail hợp lệ (định dạng @gmail.com)!");
    }
  };

  const handleCreateQuiz = (e) => {
    e.preventDefault();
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
      alert("Mã PIN không tồn tại!");
    }
  };

  return (
    <div className={`min-h-screen ${activeTheme.bg} ${activeTheme.text} transition-colors duration-300`} style={customBgUrl ? { backgroundImage: `url(${customBgUrl})`, backgroundSize: 'cover' } : {}}>
      <Header user={user} onLogout={() => setUser(null)} />

      <main className="max-w-6xl mx-auto p-6">
        {/* Nếu chưa đăng nhập Gmail -> Bắt buộc Đăng nhập */}
        {!user ? (
          <div className={`max-w-md mx-auto p-8 rounded-2xl ${activeTheme.card} border text-center mt-12 shadow-2xl`}>
            <UserCheck className="w-12 h-12 text-indigo-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Đăng Nhập Học Sinh / Giáo Viên</h2>
            <p className="text-xs text-slate-400 mb-6">Yêu cầu đăng nhập Gmail chính chủ để ghi nhận kết quả chống làm hộ.</p>

            <button 
              onClick={handleGmailLogin}
              className="w-full py-3 bg-white text-gray-800 font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-gray-100 mb-4 shadow"
            >
              <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="Google" />
              <span>Đăng nhập với Google Gmail</span>
            </button>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-700"></div></div>
              <div className="relative text-xs uppercase bg-slate-900 px-2 text-slate-500 inline-block">Hoặc Nhập Gmail Thật</div>
            </div>

            <input
              type="text"
              placeholder="Họ và tên của bạn"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 mb-3 focus:outline-none"
            />
            <input
              type="email"
              placeholder="Địa chỉ Gmail (VD: nguyenvana@gmail.com)"
              value={gmailInput}
              onChange={(e) => setGmailInput(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 mb-4 focus:outline-none"
            />
            <button
              onClick={handleGmailLogin}
              className="w-full py-3 bg-indigo-600 font-semibold rounded-xl hover:bg-indigo-500 transition"
            >
              Xác nhận Gmail & Vào App
            </button>
          </div>
        ) : currentQuiz ? (
          /* Đang trong màn hình làm bài tập */
          <StudentQuiz 
            quiz={currentQuiz} 
            user={user} 
            onFinish={(res) => {
              saveResult(res);
              setResults(getStoredResults());
              setCurrentQuiz(null);
              alert(`Bạn đã hoàn thành bài thi! Số điểm: ${res.score}/${res.totalQuestions}`);
            }} 
          />
        ) : (
          /* Màn hình chính điều hướng Giáo viên / Học sinh */
          <div>
            <div className="flex gap-4 mb-8">
              <button
                onClick={() => setActiveTab('student')}
                className={`flex-1 py-3 font-bold rounded-xl border transition ${activeTab === 'student' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-800/40 border-slate-700 text-slate-400'}`}
              >
                Vào Làm Bài Tập (Học Sinh)
              </button>
              <button
                onClick={() => setActiveTab('teacher')}
                className={`flex-1 py-3 font-bold rounded-xl border transition ${activeTab === 'teacher' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-800/40 border-slate-700 text-slate-400'}`}
              >
                Quản Lý & Báo Cáo (Giáo Viên)
              </button>
            </div>

            {activeTab === 'student' ? (
              <div className={`max-w-lg mx-auto p-8 rounded-2xl ${activeTheme.card} border text-center shadow-xl`}>
                <h3 className="text-xl font-bold mb-4">Nhập mã PIN để vào bài thi</h3>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="Ví dụ: 123456"
                  value={pinCodeInput}
                  onChange={(e) => setPinCodeInput(e.target.value)}
                  className="w-full text-center text-2xl font-mono tracking-widest p-4 rounded-xl bg-slate-800 border border-slate-700 mb-4 focus:outline-none focus:border-indigo-500"
                />
                <button
                  onClick={handleStartQuizByPin}
                  className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 font-bold rounded-xl shadow-lg"
                >
                  Bắt đầu làm bài
                </button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-8">
                {/* Form Tạo Bài Mới bằng Excel */}
                <div className={`p-6 rounded-2xl ${activeTheme.card} border`}>
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <Plus className="w-5 h-5 text-indigo-400" /> Tạo bài tập mới
                  </h3>
                  <form onSubmit={handleCreateQuiz} className="space-y-4">
                    <input
                      type="text"
                      placeholder="Tên bài kiểm tra (Ví dụ: Kiểm tra 1 tiết Toán 10)"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 focus:outline-none"
                    />
                    
                    {/* Component Import Excel */}
                    <ExcelImporter onQuestionsLoaded={(qs) => {
                      setImportedQuestions(qs);
                      alert(`Đã nhận ${qs.length} câu hỏi từ file Excel thành công!`);
                    }} />

                    {importedQuestions.length > 0 && (
                      <p className="text-xs text-emerald-400 font-medium">✓ Đã sẵn sàng {importedQuestions.length} câu hỏi để tạo bài.</p>
                    )}

                    <button type="submit" className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 font-bold rounded-xl">
                      Xuất bản bài tập & Lấy mã PIN
                    </button>
                  </form>
                </div>

                {/* Báo cáo Điểm từng học sinh */}
                <div className={`p-6 rounded-2xl ${activeTheme.card} border`}>
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-indigo-400" /> Báo cáo nộp bài của học sinh
                  </h3>
                  <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                    {results.length === 0 ? (
                      <p className="text-sm text-slate-500 text-center py-8">Chưa có học sinh nào nộp bài.</p>
                    ) : (
                      results.map((res, i) => (
                        <div key={i} className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 flex justify-between items-center text-sm">
                          <div>
                            <p className="font-bold text-indigo-300">{res.studentName}</p>
                            <p className="text-xs text-slate-400">{res.studentEmail}</p>
                            <p className="text-[11px] text-slate-500 mt-1">Bài: {res.quizTitle} • {res.submittedAt}</p>
                          </div>
                          <div className="text-right">
                            <span className="font-extrabold text-base text-emerald-400">{res.score} / {res.totalQuestions}</span>
                            <p className="text-[10px] text-slate-400">Điểm số</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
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