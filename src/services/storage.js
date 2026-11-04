// Quản lý lưu trữ localStorage an toàn cho Wayground App

const QUIZ_KEY = 'wayground_quizzes_v2';
const RESULT_KEY = 'wayground_results_v2';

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
    
    // Kiểm tra xem tên bài tập đã tồn tại chưa (không phân biệt hoa thường)
    const isNameExists = quizzes.some(q => q.title.trim().toLowerCase() === quizObj.title.trim().toLowerCase());
    if (isNameExists) {
      return { success: false, message: "Tên bài kiểm tra đã tồn tại! Vui lòng đặt tên khác để tránh nhầm lẫn." };
    }

    quizzes.unshift(quizObj); // Đưa bài mới lên đầu danh sách
    localStorage.setItem(QUIZ_KEY, JSON.stringify(quizzes));
    return { success: true };
  } catch (error) {
    console.error("Lỗi lưu quiz:", error);
    return { success: false, message: "Lỗi hệ thống khi lưu đề thi." };
  }
};

// 3. Xóa đề thi theo ID và tự động dọn dẹp kết quả liên quan
export const deleteQuizById = (quizId) => {
  try {
    const quizzes = getStoredQuizzes();
    const filteredQuizzes = quizzes.filter(q => q.id !== quizId);
    localStorage.setItem(QUIZ_KEY, JSON.stringify(filteredQuizzes));

    // Xóa luôn các kết quả học sinh đã nộp của bài kiểm tra này
    const results = getStoredResults();
    const filteredResults = results.filter(r => r.quizId !== quizId);
    localStorage.setItem(RESULT_KEY, JSON.stringify(filteredResults));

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
  } catch (error) {
    console.error("Lỗi lưu kết quả:", error);
  }
};

// Thêm hàm xóa sạch toàn bộ kết quả thi cũ (dữ liệu mồ côi)
export const clearAllResults = () => {
  try {
    localStorage.removeItem(RESULT_KEY);
    return true;
  } catch (error) {
    console.error("Lỗi xóa kết quả:", error);
    return false;
  }
};