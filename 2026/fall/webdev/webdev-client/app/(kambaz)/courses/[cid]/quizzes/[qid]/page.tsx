"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FaPencilAlt } from "react-icons/fa";
import {
  quizPoints,
  type Attempt,
  type Quiz,
} from "../../../../store/quizzesStore";
import { useAccountContext } from "../../../../account/AccountContext";
import * as client from "../../../client";

const LABELS: Record<string, string> = {
  GRADED_QUIZ: "Graded Quiz",
  PRACTICE_QUIZ: "Practice Quiz",
  GRADED_SURVEY: "Graded Survey",
  UNGRADED_SURVEY: "Ungraded Survey",
  QUIZZES: "Quizzes",
  EXAMS: "Exams",
  ASSIGNMENTS: "Assignments",
  PROJECT: "Project",
  IMMEDIATELY: "Immediately",
  AFTER_DUE_DATE: "After due date",
  NEVER: "Never",
};
const yesNo = (value: boolean) => (value ? "Yes" : "No");

export default function QuizDetails() {
  const params = useParams();
  const cid = typeof params.cid === "string" ? params.cid : "";
  const qid = typeof params.qid === "string" ? params.qid : "";
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const { currentUser } = useAccountContext();
  const isFaculty = currentUser?.role === "FACULTY" || currentUser?.role === "ADMIN";
  useEffect(() => {
    client.findQuizById(qid).then(setQuiz);
  }, [qid]);
  useEffect(() => {
    if (currentUser && !isFaculty) {
      client.findMyAttemptsForQuiz(qid).then(setAttempts);
    }
  }, [qid, currentUser, isFaculty]);
  if (!quiz) return null;

  const allowed = quiz.multipleAttempts ? quiz.howManyAttempts : 1;
  const lastAttempt = attempts[attempts.length - 1];
  const rows: [string, string | number][] = [
    ["Quiz Type", LABELS[quiz.quizType]],
    ["Points", quizPoints(quiz)],
    ["Assignment Group", LABELS[quiz.assignmentGroup]],
    ["Shuffle Answers", yesNo(quiz.shuffleAnswers)],
    ["Time Limit", `${quiz.timeLimit} Minutes`],
    ["Multiple Attempts", yesNo(quiz.multipleAttempts)],
    ["How Many Attempts", allowed],
    ["Show Correct Answers", LABELS[quiz.showCorrectAnswers] ?? quiz.showCorrectAnswers],
    ["Access Code", quiz.accessCode || "None"],
    ["One Question at a Time", yesNo(quiz.oneQuestionAtATime)],
    ["Webcam Required", yesNo(quiz.webcamRequired)],
    ["Lock Questions After Answering", yesNo(quiz.lockQuestionsAfterAnswering)],
  ];

  return (
    <div id="wd-quiz-details" className="max-w-3xl text-sm">
      {isFaculty && (
        <div className="mb-4 flex justify-end gap-2">
          <Link
            id="wd-quiz-preview"
            href={`/courses/${cid}/quizzes/${qid}/take`}
            className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-neutral-900 no-underline hover:bg-neutral-200"
          >
            Preview
          </Link>
          <Link
            id="wd-quiz-edit"
            href={`/courses/${cid}/quizzes/${qid}/edit`}
            className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-neutral-900 no-underline hover:bg-neutral-200"
          >
            <FaPencilAlt /> Edit
          </Link>
        </div>
      )}
      <h2 id="wd-quiz-title" className="mb-4 text-2xl font-semibold">
        {quiz.title}
      </h2>
      <hr className="mb-4 border-neutral-300" />

      {isFaculty ? (
        <div className="grid grid-cols-[14rem_1fr] gap-x-4 gap-y-2">
          {rows.map(([label, value]) => (
            <div key={label} className="contents">
              <span className="text-right font-semibold">{label}</span>
              <span>{value}</span>
            </div>
          ))}
        </div>
      ) : (
        <div id="wd-quiz-student-summary" className="space-y-2">
          {quiz.description && <p>{quiz.description}</p>}
          <p>
            <b>Points</b> {quizPoints(quiz)} | <b>Questions</b> {quiz.questions.length} |{" "}
            <b>Time Limit</b> {quiz.timeLimit} Minutes | <b>Attempts</b>{" "}
            {attempts.length} of {allowed} used
          </p>
          {lastAttempt && (
            <p id="wd-quiz-last-score">
              Last attempt: {new Date(lastAttempt.submittedAt).toLocaleString()} -
              Score <b>{lastAttempt.score}</b> / {quizPoints(quiz)}
            </p>
          )}
        </div>
      )}

      <table className="mt-6 w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-neutral-300">
            <th className="py-2">Due</th>
            <th className="py-2">For</th>
            <th className="py-2">Available from</th>
            <th className="py-2">Until</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-neutral-300">
            <td className="py-2">{quiz.due?.slice(0, 10) ?? "-"}</td>
            <td className="py-2">Everyone</td>
            <td className="py-2">{quiz.available?.slice(0, 10) ?? "-"}</td>
            <td className="py-2">{quiz.until?.slice(0, 10) ?? "-"}</td>
          </tr>
        </tbody>
      </table>

      {!isFaculty && (
        <div className="mt-6 flex justify-center gap-2">
          {lastAttempt && (
            <Link
              id="wd-quiz-view-results"
              href={`/courses/${cid}/quizzes/${qid}/results`}
              className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-neutral-900 no-underline hover:bg-neutral-200"
            >
              View Last Attempt
            </Link>
          )}
          {attempts.length < allowed && (
            <Link
              id="wd-quiz-start"
              href={`/courses/${cid}/quizzes/${qid}/take`}
              className="rounded bg-red-600 px-4 py-2 text-white no-underline hover:bg-red-700"
            >
              Start Quiz
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
