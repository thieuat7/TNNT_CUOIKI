export const useExamFormData = () => {
  return {
    subjects: [],
    chapters: [],
    lessons: [],
    loadingSubjects: false,
    loadingChapters: false,
    loadingLessons: false,
    loadChaptersBySubject: () => {},
    loadLessonsByChapters: () => {},
    resetChapters: () => {},
    resetLessons: () => {},
  };
};