"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaPencilAlt, FaPlus, FaTrash } from "react-icons/fa";
import QuizEditorTabs from "../QuizEditorTabs";
import QuestionEditor from "./QuestionEditor";
import {
  emptyQuestion,
  quizPoints,
  useQuizzesStore,
  type Question,
  type Quiz,
} from "../../../../../../store/quizzesStore";
import * as client from "../../../../../client";

export default function QuizQuestionsEditor() {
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

  const setQuestions = (questions: Question[]) => setQuiz({ ...quiz, questions });
  const addQuestion = () =>
    setQuestions([
      ...quiz.questions,
      { ...emptyQuestion, _id: new Date().getTime().toString(), editing: true },
    ]);
  const editQuestion = (questionId: string, editing: boolean) =>
    setQuestions(
      quiz.questions.map((q) => (q._id === questionId ? { ...q, editing } : q)),
    );
  const updateQuestion = (question: Question) =>
    setQuestions(quiz.questions.map((q) => (q._id === question._id ? question : q)));
  const deleteQuestion = (questionId: string) =>
    setQuestions(quiz.questions.filter((q) => q._id !== questionId));
  const save = async () => {
    const updated = {
      ...quiz,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      questions: quiz.questions.map(({ editing, ...q }) => q),
    };
    await client.updateQuiz(updated);
    updateQuiz(updated);
    router.push(`/courses/${cid}/quizzes/${qid}`);
  };

  return (
    <div id="wd-quiz-questions-editor" className="max-w-3xl text-sm">
      <QuizEditorTabs
        cid={cid}
        qid={qid}
        active="questions"
        points={quizPoints(quiz)}
        published={quiz.published}
      />
      <ul id="wd-quiz-questions" className="m-0 mb-4 list-none space-y-4 p-0">
        {quiz.questions.map((question, index) => (
          <li key={question._id}>
            {question.editing ? (
              <QuestionEditor
                question={question}
                onCancel={() => editQuestion(question._id, false)}
                onUpdate={updateQuestion}
              />
            ) : (
              <div className="wd-question-preview rounded border border-neutral-300 bg-white">
                <div className="flex items-center justify-between border-b border-neutral-300 bg-neutral-100 px-3 py-2">
                  <span className="font-semibold">
                    Question {index + 1}: {question.title}
                  </span>
                  <span className="flex items-center gap-3">
                    {question.points} pts
                    <FaPencilAlt
                      className="wd-edit-question cursor-pointer text-blue-600"
                      title="Edit question"
                      onClick={() => editQuestion(question._id, true)}
                    />
                    <FaTrash
                      className="wd-delete-question cursor-pointer text-red-600"
                      title="Delete question"
                      onClick={() => deleteQuestion(question._id)}
                    />
                  </span>
                </div>
                <p className="m-0 p-3 whitespace-pre-wrap">{question.question}</p>
              </div>
            )}
          </li>
        ))}
      </ul>
      <div className="mb-4 flex justify-center">
        <button
          type="button"
          id="wd-new-question"
          onClick={addQuestion}
          className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-4 py-2 hover:bg-neutral-200"
        >
          <FaPlus /> New Question
        </button>
      </div>
      <hr className="mb-4 border-neutral-300" />
      <div className="flex justify-end gap-2">
        <Link
          href={`/courses/${cid}/quizzes/${qid}`}
          id="wd-questions-cancel"
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-neutral-900 no-underline hover:bg-neutral-200"
        >
          Cancel
        </Link>
        <button
          type="button"
          id="wd-questions-save"
          onClick={save}
          className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
        >
          Save
        </button>
      </div>
    </div>
  );
}
