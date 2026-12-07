"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import QuestionView from "../QuestionView";
import {
  quizPoints,
  type Attempt,
  type Quiz,
} from "../../../../../store/quizzesStore";
import * as client from "../../../../client";

export default function QuizResults() {
  const params = useParams();
  const cid = typeof params.cid === "string" ? params.cid : "";
  const qid = typeof params.qid === "string" ? params.qid : "";
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  useEffect(() => {
    client.findQuizById(qid).then(setQuiz);
    client.findMyAttemptsForQuiz(qid).then(setAttempts);
  }, [qid]);
  if (!quiz) return null;

  const allowed = quiz.multipleAttempts ? quiz.howManyAttempts : 1;
  const last = attempts[attempts.length - 1];
  if (!last) {
    return <p id="wd-quiz-no-results">You have not taken this quiz yet.</p>;
  }
  const answerFor = (questionId: string) =>
    last.answers.find((a) => a.question === questionId);

  return (
    <div id="wd-quiz-results" className="max-w-3xl text-sm">
      <h2 className="mb-3 text-2xl font-semibold">{quiz.title}</h2>
      <p className="mb-1">
        Attempt {last.attempt} of {allowed} - submitted{" "}
        {new Date(last.submittedAt).toLocaleString()}
      </p>
      <p id="wd-quiz-score" className="mb-4 text-lg">
        Score: <b>{last.score}</b> / {quizPoints(quiz)}
      </p>
      {quiz.questions.map((q, i) => (
        <QuestionView
          key={q._id}
          question={q}
          index={i}
          answer={answerFor(q._id)?.answer ?? ""}
          correct={answerFor(q._id)?.correct ?? false}
          showCorrect={quiz.showCorrectAnswers === "IMMEDIATELY"}
        />
      ))}
      <div className="flex gap-2">
        <Link
          href={`/courses/${cid}/quizzes`}
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-neutral-900 no-underline hover:bg-neutral-200"
        >
          Back to Quizzes
        </Link>
        {attempts.length < allowed && (
          <Link
            id="wd-quiz-retake"
            href={`/courses/${cid}/quizzes/${qid}/take`}
            className="rounded bg-red-600 px-4 py-2 text-white no-underline hover:bg-red-700"
          >
            Take Again
          </Link>
        )}
      </div>
    </div>
  );
}
