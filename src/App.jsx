import React, { useState, useEffect } from 'react';
import LZString from 'lz-string';
import Header from './components/Header';
import StudentQuiz from './components/StudentQuiz';
import AuthCard from './components/AuthCard';
import StudentPortal from './components/StudentPortal';
import TeacherLock from './components/TeacherLock';
import TeacherDashboard from './components/TeacherDashboard';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { getStoredQuizzes, saveQuiz, deleteQuizById, getStoredResults, saveResult } from './services/storage';
import { PRESET_QUIZZES } from './data/presetQuizzes';
import { PRESET_STUDENTS } from './data/presetStudents';
import { ShieldAlert, GraduationCap, LayoutDashboard, AlertTriangle } from 'lucide-react';
import * as XLSX from 'xlsx';

const TEACHER_EMAILS = [
  "thinhgia@gmail.com",
  "thaoxinh@gmail.com"
];
const TEACHER_SECRET_PIN = "888888";
const ACTIVE_ATTEMPT_PREFIX = "wayground_active_attempt_";
const QUIZ_STORAGE_KEY = "wayground_quizzes_v2";
const RESULTS_STORAGE_KEY = "wayground_results_v2";
const STUDENTS_STORAGE_KEY = "wayground_students_v1";

const normalizePin = (rawPin) => String(rawPin || '').replace(/\D+/g, '').trim();

const mergeStudentLists = (presetList = [], localList = []) => {
  const byEmail = new Map();

  const upsert = (s) => {
    if (!s || !s.email) return;
    const cleanEmail = String(s.email).trim().toLowerCase();
    byEmail.set(cleanEmail, {
      id: s.id || `stu_${cleanEmail}`,
      name: String(s.name || '').trim(),
      email: cleanEmail,
      password: String(s.password || '').trim(),
      classId: s.classId || 'class_1a',
      createdAt: s.createdAt || new Date().toLocaleDateString('vi-VN')
    });
  };

  (presetList || []).forEach(upsert);
  (localList || []).forEach(upsert);

  return Array.from(byEmail.values());
};

const loadMergedStudents = () => {
  try {
    const raw = localStorage.getItem(STUDENTS_STORAGE_KEY);
    const localParsed = raw ? JSON.parse(raw) : [];
    return mergeStudentLists(PRESET_STUDENTS, Array.isArray(localParsed) ? localParsed : []);
  } catch {
    return mergeStudentLists(PRESET_STUDENTS, []);
  }
};

const normalizeQuizItem = (quiz) => {
  if (!quiz || !quiz.id) return null;
  return {
    ...quiz,
    id: String(quiz.id),
    pinCode: normalizePin(quiz.pinCode),
    questions: Array.isArray(quiz.questions) ? quiz.questions : [],
  };
};

const mergeQuizzes = (localQuizzes, presetQuizzes, sharedQuiz = null) => {
  const byPin = new Map();
  const withoutPin = [];

  const upsertQuiz = (rawQuiz) => {
    const item = normalizeQuizItem(rawQuiz);
    if (!item) return;

    if (item.pinCode) {
      byPin.set(item.pinCode, item);
    } else {
      const idx = withoutPin.findIndex((q) => String(q.id) === item.id);
      if (idx >= 0) {
        withoutPin[idx] = item;
      } else {
        withoutPin.unshift(item);
      }
    }
  };

  (presetQuizzes || []).forEach(upsertQuiz);
  (localQuizzes || []).forEach(upsertQuiz);
  if (sharedQuiz) {
    upsertQuiz(sharedQuiz);
  }

  return [...Array.from(byPin.values()), ...withoutPin];
};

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

const decodeQuizFromHash = () => {
  try {
    const hash = window.location.hash || '';
    if (!hash.startsWith('#quiz=')) {
      return { quiz: null, hasHash: false, truncatedOrCorrupt: false };
    }

    const encoded = hash.slice('#quiz='.length);
    if (!encoded) {
      return { quiz: null, hasHash: true, truncatedOrCorrupt: true };
    }

    let jsonStr = LZString.decompressFromEncodedURIComponent(encoded);

    if (!jsonStr) {
      const binary = atob(decodeURIComponent(encoded));
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      jsonStr = new TextDecoder().decode(bytes);
    }

    if (!jsonStr) {
      return { quiz: null, hasHash: true, truncatedOrCorrupt: true };
    }

    const parsed = JSON.parse(jsonStr);
    if (!parsed || !parsed.id || !Array.isArray(parsed.questions)) {
      return { quiz: null, hasHash: true, truncatedOrCorrupt: true };
    }

    return {
      quiz: normalizeQuizItem(parsed),
      hasHash: true,
      truncatedOrCorrupt: false,
    };
  } catch (err) {
    console.error("Lỗi đọc dữ liệu đề từ link:", err);
    return { quiz: null, hasHash: true, truncatedOrCorrupt: true };
  }
};

function MainApp() {
  const { themeStyles, accent } = useTheme();
  const [user, setUser] = useState(null);
  const [gmailInput, setGmailInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');

  const [quizzes, setQuizzes] = useState([]);
  const [results, setResults] = useState([]);
  const [studentAccounts, setStudentAccounts] = useState(() => loadMergedStudents());
  const [linkImportNotice, setLinkImportNotice] = useState('');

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
    const loadedQuizzes = getStoredQuizzes();
    const { quiz: sharedQuiz, truncatedOrCorrupt } = decodeQuizFromHash();
    const queryPin = normalizePin(new URLSearchParams(window.location.search).get('pin')).slice(0, 6);

    if (queryPin) {
      setPinCodeInput(queryPin);
    }

    const mergedQuizzes = mergeQuizzes(loadedQuizzes, PRESET_QUIZZES, sharedQuiz);
    setQuizzes(mergedQuizzes);

    if (sharedQuiz) {
      try {
        const nextLocal = mergeQuizzes(loadedQuizzes, [], sharedQuiz);
        localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(nextLocal));
        setLinkImportNotice('');
      } catch (err) {
        console.error("Lỗi lưu đề thi từ link:", err);
      }

      const prefPin = queryPin || normalizePin(sharedQuiz.pinCode);
      if (prefPin) {
        setPinCodeInput(prefPin);
      }

      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    } else if (truncatedOrCorrupt) {
      const hasPinInMerged = queryPin && mergedQuizzes.some((q) => normalizePin(q.pinCode) === queryPin);
      if (!hasPinInMerged) {
        setLinkImportNotice(
          "Dữ liệu đính kèm trên link/QR bị cắt bớt hoặc lỗi khi mở. Nếu đề đã nằm trong danh sách có sẵn theo mã PIN thì vẫn mở được; nếu chưa có, hãy dùng mã PIN của đề đã xuất bản."
        );
      }
    } else if (queryPin) {
      const hasPinInMerged = mergedQuizzes.some((q) => normalizePin(q.pinCode) === queryPin);
      if (!hasPinInMerged) {
        setLinkImportNotice(
          `Không tìm thấy đề thi ứng với mã PIN ${queryPin} trong danh sách hiện có trên thiết bị này.`
        );
      }
    }

    setResults(getStoredResults());
    setStudentAccounts(loadMergedStudents());
  }, []);

  // Gộp các kết quả học sinh gửi từ Zalo vào danh sách điểm hiện tại, tự bỏ qua bản trùng
  const handleImportResults = (importedList) => {
    if (!Array.isArray(importedList) || importedList.length === 0) {
      return { added: 0, skipped: 0 };
    }

    const currentStored = getStoredResults();
    const existingIds = new Set(currentStored.map((r) => String(r.id || '')));
    const existingKeys = new Set(
      currentStored.map(
        (r) => `${String(r.studentEmail || r.studentName || '').toLowerCase()}_${String(r.quizId || '')}_${String(r.submittedAt || '')}`
      )
    );

    let added = 0;
    let skipped = 0;
    const newItems = [];

    for (const item of importedList) {
      const cleanId = String(item.id || `res_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
      const uniqueKey = `${String(item.studentEmail || item.studentName || '').toLowerCase()}_${String(item.quizId || '')}_${String(item.submittedAt || '')}`;

      if ((cleanId && existingIds.has(cleanId)) || existingKeys.has(uniqueKey)) {
        skipped += 1;
        continue;
      }

      existingIds.add(cleanId);
      existingKeys.add(uniqueKey);
      newItems.push({ ...item, id: cleanId });
      added += 1;
    }

    if (newItems.length > 0) {
      const merged = [...newItems, ...currentStored];
      try {
        localStorage.setItem(RESULTS_STORAGE_KEY, JSON.stringify(merged));
      } catch (err) {
        console.error("Lỗi lưu kết quả nhập từ Zalo:", err);
      }
      setResults(getStoredResults());
    }

    return { added, skipped };
  };

  const handleGmailLogin = () => {
    const cleanEmail = gmailInput.trim().toLowerCase();
    const cleanName = nameInput.trim();
    const cleanPassword = passwordInput.trim();

    if (!cleanEmail.endsWith('@gmail.com')) {
      alert("Vui lòng nhập địa chỉ Gmail hợp lệ!");
      return;
    }

    // Nếu là giáo viên -> đăng nhập thẳng vào trang quản trị
    if (TEACHER_EMAILS.includes(cleanEmail)) {
      if (!cleanName) {
        alert("Vui lòng nhập họ tên giáo viên!");
        return;
      }
      setUser({ name: cleanName, email: cleanEmail });
      setActiveTab('teacher');
      setUnlockedTeacher(true);
      setPasswordInput('');
      return;
    }

    // Nếu là học sinh -> bắt buộc khớp đúng tài khoản và mật khẩu đã được giáo viên tạo
    const latestStudents = loadMergedStudents();
    setStudentAccounts(latestStudents);

    const matchedStudent = latestStudents.find(
      (s) => String(s.email || '').trim().toLowerCase() === cleanEmail
    );

    if (!matchedStudent) {
      alert("Tài khoản Gmail này chưa được giáo viên tạo trong danh sách lớp. Vui lòng kiểm tra lại đúng Gmail được cấp!");
      return;
    }

    if (!cleanPassword || String(matchedStudent.password || '').trim() !== cleanPassword) {
      alert("Mật khẩu không chính xác! Vui lòng nhập đúng mật khẩu được giáo viên cấp.");
      return;
    }

    setUser({
      name: matchedStudent.name || cleanName,
      email: matchedStudent.email,
      classId: matchedStudent.classId
    });
    setActiveTab('student');
    setPasswordInput('');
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

    setQuizzes(mergeQuizzes(getStoredQuizzes(), PRESET_QUIZZES));
    setResults(getStoredResults());
    setNewTitle('');
    setImportedQuestions([]);
    alert(`Đã xuất bản thành công! Mã PIN tham gia: ${pin}`);
  };

  const handleDeleteQuiz = (quizId, quizTitle) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa bài kiểm tra "${quizTitle}" không? (Các kết quả thi liên quan cũng sẽ được xóa sạch).`)) {
      if (deleteQuizById(quizId)) {
        clearActiveAttemptKeys({ quizId });
        setQuizzes(mergeQuizzes(getStoredQuizzes(), PRESET_QUIZZES));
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

  const handleStartQuizByPin = (rawPinFromChild) => {
    const sourcePin = typeof rawPinFromChild === 'string' ? rawPinFromChild : pinCodeInput;
    const cleanPin = normalizePin(sourcePin);

    if (!cleanPin) {
      alert("Vui lòng nhập mã PIN gồm 6 chữ số để vào bài kiểm tra!");
      return;
    }

    const found = quizzes.find(
      (q) => normalizePin(q.pinCode) === cleanPin
    );

    if (found) {
      setPinCodeInput(cleanPin);
      setCurrentQuiz(found);
    } else {
      alert("Mã PIN không tồn tại hoặc chưa có đề trên thiết bị này!");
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
        {linkImportNotice && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-amber-300">Lưu ý về liên kết / mã PIN</p>
              <p>{linkImportNotice}</p>
            </div>
          </div>
        )}

        {!user ? (
          <AuthCard
            nameInput={nameInput}
            setNameInput={setNameInput}
            gmailInput={gmailInput}
            setGmailInput={setGmailInput}
            passwordInput={passwordInput}
            setPasswordInput={setPasswordInput}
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
                  type="button"
                  onClick={() => setActiveTab('teacher')}
                  className={`flex-1 py-3 font-bold rounded-xl border transition ${activeTab === 'teacher' ? `${accent.bg} text-white border-transparent shadow-lg` : `${themeStyles.cardInner}`}`}
                >
                  Quản Lý Đề Thi & Báo Cáo
                </button>
                <button
                  type="button"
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
                  onImportResults={handleImportResults}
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