"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaPencilAlt } from "react-icons/fa";
import QuestionView from "../QuestionView";
import {
  isCorrect,
  quizPoints,
  type Attempt,
  type Quiz,
} from "../../../../../store/quizzesStore";
import { useAccountContext } from "../../../../../account/AccountContext";
import * as client from "../../../../client";

export default function TakeQuiz() {
  const params = useParams();
  const cid = typeof params.cid === "string" ? params.cid : "";
  const qid = typeof params.qid === "string" ? params.qid : "";
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const isFaculty = currentUser?.role === "FACULTY" || currentUser?.role === "ADMIN";
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [current, setCurrent] = useState(0);
  const [code, setCode] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [preview, setPreview] = useState<Attempt | null>(null);
  const [error, setError] = useState("");
  const [startedAt] = useState(new Date());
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
  const resultsUrl = `/courses/${cid}/quizzes/${qid}/results`;
  if (!isFaculty && !quiz.published) {
    return <p id="wd-quiz-unavailable">This quiz is not available yet.</p>;
  }
  if (!isFaculty && attempts.length >= allowed) {
    return (
      <div id="wd-quiz-no-attempts">
        <p>You have used all {allowed} attempt(s) for this quiz.</p>
        <Link href={resultsUrl} className="text-red-600">
          View your last attempt
        </Link>
      </div>
    );
  }
  if (!isFaculty && quiz.accessCode && !unlocked) {
    return (
      <div id="wd-quiz-access-code-gate" className="max-w-sm text-sm">
        <h2 className="mb-3 text-2xl font-semibold">{quiz.title}</h2>
        <label htmlFor="wd-quiz-access-code-input" className="mb-1 block">
          This quiz requires an access code
        </label>
        <input
          id="wd-quiz-access-code-input"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="mb-2 w-full rounded border border-neutral-300 px-3 py-2"
        />
        {error && <p className="text-red-700">{error}</p>}
        <button
          type="button"
          id="wd-quiz-access-code-submit"
          className="rounded bg-red-600 px-4 py-2 text-white"
          onClick={() =>
            code === quiz.accessCode ? setUnlocked(true) : setError("Incorrect access code")
          }
        >
          Begin
        </button>
      </div>
    );
  }

  const submit = async () => {
    const graded = quiz.questions.map((q) => ({
      question: q._id,
      answer: answers[q._id] ?? "",
      correct: isCorrect(q, answers[q._id]),
    }));
    const score = quiz.questions.reduce(
      (sum, q, i) => sum + (graded[i].correct ? Number(q.points) : 0),
      0,
    );
    if (isFaculty) {
      setPreview({
        _id: "preview",
        quiz: qid,
        user: currentUser?._id ?? "",
        attempt: 1,
        score,
        answers: graded,
        submittedAt: new Date().toISOString(),
      });
      return;
    }
    await client.submitAttempt(qid, { score, answers: graded });
    router.push(resultsUrl);
  };

  const shown = quiz.oneQuestionAtATime
    ? quiz.questions.slice(current, current + 1)
    : quiz.questions;
  const offset = quiz.oneQuestionAtATime ? current : 0;

  return (
    <div id="wd-take-quiz" className="max-w-3xl text-sm">
      <h2 className="mb-3 text-2xl font-semibold">{quiz.title}</h2>
      {isFaculty && (
        <p id="wd-quiz-preview-banner" className="mb-3 rounded bg-red-100 px-3 py-2 text-red-800">
          This is a preview of the published version of the quiz
        </p>
      )}
      <p className="mb-1">Started: {startedAt.toLocaleString()}</p>
      {quiz.description && <p className="mb-3 whitespace-pre-wrap">{quiz.description}</p>}
      <h3 className="mb-3 text-xl font-semibold">Quiz Instructions</h3>

      {preview ? (
        <div id="wd-quiz-preview-results">
          <p className="mb-3 text-lg">
            Score: <b>{preview.score}</b> / {quizPoints(quiz)}
          </p>
          {quiz.questions.map((q, i) => (
            <QuestionView
              key={q._id}
              question={q}
              index={i}
              answer={preview.answers[i].answer}
              correct={preview.answers[i].correct}
              showCorrect
            />
          ))}
          <button
            type="button"
            className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 hover:bg-neutral-200"
            onClick={() => {
              setPreview(null);
              setAnswers({});
              setCurrent(0);
            }}
          >
            Preview Again
          </button>
        </div>
      ) : (
        <>
          {shown.map((q, i) => (
            <QuestionView
              key={q._id}
              question={q}
              index={offset + i}
              answer={answers[q._id] ?? ""}
              onAnswer={(answer) => setAnswers({ ...answers, [q._id]: answer })}
            />
          ))}
          {quiz.questions.length === 0 && <p>This quiz has no questions yet.</p>}
          <div className="flex items-center justify-between gap-2 rounded border border-neutral-300 p-3">
            <div className="flex gap-2">
              {quiz.oneQuestionAtATime && current > 0 && (
                <button
                  type="button"
                  id="wd-quiz-previous"
                  className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5"
                  onClick={() => setCurrent(current - 1)}
                >
                  Previous
                </button>
              )}
              {quiz.oneQuestionAtATime && current < quiz.questions.length - 1 && (
                <button
                  type="button"
                  id="wd-quiz-next"
                  className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5"
                  onClick={() => setCurrent(current + 1)}
                >
                  Next
                </button>
              )}
            </div>
            <button
              type="button"
              id="wd-quiz-submit"
              className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 hover:bg-neutral-200"
              onClick={submit}
            >
              Submit Quiz
            </button>
          </div>
        </>
      )}

      {isFaculty && (
        <Link
          id="wd-quiz-keep-editing"
          href={`/courses/${cid}/quizzes/${qid}/edit/questions`}
          className="mt-4 flex items-center gap-2 rounded border border-neutral-300 bg-neutral-100 px-3 py-2 text-neutral-900 no-underline hover:bg-neutral-200"
        >
          <FaPencilAlt /> Keep Editing This Quiz
        </Link>
      )}
    </div>
  );
}
