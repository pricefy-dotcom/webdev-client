"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaPlus, FaSearch } from "react-icons/fa";
import { IoEllipsisVertical } from "react-icons/io5";
import QuizItem from "./QuizItem";
import {
  quizPoints,
  useQuizzesStore,
  type Attempt,
  type Quiz,
} from "../../../store/quizzesStore";
import { useAccountContext } from "../../../account/AccountContext";
import * as client from "../../client";

function availability(q: Quiz) {
  const now = new Date();
  if (q.until && now > new Date(q.until)) return "Closed";
  if (q.available && now < new Date(q.available)) {
    return `Not available until ${q.available.slice(0, 10)}`;
  }
  return "Available";
}

export default function Quizzes() {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const router = useRouter();
  const quizzes = useQuizzesStore((state) => state.quizzes);
  const setQuizzes = useQuizzesStore((state) => state.setQuizzes);
  const addQuiz = useQuizzesStore((state) => state.addQuiz);
  const deleteQuiz = useQuizzesStore((state) => state.deleteQuiz);
  const updateQuiz = useQuizzesStore((state) => state.updateQuiz);
  const { currentUser } = useAccountContext();
  const isFaculty = currentUser?.role === "FACULTY" || currentUser?.role === "ADMIN";
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [showSortMenu, setShowSortMenu] = useState(false);
  useEffect(() => {
    if (courseId) {
      client.findQuizzesForCourse(courseId).then(setQuizzes);
    }
  }, [courseId, setQuizzes]);
  useEffect(() => {
    if (currentUser && !isFaculty) {
      client.findMyAttempts().then(setAttempts);
    }
  }, [currentUser, isFaculty]);

  const lastScore = (quizId: string) => {
    const mine = attempts.filter((a) => a.quiz === quizId);
    return mine.length ? mine[mine.length - 1].score : undefined;
  };
  const quizDetails = (q: Quiz) => {
    const parts = [availability(q)];
    if (q.due) parts.push(`Due ${q.due.slice(0, 10)}`);
    parts.push(`${quizPoints(q)} pts`);
    parts.push(`${q.questions.length} Questions`);
    const score = lastScore(q._id);
    if (!isFaculty && score !== undefined) parts.push(`Score ${score}/${quizPoints(q)}`);
    return parts.join(" | ");
  };
  const onAddQuiz = async () => {
    const newQuiz = await client.createQuizForCourse(courseId, {
      title: "Unnamed Quiz",
      description: "",
    });
    addQuiz(newQuiz);
    router.push(`/courses/${courseId}/quizzes/${newQuiz._id}`);
  };
  const onDeleteQuiz = async (qid: string) => {
    if (window.confirm("Are you sure you want to remove this quiz?")) {
      await client.deleteQuiz(qid);
      deleteQuiz(qid);
    }
  };
  const onTogglePublish = async (quiz: Quiz) => {
    const updated = { ...quiz, published: !quiz.published };
    await client.updateQuiz(updated);
    updateQuiz(updated);
  };
  const visibleQuizzes = quizzes
    .filter((q) => isFaculty || q.published)
    .filter((q) => q.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === "name") return a.title.localeCompare(b.title);
      if (sortBy === "due") return (a.due ?? "").localeCompare(b.due ?? "");
      if (sortBy === "available") {
        return (a.available ?? "").localeCompare(b.available ?? "");
      }
      return 0;
    });

  return (
    <div id="wd-quizzes">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="relative">
          <FaSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />
          <input
            placeholder="Search for Quiz"
            id="wd-search-quiz"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded border py-1.5 pr-3 pl-9 text-sm"
          />
        </div>
        <div className="relative flex gap-2">
          {isFaculty && (
            <button
              id="wd-add-quiz"
              type="button"
              onClick={onAddQuiz}
              className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
            >
              <FaPlus /> Quiz
            </button>
          )}
          <button
            id="wd-quiz-sort-menu"
            type="button"
            onClick={() => setShowSortMenu(!showSortMenu)}
            className="inline-flex items-center rounded border px-2 py-1.5 text-sm"
          >
            <IoEllipsisVertical />
          </button>
          {showSortMenu && (
            <div className="absolute top-9 right-0 z-10 w-44 rounded border border-neutral-300 bg-white text-sm shadow">
              <div className="px-3 py-2 font-semibold">Sort by</div>
              {[
                ["name", "Name"],
                ["due", "Due date"],
                ["available", "Available date"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  id={`wd-sort-${value}`}
                  className={`block w-full px-3 py-2 text-left hover:bg-neutral-100 ${
                    sortBy === value ? "font-semibold text-red-600" : ""
                  }`}
                  onClick={() => {
                    setSortBy(value);
                    setShowSortMenu(false);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <h3
        id="wd-quizzes-title"
        className="mb-3 rounded bg-neutral-200 p-3 text-lg"
      >
        Assignment Quizzes
      </h3>
      {visibleQuizzes.length === 0 && (
        <p id="wd-quizzes-empty" className="text-neutral-600">
          {isFaculty
            ? "No quizzes yet. Click the + Quiz button to add a quiz."
            : "No quizzes are available yet."}
        </p>
      )}
      <ul id="wd-quiz-list" className="m-0 list-none p-0">
        {visibleQuizzes.map((quiz) => (
          <QuizItem
            key={quiz._id}
            cid={courseId}
            quiz={quiz}
            details={quizDetails(quiz)}
            onDelete={isFaculty ? onDeleteQuiz : undefined}
            onTogglePublish={isFaculty ? onTogglePublish : undefined}
          />
        ))}
      </ul>
    </div>
  );
}
