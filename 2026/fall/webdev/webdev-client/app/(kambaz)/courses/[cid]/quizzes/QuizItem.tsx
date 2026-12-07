import { useState } from "react";
import Link from "next/link";
import { FaBan, FaCheckCircle, FaRocket } from "react-icons/fa";
import { IoEllipsisVertical } from "react-icons/io5";
import type { Quiz } from "../../../store/quizzesStore";

export default function QuizItem({
  cid, quiz, details, onDelete, onTogglePublish,
}: {
  cid: string;
  quiz: Quiz;
  details: string;
  onDelete?: (qid: string) => void;
  onTogglePublish?: (quiz: Quiz) => void;
}) {
  const [showMenu, setShowMenu] = useState(false);
  const canEdit = !!onDelete;
  return (
    <li className="wd-quiz-list-item mb-3 flex gap-3 border border-neutral-300 border-l-[3px] border-l-green-600 bg-white p-3">
      <FaRocket className="mt-1 shrink-0 text-xl text-green-700" />
      <div className="min-w-0 flex-1">
        <Link
          href={`/courses/${cid}/quizzes/${quiz._id}`}
          className="wd-quiz-link font-semibold text-neutral-900 no-underline"
        >
          {quiz.title}
        </Link>
        <div className="mt-1 text-sm text-neutral-600">{details}</div>
      </div>
      {canEdit && (
        <div className="relative flex items-start gap-3">
          {quiz.published ? (
            <FaCheckCircle
              className="wd-quiz-published mt-1 cursor-pointer text-green-600"
              title="Published - click to unpublish"
              onClick={() => onTogglePublish?.(quiz)}
            />
          ) : (
            <FaBan
              className="wd-quiz-unpublished mt-1 cursor-pointer text-neutral-500"
              title="Unpublished - click to publish"
              onClick={() => onTogglePublish?.(quiz)}
            />
          )}
          <IoEllipsisVertical
            className="wd-quiz-menu mt-1 cursor-pointer text-xl"
            onClick={() => setShowMenu(!showMenu)}
          />
          {showMenu && (
            <div className="absolute top-7 right-0 z-10 w-36 rounded border border-neutral-300 bg-white text-sm shadow">
              <Link
                href={`/courses/${cid}/quizzes/${quiz._id}`}
                className="wd-quiz-edit block px-3 py-2 text-neutral-900 no-underline hover:bg-neutral-100"
              >
                Edit
              </Link>
              <button
                type="button"
                className="wd-quiz-delete block w-full px-3 py-2 text-left hover:bg-neutral-100"
                onClick={() => {
                  setShowMenu(false);
                  onDelete?.(quiz._id);
                }}
              >
                Delete
              </button>
              <button
                type="button"
                className="wd-quiz-publish block w-full px-3 py-2 text-left hover:bg-neutral-100"
                onClick={() => {
                  setShowMenu(false);
                  onTogglePublish?.(quiz);
                }}
              >
                {quiz.published ? "Unpublish" : "Publish"}
              </button>
            </div>
          )}
        </div>
      )}
    </li>
  );
}
