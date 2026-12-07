"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import QuizEditorTabs from "./QuizEditorTabs";
import {
  quizPoints,
  useQuizzesStore,
  type Quiz,
} from "../../../../../store/quizzesStore";
import * as client from "../../../../client";

const fieldClass =
  "w-full rounded border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500";
const rowLabelClass = "pt-2 text-sm md:text-right";
const checkboxClass = "h-4 w-4 accent-blue-600";

export default function QuizDetailsEditor() {
  const params = useParams();
  const cid = typeof params.cid === "string" ? params.cid : "";
  const qid = typeof params.qid === "string" ? params.qid : "";
  const router = useRouter();
  const updateQuiz = useQuizzesStore((state) => state.updateQuiz);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  useEffect(() => {
    client.findQuizById(qid).then(setQuiz);
  }, [qid]);
  if (!quiz) return null;

  const listUrl = `/courses/${cid}/quizzes`;
  const save = async (publish: boolean) => {
    const updated = { ...quiz, published: publish ? true : quiz.published };
    await client.updateQuiz(updated);
    updateQuiz(updated);
    router.push(publish ? listUrl : `${listUrl}/${qid}`);
  };
  const set = (changes: Partial<Quiz>) => setQuiz({ ...quiz, ...changes });

  return (
    <div id="wd-quiz-details-editor" className="max-w-3xl text-sm">
      <QuizEditorTabs
        cid={cid}
        qid={qid}
        active="details"
        points={quizPoints(quiz)}
        published={quiz.published}
      />
      <input
        id="wd-quiz-title-input"
        value={quiz.title}
        onChange={(e) => set({ title: e.target.value })}
        className={`${fieldClass} mb-4`}
      />
      <label htmlFor="wd-quiz-description" className="mb-1 block">
        Quiz Instructions:
      </label>
      <textarea
        id="wd-quiz-description"
        rows={6}
        value={quiz.description ?? ""}
        onChange={(e) => set({ description: e.target.value })}
        className={`${fieldClass} mb-6`}
      />

      <div className="grid grid-cols-1 gap-x-4 gap-y-5 md:grid-cols-[10rem_1fr]">
        <label htmlFor="wd-quiz-type" className={rowLabelClass}>
          Quiz Type
        </label>
        <select
          id="wd-quiz-type"
          value={quiz.quizType}
          onChange={(e) => set({ quizType: e.target.value })}
          className={fieldClass}
        >
          <option value="GRADED_QUIZ">Graded Quiz</option>
          <option value="PRACTICE_QUIZ">Practice Quiz</option>
          <option value="GRADED_SURVEY">Graded Survey</option>
          <option value="UNGRADED_SURVEY">Ungraded Survey</option>
        </select>

        <span className={rowLabelClass}>Points</span>
        <span className="pt-2">{quizPoints(quiz)}</span>

        <label htmlFor="wd-quiz-group" className={rowLabelClass}>
          Assignment Group
        </label>
        <select
          id="wd-quiz-group"
          value={quiz.assignmentGroup}
          onChange={(e) => set({ assignmentGroup: e.target.value })}
          className={fieldClass}
        >
          <option value="QUIZZES">Quizzes</option>
          <option value="EXAMS">Exams</option>
          <option value="ASSIGNMENTS">Assignments</option>
          <option value="PROJECT">Project</option>
        </select>

        <span className={rowLabelClass}>Options</span>
        <div className="space-y-3">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              id="wd-quiz-shuffle"
              className={checkboxClass}
              checked={quiz.shuffleAnswers}
              onChange={(e) => set({ shuffleAnswers: e.target.checked })}
            />
            Shuffle Answers
          </label>
          <label className="flex items-center gap-2">
            Time Limit
            <input
              type="number"
              id="wd-quiz-time-limit"
              min={1}
              value={quiz.timeLimit}
              onChange={(e) => set({ timeLimit: Number(e.target.value) })}
              className="w-20 rounded border border-neutral-300 px-2 py-1"
            />
            Minutes
          </label>
          <div className="rounded border border-neutral-300 p-3">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                id="wd-quiz-multiple-attempts"
                className={checkboxClass}
                checked={quiz.multipleAttempts}
                onChange={(e) => set({ multipleAttempts: e.target.checked })}
              />
              Allow Multiple Attempts
            </label>
            {quiz.multipleAttempts && (
              <label className="mt-2 flex items-center gap-2">
                How Many Attempts
                <input
                  type="number"
                  id="wd-quiz-how-many-attempts"
                  min={1}
                  value={quiz.howManyAttempts}
                  onChange={(e) => set({ howManyAttempts: Number(e.target.value) })}
                  className="w-20 rounded border border-neutral-300 px-2 py-1"
                />
              </label>
            )}
          </div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              id="wd-quiz-one-at-a-time"
              className={checkboxClass}
              checked={quiz.oneQuestionAtATime}
              onChange={(e) => set({ oneQuestionAtATime: e.target.checked })}
            />
            One Question at a Time
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              id="wd-quiz-webcam"
              className={checkboxClass}
              checked={quiz.webcamRequired}
              onChange={(e) => set({ webcamRequired: e.target.checked })}
            />
            Webcam Required
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              id="wd-quiz-lock-questions"
              className={checkboxClass}
              checked={quiz.lockQuestionsAfterAnswering}
              onChange={(e) => set({ lockQuestionsAfterAnswering: e.target.checked })}
            />
            Lock Questions After Answering
          </label>
        </div>

        <label htmlFor="wd-quiz-show-correct" className={rowLabelClass}>
          Show Correct Answers
        </label>
        <select
          id="wd-quiz-show-correct"
          value={quiz.showCorrectAnswers}
          onChange={(e) => set({ showCorrectAnswers: e.target.value })}
          className={fieldClass}
        >
          <option value="IMMEDIATELY">Immediately</option>
          <option value="AFTER_DUE_DATE">After due date</option>
          <option value="NEVER">Never</option>
        </select>

        <label htmlFor="wd-quiz-access-code" className={rowLabelClass}>
          Access Code
        </label>
        <input
          id="wd-quiz-access-code"
          value={quiz.accessCode}
          onChange={(e) => set({ accessCode: e.target.value })}
          className={fieldClass}
        />

        <span className={rowLabelClass}>Assign</span>
        <div className="space-y-4 rounded border border-neutral-300 p-4">
          <div>
            <label htmlFor="wd-quiz-due-date" className="mb-1 block font-semibold">
              Due
            </label>
            <input
              type="date"
              id="wd-quiz-due-date"
              value={quiz.due?.slice(0, 10) ?? ""}
              onChange={(e) => set({ due: e.target.value })}
              className={fieldClass}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="wd-quiz-available-from" className="mb-1 block font-semibold">
                Available from
              </label>
              <input
                type="date"
                id="wd-quiz-available-from"
                value={quiz.available?.slice(0, 10) ?? ""}
                onChange={(e) => set({ available: e.target.value })}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="wd-quiz-available-until" className="mb-1 block font-semibold">
                Until
              </label>
              <input
                type="date"
                id="wd-quiz-available-until"
                value={quiz.until?.slice(0, 10) ?? ""}
                onChange={(e) => set({ until: e.target.value })}
                className={fieldClass}
              />
            </div>
          </div>
        </div>
      </div>

      <hr className="mb-4 mt-8 border-neutral-300" />
      <div className="flex justify-end gap-2">
        <Link
          href={listUrl}
          id="wd-quiz-cancel"
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-neutral-900 no-underline hover:bg-neutral-200"
        >
          Cancel
        </Link>
        <button
          type="button"
          id="wd-quiz-save-publish"
          onClick={() => save(true)}
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 hover:bg-neutral-200"
        >
          Save and Publish
        </button>
        <button
          type="button"
          id="wd-quiz-save"
          onClick={() => save(false)}
          className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
        >
          Save
        </button>
      </div>
    </div>
  );
}
