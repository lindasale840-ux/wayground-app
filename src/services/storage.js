// Quản lý lưu trữ localStorage an toàn cho Wayground App

const QUIZ_KEY = 'wayground_quizzes_v2';
const RESULT_KEY = 'wayground_results_v2';
const ACTIVE_ATTEMPT_PREFIX = 'wayground_active_attempt_';

// Dọn các key đánh dấu lượt làm dở dang khớp với quizId và/hoặc studentEmail
export const clearActiveAttemptKeys = ({ quizId = null, studentEmail = null } = {}) => {
  try {
    const encodedStudent = studentEmail
      ? encodeURIComponent(studentEmail.toLowerCase().trim())
      : null;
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
    return true;
  } catch (error) {
    console.error("Lỗi khi xóa active attempt keys:", error);
    return false;
  }
};

// 1. Lấy danh sách đề thi
export const getStoredQuizzes = () => {
  try {
    const data = localStorage.getItem(QUIZ_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Lỗi đọc danh sách quiz:", error);
    return [];
  }
};

// 2. Lưu đề thi mới (Có kiểm tra chống trùng tên)
export const saveQuiz = (quizObj) => {
  try {
    const quizzes = getStoredQuizzes();

    const isNameExists = quizzes.some(
      q => q.title.trim().toLowerCase() === quizObj.title.trim().toLowerCase()
    );
    if (isNameExists) {
      return {
        success: false,
        message: "Tên bài kiểm tra đã tồn tại! Vui lòng đặt tên khác để tránh nhầm lẫn."
      };
    }

    quizzes.unshift(quizObj);
    localStorage.setItem(QUIZ_KEY, JSON.stringify(quizzes));
    return { success: true };
  } catch (error) {
    console.error("Lỗi lưu quiz:", error);
    return { success: false, message: "Lỗi hệ thống khi lưu đề thi." };
  }
};

// 3. Xóa đề thi theo ID và tự động dọn dẹp kết quả + lượt làm dở liên quan
export const deleteQuizById = (quizId) => {
  try {
    const quizzes = getStoredQuizzes();
    const filteredQuizzes = quizzes.filter(q => q.id !== quizId);
    localStorage.setItem(QUIZ_KEY, JSON.stringify(filteredQuizzes));

    const results = getStoredResults();
    const filteredResults = results.filter(r => r.quizId !== quizId);
    localStorage.setItem(RESULT_KEY, JSON.stringify(filteredResults));

    clearActiveAttemptKeys({ quizId });
    return true;
  } catch (error) {
    console.error("Lỗi xóa quiz và kết quả:", error);
    return false;
  }
};

// 4. Quản lý kết quả học sinh
export const getStoredResults = () => {
  try {
    const data = localStorage.getItem(RESULT_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Lỗi đọc kết quả:", error);
    return [];
  }
};

export const saveResult = (resultObj) => {
  try {
    const results = getStoredResults();
    results.unshift(resultObj);
    localStorage.setItem(RESULT_KEY, JSON.stringify(results));
    clearActiveAttemptKeys({
      quizId: resultObj.quizId,
      studentEmail: resultObj.studentEmail
    });
  } catch (error) {
    console.error("Lỗi lưu kết quả:", error);
  }
};

// Xóa một kết quả lẻ của học sinh và mở lại lượt làm bài tương ứng
export const deleteResultItem = (targetResult) => {
  try {
    if (!targetResult) return false;
    const results = getStoredResults();
    let removedOne = false;

    const updated = results.filter((item) => {
      if (removedOne) return true;
      const sameStudent =
        String(item.studentEmail || '').toLowerCase().trim() ===
        String(targetResult.studentEmail || '').toLowerCase().trim();
      const sameQuiz = item.quizId === targetResult.quizId;
      const sameTime = item.submittedAt === targetResult.submittedAt;
      const sameScore = Number(item.score) === Number(targetResult.score);

      if (sameStudent && sameQuiz && sameTime && sameScore) {
        removedOne = true;
        return false;
      }
      return true;
    });

    localStorage.setItem(RESULT_KEY, JSON.stringify(updated));
    clearActiveAttemptKeys({
      quizId: targetResult.quizId,
      studentEmail: targetResult.studentEmail
    });
    return true;
  } catch (error) {
    console.error("Lỗi xóa kết quả lẻ:", error);
    return false;
  }
};

// Xóa sạch toàn bộ kết quả thi cũ (dữ liệu mồ côi) và dọn lượt làm dở
export const clearAllResults = () => {
  try {
    localStorage.removeItem(RESULT_KEY);
    clearActiveAttemptKeys();
    return true;
  } catch (error) {
    console.error("Lỗi xóa kết quả:", error);
    return false;
  }
};