import Link from "next/link";
import { FaBan, FaCheckCircle } from "react-icons/fa";

export default function QuizEditorTabs({
  cid, qid, active, points, published,
}: {
  cid: string;
  qid: string;
  active: "details" | "questions";
  points: number;
  published: boolean;
}) {
  const base = `/courses/${cid}/quizzes/${qid}/edit`;
  const tabClass = (tab: string) =>
    tab === active
      ? "rounded-t border border-b-0 border-neutral-300 bg-white px-4 py-2 text-neutral-900 no-underline"
      : "px-4 py-2 text-red-600 no-underline";
  return (
    <div className="mb-4">
      <div className="mb-2 flex items-center justify-end gap-4 text-sm">
        <span id="wd-quiz-points">Points {points}</span>
        {published ? (
          <span className="inline-flex items-center gap-1 text-green-600">
            <FaCheckCircle /> Published
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-neutral-500">
            <FaBan /> Not Published
          </span>
        )}
      </div>
      <div className="flex border-b border-neutral-300 text-sm">
        <Link id="wd-quiz-details-tab" href={base} className={tabClass("details")}>
          Details
        </Link>
        <Link
          id="wd-quiz-questions-tab"
          href={`${base}/questions`}
          className={tabClass("questions")}
        >
          Questions
        </Link>
      </div>
    </div>
  );
}
