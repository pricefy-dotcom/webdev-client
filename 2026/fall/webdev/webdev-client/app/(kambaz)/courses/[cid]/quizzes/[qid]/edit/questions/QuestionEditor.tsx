import { useState } from "react";
import { FaPlus, FaTrash } from "react-icons/fa";
import type { Question } from "../../../../../../store/quizzesStore";

const fieldClass =
  "w-full rounded border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500";

export default function QuestionEditor({
  question, onCancel, onUpdate,
}: {
  question: Question;
  onCancel: () => void;
  onUpdate: (question: Question) => void;
}) {
  const [draft, setDraft] = useState<Question>(question);
  const set = (changes: Partial<Question>) => setDraft({ ...draft, ...changes });
  const setChoice = (index: number, text: string) =>
    set({ choices: draft.choices.map((c, i) => (i === index ? text : c)) });
  const removeChoice = (index: number) => {
    const correct = draft.correctChoice;
    set({
      choices: draft.choices.filter((_, i) => i !== index),
      correctChoice: index < correct ? correct - 1 : index === correct ? 0 : correct,
    });
  };
  const setBlank = (index: number, text: string) =>
    set({ blanks: draft.blanks.map((b, i) => (i === index ? text : b)) });

  return (
    <div className="wd-question-editor rounded border border-neutral-300 bg-white text-sm">
      <div className="flex flex-wrap items-center gap-2 border-b border-neutral-300 p-3">
        <input
          className="wd-question-title w-48 rounded border border-neutral-300 px-2 py-1"
          value={draft.title}
          onChange={(e) => set({ title: e.target.value })}
        />
        <select
          className="wd-question-type rounded border border-neutral-300 bg-white px-2 py-1"
          value={draft.type}
          onChange={(e) => set({ type: e.target.value as Question["type"] })}
        >
          <option value="MULTIPLE_CHOICE">Multiple Choice</option>
          <option value="TRUE_FALSE">True/False</option>
          <option value="FILL_IN_BLANK">Fill in the Blank</option>
        </select>
        <label className="ms-auto flex items-center gap-2">
          pts:
          <input
            type="number"
            min={0}
            className="wd-question-points w-20 rounded border border-neutral-300 px-2 py-1"
            value={draft.points}
            onChange={(e) => set({ points: Number(e.target.value) })}
          />
        </label>
      </div>
      <div className="space-y-3 p-3">
        <p className="text-neutral-600">
          {draft.type === "MULTIPLE_CHOICE" &&
            "Enter your question and multiple answers, then select the one correct answer."}
          {draft.type === "TRUE_FALSE" &&
            "Enter your question text, then select if True or False is the correct answer."}
          {draft.type === "FILL_IN_BLANK" &&
            "Enter your question text, then define all possible correct answers for the blank. Answers are not case sensitive."}
        </p>
        <label className="block font-semibold">Question:</label>
        <textarea
          className={`wd-question-text ${fieldClass}`}
          rows={4}
          value={draft.question}
          onChange={(e) => set({ question: e.target.value })}
        />
        <label className="block font-semibold">Answers:</label>

        {draft.type === "MULTIPLE_CHOICE" && (
          <div className="space-y-2">
            {draft.choices.map((choice, index) => (
              <div key={index} className="flex items-center gap-2">
                <input
                  type="radio"
                  name={`correct-${draft._id}`}
                  className="wd-correct-choice h-4 w-4 accent-green-600"
                  checked={draft.correctChoice === index}
                  onChange={() => set({ correctChoice: index })}
                />
                <span
                  className={`w-32 shrink-0 ${
                    draft.correctChoice === index ? "font-semibold text-green-700" : ""
                  }`}
                >
                  {draft.correctChoice === index ? "Correct Answer" : "Possible Answer"}
                </span>
                <textarea
                  rows={1}
                  className={`wd-choice ${fieldClass}`}
                  value={choice}
                  onChange={(e) => setChoice(index, e.target.value)}
                />
                <FaTrash
                  className="wd-remove-choice shrink-0 cursor-pointer text-red-600"
                  onClick={() => removeChoice(index)}
                />
              </div>
            ))}
            <button
              type="button"
              className="wd-add-choice ms-auto flex items-center gap-1 text-red-600"
              onClick={() => set({ choices: [...draft.choices, ""] })}
            >
              <FaPlus /> Add Another Answer
            </button>
          </div>
        )}

        {draft.type === "TRUE_FALSE" && (
          <div className="space-y-2">
            {[true, false].map((value) => (
              <label key={String(value)} className="flex items-center gap-2">
                <input
                  type="radio"
                  name={`tf-${draft._id}`}
                  className="wd-true-false h-4 w-4 accent-green-600"
                  checked={draft.trueFalseAnswer === value}
                  onChange={() => set({ trueFalseAnswer: value })}
                />
                <span
                  className={draft.trueFalseAnswer === value ? "font-semibold text-green-700" : ""}
                >
                  {value ? "True" : "False"}
                </span>
              </label>
            ))}
          </div>
        )}

        {draft.type === "FILL_IN_BLANK" && (
          <div className="space-y-2">
            {draft.blanks.map((blank, index) => (
              <div key={index} className="flex items-center gap-2">
                <span className="w-32 shrink-0">Possible Answer</span>
                <input
                  className={`wd-blank ${fieldClass}`}
                  value={blank}
                  onChange={(e) => setBlank(index, e.target.value)}
                />
                <FaTrash
                  className="wd-remove-blank shrink-0 cursor-pointer text-red-600"
                  onClick={() => set({ blanks: draft.blanks.filter((_, i) => i !== index) })}
                />
              </div>
            ))}
            <button
              type="button"
              className="wd-add-blank ms-auto flex items-center gap-1 text-red-600"
              onClick={() => set({ blanks: [...draft.blanks, ""] })}
            >
              <FaPlus /> Add Another Answer
            </button>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            className="wd-cancel-question rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 hover:bg-neutral-200"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="wd-update-question rounded bg-red-600 px-3 py-1.5 text-white hover:bg-red-700"
            onClick={() => onUpdate({ ...draft, editing: false })}
          >
            Update Question
          </button>
        </div>
      </div>
    </div>
  );
}
