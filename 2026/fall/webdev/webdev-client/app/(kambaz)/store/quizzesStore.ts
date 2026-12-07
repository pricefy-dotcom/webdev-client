"use client";
import { create } from "zustand";
export type Question = {
  _id: string;
  type: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";
  title: string;
  points: number;
  question: string;
  choices: string[];
  correctChoice: number;
  trueFalseAnswer: boolean;
  blanks: string[];
  editing?: boolean;
};
export type Quiz = {
  _id: string;
  title: string;
  course: string;
  description: string;
  published: boolean;
  quizType: string;
  assignmentGroup: string;
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: string;
  accessCode: string;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  due?: string;
  available?: string;
  until?: string;
  questions: Question[];
};
export type Attempt = {
  _id: string;
  quiz: string;
  user: string;
  attempt: number;
  score: number;
  answers: { question: string; answer: string; correct: boolean }[];
  submittedAt: string;
};
export const emptyQuestion: Omit<Question, "_id"> = {
  type: "MULTIPLE_CHOICE",
  title: "New Question",
  points: 1,
  question: "",
  choices: ["", ""],
  correctChoice: 0,
  trueFalseAnswer: true,
  blanks: [""],
};
export const quizPoints = (quiz: Quiz) =>
  quiz.questions.reduce((sum, q) => sum + Number(q.points || 0), 0);
export const isCorrect = (q: Question, answer = "") => {
  if (q.type === "TRUE_FALSE") return answer === String(q.trueFalseAnswer);
  if (q.type === "FILL_IN_BLANK") {
    return q.blanks.some(
      (b) => b.trim().toLowerCase() === answer.trim().toLowerCase() && b.trim() !== "",
    );
  }
  return answer === String(q.correctChoice);
};
type QuizzesStore = {
  quizzes: Quiz[];
  setQuizzes: (quizzes: Quiz[]) => void;
  addQuiz: (quiz: Quiz) => void;
  deleteQuiz: (quizId: string) => void;
  updateQuiz: (quiz: Quiz) => void;
};
export const useQuizzesStore = create<QuizzesStore>((set) => ({
  quizzes: [],
  setQuizzes: (quizzes) => set({ quizzes }),
  addQuiz: (quiz) => set((state) => ({ quizzes: [...state.quizzes, quiz] })),
  deleteQuiz: (quizId) =>
    set((state) => ({
      quizzes: state.quizzes.filter((q) => q._id !== quizId),
    })),
  updateQuiz: (quiz) =>
    set((state) => ({
      quizzes: state.quizzes.map((q) => (q._id === quiz._id ? quiz : q)),
    })),
}));
