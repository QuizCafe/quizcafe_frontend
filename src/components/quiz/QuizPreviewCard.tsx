import React from "react";
import { Check, Lightbulb } from "lucide-react";

export type QuizType = "MCQ" | "OX" | "SA";

export interface ChoiceItem {
    id: string;
    text: string;
}

export interface QuizFormData {
  type: QuizType;
  question: string;
  image?: string | null;
  choices: ChoiceItem[];
  correctIndex: number | null;
  correctBool?: boolean | null;
  shortAnswer?: string;
  explanation?: string;
}

export default function QuizPreviewCard({
    quiz,
    questionNumber,
}: {
    quiz: QuizFormData;
    questionNumber: number;
}) {
      return (
    <div className="rounded-2xl border border-[#A942DD]/30 bg-white/70 p-5 shadow-sm">
      {/* 문제 타입 칩 + 번호 */}
      <div className="mb-4 flex items-center justify-between">
        <span className="inline-flex items-center rounded-lg bg-[#A942DD]/10 px-2.5 py-1 text-xs font-semibold text-[#A942DD]">
          {quiz.type === "MCQ" && "객관식"}
          {quiz.type === "OX" && "OX"}
          {quiz.type === "SA" && "주관식"}
        </span>

        <span className="text-xs text-gray-500">{questionNumber}번</span>
      </div>

      {/* 문제 본문 */}
      <div className="mb-4 space-y-4">
        <div className="text-[15px] font-semibold text-gray-800">
          다음 중 진짜는?
          {/* 실제로는 {quiz.question} */}
        </div>

        {/* 문제 이미지 */}
        {quiz.image ? (
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
            <img
              src={quiz.image}
              alt="문제 이미지"
              className="max-h-64 w-full object-contain"
            />
          </div>
        ) : (
          <div className="h-48 w-full overflow-hidden rounded-lg border border-gray-200 bg-gradient-to-b from-[#D9F2EC] via-white via-40% to-[#FFF9D1]">
            {/* 그냥 가짜 프리뷰용 배경 그라데이션. 필요 없으면 지워도 됨 */}
            <div className="h-full w-full bg-[repeating-linear-gradient(to_bottom,#D9F2EC_0px,#D9F2EC_70px,#ffffff_70px,#ffffff_140px,#E5D4F9_140px,#E5D4F9_190px,#FFF9D1_190px,#FFF9D1_240px)]" />
          </div>
        )}
      </div>

      {/* 보기 영역 */}
      <div className="space-y-2">
        {quiz.type === "MCQ" && (
          <>
            {quiz.choices.map((choice, idx) => {
              const isCorrect = quiz.correctIndex === idx;
              return (
                <div
                  key={choice.id}
                  className={
                    "flex items-center justify-between rounded-md border px-3 py-2 text-sm " +
                    (isCorrect
                      ? "border-green-400 bg-green-50 text-green-700"
                      : "border-gray-300 bg-white text-gray-700")
                  }
                >
                  <span className="flex-1">
                    <span className="font-medium">{idx + 1}. </span>
                    {choice.text || `${idx + 1}`}
                  </span>
                  {isCorrect && (
                    <Check className="h-4 w-4 flex-none text-green-600" />
                  )}
                </div>
              );
            })}
          </>
        )}

        {quiz.type === "OX" && (
          <>
            {/* O */}
            <div
              className={
                "flex items-center justify-between rounded-md border px-3 py-2 text-sm " +
                (quiz.correctBool
                  ? "border-green-400 bg-green-50 text-green-700"
                  : "border-gray-300 bg-white text-gray-700")
              }
            >
              <span className="flex-1 font-medium">O</span>
              {quiz.correctBool && (
                <Check className="h-4 w-4 flex-none text-green-600" />
              )}
            </div>
            {/* X */}
            <div
              className={
                "flex items-center justify-between rounded-md border px-3 py-2 text-sm " +
                (quiz.correctBool === false
                  ? "border-green-400 bg-green-50 text-green-700"
                  : "border-gray-300 bg-white text-gray-700")
              }
            >
              <span className="flex-1 font-medium">X</span>
              {quiz.correctBool === false && (
                <Check className="h-4 w-4 flex-none text-green-600" />
              )}
            </div>
          </>
        )}

        {quiz.type === "SA" && (
          <div className="rounded-md border border-green-400 bg-green-50 px-3 py-2 text-sm text-green-700">
            <div className="font-medium">정답</div>
            <div className="mt-1">{quiz.shortAnswer || "정답 예시"}</div>
          </div>
        )}
      </div>

      {/* 해설 박스 */}
      {quiz.explanation && (
        <div className="mt-4 rounded-md border border-[#CBD5E1] bg-[#EFF6FF] px-3 py-3 text-sm leading-relaxed text-gray-700">
          <div className="flex items-start gap-2">
            <Lightbulb className="h-4 w-4 text-[#A942DD]" />
            <div>
              <div className="font-semibold text-gray-800">해설</div>
              <div className="text-[13px] leading-relaxed text-gray-700">
                {quiz.explanation}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}