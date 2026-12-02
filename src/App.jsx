import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import StudentQuiz from './components/StudentQuiz';
import AuthCard from './components/AuthCard';
import StudentPortal from './components/StudentPortal';
import TeacherLock from './components/TeacherLock';
import TeacherDashboard from './components/TeacherDashboard';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { getStoredQuizzes, saveQuiz, deleteQuizById, getStoredResults, saveResult } from './services/storage';
import { loginWithGoogle } from './services/firebase';
import { ShieldAlert, GraduationCap, LayoutDashboard } from 'lucide-react';
import * as XLSX from 'xlsx';

const TEACHER_EMAILS = [
  "thaygiaocuaban@gmail.com",
  "thaoxinh@gmail.com"
];
const TEACHER_SECRET_PIN = "888888";
const ACTIVE_ATTEMPT_PREFIX = "wayground_active_attempt_";

// Xóa các key đánh dấu lượt làm dở dang trong localStorage khi xóa đề hoặc xóa kết quả
const clearActiveAttemptKeys = ({ quizId = null, studentEmail = null } = {}) => {
  try {
    const encodedStudent = studentEmail ? encodeURIComponent(studentEmail.toLowerCase().trim()) : null;
    const keysToRemove = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(ACTIVE_ATTEMPT_PREFIX)) continue;

      const matchQuiz = quizId ? key.endsWith(`_${quizId}`) : true;
      const matchStudent = encodedStudent
        ? key.toLowerCase().includes(`_${encodedStudent}_`)
        : true;

      if (matchQuiz && matchStudent) {
        keysToRemove.push(key);
      }
    }

    keysToRemove.forEach((key) => localStorage.removeItem(key));
  } catch (err) {
    console.error("Lỗi khi xóa active attempt keys:", err);
  }
};

function MainApp() {
  const { themeStyles, accent } = useTheme();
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
      maxAttempts: 1,
      shuffleQuestions: true,
      createdAt: new Date().toLocaleDateString('vi-VN')
    };

    const res = saveQuiz(quizObj);
    if (!res.success) {
      alert(res.message);
      return;
    }

    setQuizzes(getStoredQuizzes());
    setResults(getStoredResults());
    setNewTitle('');
    setImportedQuestions([]);
    alert(`Đã xuất bản thành công! Mã PIN tham gia: ${pin}`);
  };

  const handleDeleteQuiz = (quizId, quizTitle) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa bài kiểm tra "${quizTitle}" không? (Các kết quả thi liên quan cũng sẽ được xóa sạch).`)) {
      if (deleteQuizById(quizId)) {
        clearActiveAttemptKeys({ quizId });
        setQuizzes(getStoredQuizzes());
        setResults(getStoredResults());
        if (selectedQuizFilter === quizId) setSelectedQuizFilter('all');
        if (currentQuiz?.id === quizId) setCurrentQuiz(null);
        alert("Đã xóa bài kiểm tra thành công!");
      } else {
        alert("Lỗi khi xóa bài kiểm tra!");
      }
    }
  };

  const handleRefreshResults = ({ quizId = null, studentEmail = null } = {}) => {
    clearActiveAttemptKeys({ quizId, studentEmail });
    setResults(getStoredResults());
  };

  const handleStartQuizByPin = () => {
    const found = quizzes.find(q => q.pinCode === pinCodeInput.trim());
    if (found) {
      setCurrentQuiz(found);
    } else {
      alert("Mã PIN không tồn tại hoặc đã hết hạn!");
    }
  };

  const previousAttemptsCount = currentQuiz && user
    ? results.filter(
        r =>
          r.quizId === currentQuiz.id &&
          String(r.studentEmail || '').toLowerCase().trim() === String(user.email || '').toLowerCase().trim()
      ).length
    : 0;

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
      <Header user={user} onLogout={() => {
        setCurrentQuiz(null);
        setUser(null);
      }} />

      <main className="max-w-6xl mx-auto p-6">
        {!user ? (
          <AuthCard
            nameInput={nameInput}
            setNameInput={setNameInput}
            gmailInput={gmailInput}
            setGmailInput={setGmailInput}
            onLogin={handleGmailLogin}
          />
        ) : currentQuiz ? (
          <StudentQuiz
            quiz={currentQuiz}
            user={user}
            previousAttemptsCount={previousAttemptsCount}
            maxAttempts={currentQuiz.maxAttempts ?? 1}
            shuffleQuestions={currentQuiz.shuffleQuestions ?? true}
            onExit={() => setCurrentQuiz(null)}
            onFinish={(res) => {
              saveResult(res);
              setResults(getStoredResults());
              setCurrentQuiz(null);
              const note = res.autoSubmittedByReload
                ? " (Hệ thống tự động nộp bài do trang được tải lại)"
                : "";
              alert(`Hoàn thành bài thi${note}! Điểm của bạn: ${res.score}/${res.maxScore || res.totalQuestions}`);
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
              <StudentPortal
                pinCodeInput={pinCodeInput}
                setPinCodeInput={setPinCodeInput}
                onStartQuiz={handleStartQuizByPin}
              />
            ) : isTeacher ? (
              !unlockedTeacher ? (
                <TeacherLock
                  teacherPinInput={teacherPinInput}
                  setTeacherPinInput={setTeacherPinInput}
                  onUnlock={handleUnlockTeacher}
                />
              ) : (
                <TeacherDashboard
                  newTitle={newTitle}
                  setNewTitle={setNewTitle}
                  importedQuestions={importedQuestions}
                  setImportedQuestions={setImportedQuestions}
                  onCreateQuiz={handleCreateQuiz}
                  quizzes={quizzes}
                  searchTerm={searchTerm}
                  setSearchTerm={setSearchTerm}
                  handleDeleteQuiz={handleDeleteQuiz}
                  results={results}
                  filteredResults={filteredResults}
                  selectedQuizFilter={selectedQuizFilter}
                  setSelectedQuizFilter={setSelectedQuizFilter}
                  handleExportFilteredResultsToExcel={handleExportFilteredResultsToExcel}
                  onLockAgain={() => setUnlockedTeacher(false)}
                  onRefreshResults={handleRefreshResults}
                />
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