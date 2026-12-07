import { FaCheck, FaTimes } from "react-icons/fa";
import type { Question } from "../../../../store/quizzesStore";

export default function QuestionView({
  question, index, answer, onAnswer, correct, showCorrect,
}: {
  question: Question;
  index: number;
  answer: string;
  onAnswer?: (answer: string) => void;
  correct?: boolean;
  showCorrect?: boolean;
}) {
  const graded = correct !== undefined;
  const border = !graded ? "border-neutral-300" : correct ? "border-green-600" : "border-red-600";
  const correctText =
    question.type === "TRUE_FALSE"
      ? question.trueFalseAnswer ? "True" : "False"
      : question.type === "FILL_IN_BLANK"
        ? question.blanks.filter((b) => b.trim()).join(", ")
        : question.choices[question.correctChoice];
  return (
    <div className={`wd-quiz-question mb-4 rounded border-2 bg-white ${border}`}>
      <div className="flex items-center justify-between border-b border-neutral-300 bg-neutral-100 px-3 py-2">
        <span className="flex items-center gap-2 font-semibold">
          {graded &&
            (correct ? (
              <FaCheck className="wd-correct text-green-600" />
            ) : (
              <FaTimes className="wd-incorrect text-red-600" />
            ))}
          Question {index + 1}
        </span>
        <span>{question.points} pts</span>
      </div>
      <div className="space-y-2 p-3 text-sm">
        <p className="m-0 whitespace-pre-wrap">{question.question}</p>
        <hr className="border-neutral-300" />
        {question.type === "MULTIPLE_CHOICE" &&
          question.choices.map((choice, i) => (
            <label key={i} className="flex items-center gap-2">
              <input
                type="radio"
                name={`answer-${question._id}`}
                className="h-4 w-4"
                checked={answer === String(i)}
                disabled={!onAnswer}
                onChange={() => onAnswer?.(String(i))}
              />
              {choice}
            </label>
          ))}
        {question.type === "TRUE_FALSE" &&
          ["true", "false"].map((value) => (
            <label key={value} className="flex items-center gap-2">
              <input
                type="radio"
                name={`answer-${question._id}`}
                className="h-4 w-4"
                checked={answer === value}
                disabled={!onAnswer}
                onChange={() => onAnswer?.(value)}
              />
              {value === "true" ? "True" : "False"}
            </label>
          ))}
        {question.type === "FILL_IN_BLANK" && (
          <input
            className="wd-blank-answer w-64 rounded border border-neutral-300 px-2 py-1 disabled:bg-neutral-100"
            value={answer}
            disabled={!onAnswer}
            onChange={(e) => onAnswer?.(e.target.value)}
          />
        )}
        {graded && !correct && showCorrect && (
          <p className="m-0 text-green-700">Correct answer: {correctText}</p>
        )}
      </div>
    </div>
  );
}
