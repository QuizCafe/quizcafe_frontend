import React, { useState } from "react";
import { ChevronLeft, ChevronRight, PenLine, Save } from "lucide-react";
import QuizPreviewCard, {
  type QuizFormData,
} from "@/components/quiz/QuizPreviewCard";
// import { useNavigate, useParams } from "react-router-dom"; <- 실제로 연결할 때 쓸 수도 있음

// TODO: 나중에는 QuizCreatePage에서 관리 중인 draft 문제 리스트를 받아와야 한다.
// 지금은 UI 확인용 mock
const mockQuizzes: QuizFormData[] = [
  {
    type: "MCQ",
    question: "다음 중 진짜는?",
    image: null,
    choices: [
      { id: "c1", text: "1" },
      { id: "c2", text: "2" },
      { id: "c3", text: "3" },
      { id: "c4", text: "4" },
    ],
    correctIndex: 0,
    explanation: "짜잔",
  },
  {
    type: "OX",
    question: "이 문장은 참인가요?",
    image: null,
    choices: [],
    correctIndex: null,
    correctBool: true,
    explanation: "O가 정답입니다.",
  },
  {
    type: "SA",
    question: "정답을 직접 입력하세요.",
    image: null,
    choices: [],
    correctIndex: null,
    shortAnswer: "정답 예시",
    explanation: "여기서 이런 식으로 설명이 들어갑니다.",
  },
];

export default function QuizPreviewPage() {
  // const nav = useNavigate();
  // const { id } = useParams(); // quizBookId 같은 거 받을 수 있음

  const [index, setIndex] = useState(0);
  const total = mockQuizzes.length;
  const current = mockQuizzes[index];

  const goPrev = () => {
    if (index > 0) setIndex(index - 1);
  };
  const goNext = () => {
    if (index < total - 1) setIndex(index + 1);
  };

  return (
    <div className="flex flex-col px-6 py-6">
      {/* 상단 헤더(페이지 전용) */}
      <div className="mb-4 flex items-start justify-between">
        <div>
          <div className="text-[15px] font-semibold text-gray-800">
            퀴즈 미리보기
          </div>
          <div className="text-xs text-gray-500">
            {index + 1} / {total}
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <button
            className="inline-flex items-center gap-2 rounded-lg border border-pink-300 bg-pink-50/40 px-3 py-1.5 text-pink-700 hover:bg-pink-50"
            onClick={() => {
              // nav(`/quizzes/edit/${id}`)
              // 혹은 nav(-1)
              console.log("편집모드로 돌아가기");
            }}
          >
            <PenLine className="h-4 w-4" />
            편집모드
          </button>

          <button
            className="inline-flex items-center gap-2 rounded-lg bg-[#A942DD] px-3 py-1.5 font-medium text-white shadow hover:bg-[#912acc]"
            onClick={() => {
              console.log("저장하기");
            }}
          >
            <Save className="h-4 w-4" />
            저장하기
          </button>
        </div>
      </div>

      {/* 메인 콘텐츠 박스 (스크린샷 기준 흰 배경 + 보라색 테두리 group) */}
      <div className="rounded-xl border border-[#E5D5EE] bg-white p-4 shadow-sm">
        <QuizPreviewCard quiz={current} questionNumber={index + 1} />
      </div>

      {/* 하단 네비게이션 */}
      <div className="mt-8 flex flex-col items-center gap-4">
        {/* 페이지 번호 동그라미 */}
        <div className="flex items-center gap-2 text-xs">
          {mockQuizzes.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              className={
                "flex h-6 w-6 items-center justify-center rounded-full border text-[11px] " +
                (i === index
                  ? "border-[#A942DD] bg-[#A942DD] font-semibold text-white"
                  : "border-gray-300 bg-white text-gray-600")
              }
            >
              {i + 1}
            </button>
          ))}
        </div>

        {/* 이전 / 다음 버튼 */}
        <div className="flex w-full max-w-sm items-center justify-between text-sm">
          <button
            className="inline-flex items-center gap-1 rounded-lg border border-pink-300 bg-white px-3 py-1.5 text-pink-700 hover:bg-pink-50 disabled:opacity-40"
            disabled={index === 0}
            onClick={goPrev}
          >
            <ChevronLeft className="h-4 w-4" />
            이전
          </button>

          <button
            className="inline-flex items-center gap-1 rounded-lg border border-pink-300 bg-white px-3 py-1.5 text-pink-700 hover:bg-pink-50 disabled:opacity-40"
            disabled={index === total - 1}
            onClick={goNext}
          >
            다음
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
