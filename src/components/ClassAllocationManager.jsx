import React, { useState, useEffect, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { useTheme } from '../context/ThemeContext';
import {
  Users,
  UserPlus,
  FolderPlus,
  Edit3,
  Trash2,
  ArrowRightLeft,
  Copy,
  Check,
  Search,
  FileCode,
  Download
} from 'lucide-react';
import { PRESET_CLASSES, PRESET_STUDENTS } from '../data/presetStudents';

const CLASSES_STORAGE_KEY = 'wayground_classes_v1';
const STUDENTS_STORAGE_KEY = 'wayground_students_v1';

const FALLBACK_CLASSES = [
  { id: 'class_1a', name: 'Lớp 1A' },
  { id: 'class_2a', name: 'Lớp 2A' }
];

// Chuyển họ tên tiếng Việt có dấu -> chữ thường không dấu, chỉ giữ a-z0-9
const toSlugName = (fullName = '') => {
  return String(fullName || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
};

// Tự động tạo email hoten@gmail.com và xử lý trùng tên bằng cách thêm số thứ tự 1, 2, 3...
const generateUniqueAccount = (fullName, existingStudents = [], editingStudentId = null) => {
  const baseSlug = toSlugName(fullName) || 'hocsinh';
  const takenEmails = new Set(
    existingStudents
      .filter((s) => s.id !== editingStudentId)
      .map((s) => String(s.email || '').trim().toLowerCase())
  );

  let candidateEmail = `${baseSlug}@gmail.com`;
  let suffix = 1;

  while (takenEmails.has(candidateEmail)) {
    candidateEmail = `${baseSlug}${suffix}@gmail.com`;
    suffix += 1;
  }

  const password = suffix === 1 ? `${baseSlug}123` : `${baseSlug}${suffix - 1}123`;

  return {
    email: candidateEmail,
    password
  };
};

const mergeClassLists = (presetList = [], localList = []) => {
  const map = new Map();
  const base = Array.isArray(presetList) && presetList.length > 0 ? presetList : FALLBACK_CLASSES;

  base.forEach((c) => {
    if (c && c.id && c.name) {
      map.set(String(c.id), { id: String(c.id), name: String(c.name) });
    }
  });

  (localList || []).forEach((c) => {
    if (c && c.id && c.name) {
      map.set(String(c.id), { id: String(c.id), name: String(c.name) });
    }
  });

  const merged = Array.from(map.values());
  return merged.length > 0 ? merged : FALLBACK_CLASSES;
};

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

const loadInitialClasses = () => {
  try {
    const raw = localStorage.getItem(CLASSES_STORAGE_KEY);
    const localParsed = raw ? JSON.parse(raw) : [];
    return mergeClassLists(PRESET_CLASSES, Array.isArray(localParsed) ? localParsed : []);
  } catch {
    return mergeClassLists(PRESET_CLASSES, []);
  }
};

const loadInitialStudents = () => {
  try {
    const raw = localStorage.getItem(STUDENTS_STORAGE_KEY);
    const localParsed = raw ? JSON.parse(raw) : [];
    return mergeStudentLists(PRESET_STUDENTS, Array.isArray(localParsed) ? localParsed : []);
  } catch {
    return mergeStudentLists(PRESET_STUDENTS, []);
  }
};

export default function ClassAllocationManager({ onAccountsChange }) {
  const { themeStyles, accent, isDarkMode } = useTheme();

  const [classes, setClasses] = useState(() => loadInitialClasses());
  const [students, setStudents] = useState(() => loadInitialStudents());

  const [selectedClassId, setSelectedClassId] = useState(() => {
    const initialClasses = loadInitialClasses();
    return initialClasses[0]?.id || 'all';
  });
  const [newClassName, setNewClassName] = useState('');

  // Form thêm nhanh 1 hoặc nhiều học sinh (mỗi dòng 1 họ tên)
  const [bulkNamesInput, setBulkNamesInput] = useState('');
  const [targetAddClassId, setTargetAddClassId] = useState(() => {
    const initialClasses = loadInitialClasses();
    return initialClasses[0]?.id || 'class_1a';
  });

  // Form sửa học sinh
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editClassId, setEditClassId] = useState('');

  const [searchText, setSearchText] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(CLASSES_STORAGE_KEY, JSON.stringify(classes));
    } catch (err) {
      console.error('Lỗi lưu danh sách lớp:', err);
    }
  }, [classes]);

  useEffect(() => {
    try {
      localStorage.setItem(STUDENTS_STORAGE_KEY, JSON.stringify(students));
    } catch (err) {
      console.error('Lỗi lưu danh sách học sinh:', err);
    }
    if (onAccountsChange) {
      onAccountsChange(students);
    }
  }, [students, onAccountsChange]);

  const classMap = useMemo(() => {
    const map = {};
    classes.forEach((c) => {
      map[c.id] = c.name;
    });
    return map;
  }, [classes]);

  const handleExportPresetStudentsFile = () => {
    const content =
      `export const PRESET_CLASSES = ${JSON.stringify(classes, null, 2)};\n\n` +
      `export const PRESET_STUDENTS = ${JSON.stringify(students, null, 2)};\n`;

    const blob = new Blob([content], { type: 'application/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'presetStudents.js';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateClass = (e) => {
    e.preventDefault();
    const trimmed = newClassName.trim();
    if (!trimmed) {
      alert('Vui lòng nhập tên lớp!');
      return;
    }

    const exists = classes.some((c) => c.name.toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      alert('Tên lớp này đã tồn tại!');
      return;
    }

    const created = {
      id: `class_${Date.now()}`,
      name: trimmed
    };
    setClasses((prev) => [...prev, created]);
    setSelectedClassId(created.id);
    setTargetAddClassId(created.id);
    setNewClassName('');
  };

  const handleDeleteClass = (classId) => {
    if (classes.length <= 1) {
      alert('Cần giữ lại ít nhất 1 lớp học.');
      return;
    }
    const className = classMap[classId] || 'lớp này';
    if (!window.confirm(`Xóa "${className}"? Học sinh trong lớp này sẽ được chuyển sang lớp đầu tiên còn lại.`)) {
      return;
    }

    const remainingClasses = classes.filter((c) => c.id !== classId);
    const fallbackClassId = remainingClasses[0].id;

    setStudents((prev) =>
      prev.map((s) => (s.classId === classId ? { ...s, classId: fallbackClassId } : s))
    );
    setClasses(remainingClasses);

    if (selectedClassId === classId) setSelectedClassId(fallbackClassId);
    if (targetAddClassId === classId) setTargetAddClassId(fallbackClassId);
  };

  const handleAddStudents = (e) => {
    e.preventDefault();
    const lines = bulkNamesInput
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (lines.length === 0) {
      alert('Vui lòng nhập ít nhất 1 họ tên học sinh (mỗi dòng 1 bạn).');
      return;
    }

    const chosenClassId = targetAddClassId || classes[0]?.id || 'class_1a';
    const nextStudents = [...students];

    lines.forEach((fullName, idx) => {
      const { email, password } = generateUniqueAccount(fullName, nextStudents);
      nextStudents.push({
        id: `stu_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
        name: fullName,
        email,
        password,
        classId: chosenClassId,
        createdAt: new Date().toLocaleDateString('vi-VN')
      });
    });

    setStudents(nextStudents);
    setBulkNamesInput('');
    setSelectedClassId(chosenClassId);
    alert(`Đã tạo thành công ${lines.length} tài khoản học sinh!`);
  };

  const startEditingStudent = (stu) => {
    setEditingStudentId(stu.id);
    setEditName(stu.name);
    setEditEmail(stu.email);
    setEditPassword(stu.password);
    setEditClassId(stu.classId);
  };

  const handleSaveEditStudent = (e) => {
    e.preventDefault();
    const trimmedName = editName.trim();
    const trimmedEmail = editEmail.trim().toLowerCase();
    const trimmedPassword = editPassword.trim();

    if (!trimmedName || !trimmedEmail.endsWith('@gmail.com') || !trimmedPassword) {
      alert('Vui lòng nhập đủ Họ tên, Email (@gmail.com) và Mật khẩu.');
      return;
    }

    const isEmailTaken = students.some(
      (s) => s.id !== editingStudentId && String(s.email || '').toLowerCase() === trimmedEmail
    );
    if (isEmailTaken) {
      alert(`Email "${trimmedEmail}" đã bị trùng với học sinh khác!`);
      return;
    }

    setStudents((prev) =>
      prev.map((s) =>
        s.id === editingStudentId
          ? {
              ...s,
              name: trimmedName,
              email: trimmedEmail,
              password: trimmedPassword,
              classId: editClassId || s.classId
            }
          : s
      )
    );

    setEditingStudentId(null);
  };

  const handleTransferClass = (studentId, nextClassId) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, classId: nextClassId } : s))
    );
  };

  const handleDeleteStudent = (studentId, studentName) => {
    if (!window.confirm(`Xóa tài khoản học sinh "${studentName}"?`)) return;
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
    if (editingStudentId === studentId) {
      setEditingStudentId(null);
    }
  };

  const handleCopyAccount = async (stu) => {
    const text = `Họ tên: ${stu.name} | Lớp: ${classMap[stu.classId] || ''} | Email: ${stu.email} | Mật khẩu: ${stu.password}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(stu.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      alert(text);
    }
  };

  const visibleStudents = useMemo(() => {
    return students.filter((s) => {
      const matchClass = selectedClassId === 'all' || s.classId === selectedClassId;
      const q = searchText.trim().toLowerCase();
      const matchSearch =
        !q ||
        String(s.name || '').toLowerCase().includes(q) ||
        String(s.email || '').toLowerCase().includes(q);
      return matchClass && matchSearch;
    });
  }, [students, selectedClassId, searchText]);

  const handleExportAccountsToExcel = () => {
    if (visibleStudents.length === 0) {
      alert('Không có tài khoản học sinh nào để xuất file Excel!');
      return;
    }

    const rows = visibleStudents.map((stu, idx) => ({
      'STT': idx + 1,
      'Họ tên': stu.name,
      'Lớp': classMap[stu.classId] || '',
      'Email': stu.email,
      'Mật khẩu': stu.password
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'TaiKhoanHocSinh');

    const classLabel =
      selectedClassId === 'all'
        ? 'TatCaLop'
        : (classMap[selectedClassId] || 'Lop').replace(/\s+/g, '_');
    XLSX.writeFile(workbook, `TaiKhoan_${classLabel}.xlsx`);
  };

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-3 gap-6">
        {/* CỘT 1: TẠO LỚP & THÊM TÀI KHOẢN TỰ ĐỘNG */}
        <div className={`lg:col-span-1 p-6 rounded-2xl ${themeStyles.card} border space-y-5`}>
          <div>
            <h3 className="text-base font-bold mb-3 flex items-center gap-2">
              <FolderPlus className={`w-4 h-4 ${accent.text}`} /> Tạo lớp học mới
            </h3>
            <form onSubmit={handleCreateClass} className="flex gap-2">
              <input
                type="text"
                placeholder="VD: Lớp 1B, Lớp 2C..."
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                className={`flex-1 p-2.5 text-xs rounded-xl border focus:outline-none ${themeStyles.input}`}
              />
              <button
                type="submit"
                className={`px-3.5 py-2.5 text-xs font-bold text-white rounded-xl ${accent.bg} ${accent.hover} transition`}
              >
                Tạo lớp
              </button>
            </form>
          </div>

          <hr className="border-slate-700/30" />

          <div>
            <h3 className="text-base font-bold mb-2 flex items-center gap-2">
              <UserPlus className={`w-4 h-4 ${accent.text}`} /> Thêm học sinh & Tự sinh tài khoản
            </h3>
            <p className={`text-[11px] ${themeStyles.subText} mb-3`}>
              Mỗi dòng 1 họ tên. Hệ thống tự tạo <strong>hoten@gmail.com</strong> + mật khẩu, tự thêm số 1, 2... nếu trùng tên.
            </p>

            <form onSubmit={handleAddStudents} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1 opacity-80">Phân bổ vào lớp</label>
                <select
                  value={targetAddClassId}
                  onChange={(e) => setTargetAddClassId(e.target.value)}
                  className={`w-full p-2.5 text-xs font-semibold rounded-xl border focus:outline-none ${themeStyles.input}`}
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1 opacity-80">Danh sách họ tên học sinh</label>
                <textarea
                  rows={5}
                  placeholder={"Nguyễn Văn An\nTrần Thị Bình\nNguyễn Văn An"}
                  value={bulkNamesInput}
                  onChange={(e) => setBulkNamesInput(e.target.value)}
                  className={`w-full p-2.5 text-xs rounded-xl border focus:outline-none ${themeStyles.input}`}
                />
              </div>

              <button
                type="submit"
                className={`w-full py-2.5 text-xs font-bold text-white rounded-xl bg-gradient-to-r ${accent.gradient} shadow transition`}
              >
                Tự động sinh tài khoản & phân lớp
              </button>
            </form>
          </div>
        </div>

        {/* CỘT 2 & 3: DANH SÁCH LỚP & BẢNG QUẢN LÝ HỌC SINH */}
        <div className={`lg:col-span-2 p-6 rounded-2xl ${themeStyles.card} border space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-bold flex items-center gap-2">
              <Users className={`w-4 h-4 ${accent.text}`} /> Phân bổ lớp & Tài khoản ({visibleStudents.length} học sinh)
            </h3>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportAccountsToExcel}
                className="py-1.5 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold inline-flex items-center gap-1 transition shadow"
                title="Xuất danh sách tài khoản ra file Excel"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Xuất Excel</span>
              </button>
              <button
                type="button"
                onClick={handleExportPresetStudentsFile}
                className="py-1.5 px-2.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-[11px] font-semibold inline-flex items-center gap-1 transition"
                title="Tải file presetStudents.js để chép vào src/data/presetStudents.js và push lên Vercel"
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>Tải presetStudents.js</span>
              </button>
              <div className="relative w-44">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Tìm tên hoặc email..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  className={`w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border focus:outline-none ${themeStyles.input}`}
                />
              </div>
            </div>
          </div>

          {/* Thanh lọc & quản lý lớp */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedClassId('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                selectedClassId === 'all'
                  ? `${accent.bg} text-white border-transparent`
                  : `${themeStyles.cardInner}`
              }`}
            >
              Tất cả ({students.length})
            </button>

            {classes.map((cls) => {
              const countInClass = students.filter((s) => s.classId === cls.id).length;
              const isSelected = selectedClassId === cls.id;
              return (
                <div
                  key={cls.id}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                    isSelected ? `${accent.bg} text-white border-transparent` : `${themeStyles.cardInner}`
                  }`}
                >
                  <button type="button" onClick={() => setSelectedClassId(cls.id)}>
                    {cls.name} ({countInClass})
                  </button>
                  {classes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteClass(cls.id)}
                      className="opacity-70 hover:opacity-100 ml-0.5"
                      title={`Xóa ${cls.name}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Form sửa tài khoản khi giáo viên bấm Sửa */}
          {editingStudentId && (
            <form
              onSubmit={handleSaveEditStudent}
              className={`p-4 rounded-xl border ${themeStyles.cardInner} grid sm:grid-cols-4 gap-3 items-end`}
            >
              <div>
                <label className="block text-[11px] font-semibold mb-1">Họ tên</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className={`w-full p-2 text-xs rounded-lg border ${themeStyles.input}`}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Email</label>
                <input
                  type="text"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className={`w-full p-2 text-xs rounded-lg border ${themeStyles.input}`}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Mật khẩu</label>
                <input
                  type="text"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  className={`w-full p-2 text-xs rounded-lg border ${themeStyles.input}`}
                />
              </div>
              <div className="flex gap-1.5">
                <button
                  type="submit"
                  className="flex-1 py-2 px-3 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white"
                >
                  Lưu
                </button>
                <button
                  type="button"
                  onClick={() => setEditingStudentId(null)}
                  className="py-2 px-3 rounded-lg text-xs font-semibold bg-slate-700/60 hover:bg-slate-700"
                >
                  Hủy
                </button>
              </div>
            </form>
          )}

          {/* Bảng danh sách học sinh */}
          <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
            {visibleStudents.length === 0 ? (
              <p className={`text-xs ${themeStyles.subText} text-center py-8`}>
                Chưa có học sinh nào trong danh sách lọc.
              </p>
            ) : (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className={`border-b border-slate-700/30 ${isDarkMode ? 'text-slate-400' : 'text-slate-600 font-bold'}`}>
                    <th className="py-2.5 px-3">Họ Tên</th>
                    <th className="py-2.5 px-3">Email Tài Khoản</th>
                    <th className="py-2.5 px-3">Mật Khẩu</th>
                    <th className="py-2.5 px-3">Chuyển Lớp</th>
                    <th className="py-2.5 px-3 text-right">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/40 text-slate-200' : 'divide-slate-200 text-slate-800 font-medium'}`}>
                  {visibleStudents.map((stu) => (
                    <tr key={stu.id} className="hover:bg-slate-500/10 transition">
                      <td className="py-2.5 px-3 font-bold">{stu.name}</td>
                      <td className="py-2.5 px-3 font-mono text-sky-400">{stu.email}</td>
                      <td className="py-2.5 px-3 font-mono text-amber-400">{stu.password}</td>
                      <td className="py-2.5 px-3">
                        <div className="inline-flex items-center gap-1">
                          <ArrowRightLeft className="w-3 h-3 opacity-60" />
                          <select
                            value={stu.classId}
                            onChange={(e) => handleTransferClass(stu.id, e.target.value)}
                            className={`p-1.5 rounded-lg border text-xs font-semibold focus:outline-none ${themeStyles.input}`}
                          >
                            {classes.map((cls) => (
                              <option key={cls.id} value={cls.id}>
                                {cls.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleCopyAccount(stu)}
                            className="p-1.5 rounded-lg bg-slate-700/40 hover:bg-slate-700/70 transition"
                            title="Sao chép thông tin tài khoản"
                          >
                            {copiedId === stu.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => startEditingStudent(stu)}
                            className="p-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/40 text-sky-400 transition"
                            title="Sửa tài khoản"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteStudent(stu.id, stu.name)}
                            className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 text-rose-500 transition"
                            title="Xóa tài khoản"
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
  );
}