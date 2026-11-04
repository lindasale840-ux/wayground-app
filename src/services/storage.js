const QUIZ_STORAGE_KEY = 'wayground_quizzes_v2';
const RESULT_STORAGE_KEY = 'wayground_results_v2';

export const getStoredQuizzes = () => {
  const data = localStorage.getItem(QUIZ_STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveQuiz = (quiz) => {
  const quizzes = getStoredQuizzes();
  quizzes.push(quiz);
  localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(quizzes));
};

export const getStoredResults = () => {
  const data = localStorage.getItem(RESULT_STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveResult = (result) => {
  const results = getStoredResults();
  results.push(result);
  localStorage.setItem(RESULT_STORAGE_KEY, JSON.stringify(results));
};