// src/routes/quizzes/QuizPreviewPage.tsx
import React, { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, PenLine, Save } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import QuizPreviewCard, { type QuizFormData } from "@/components/quiz/QuizPreviewCard";
import { getQuizzes } from "@/features/quiz/edit/api";
import type { QuizItemDTO } from "@/features/quiz/edit/types";

function dtoToPreview(dto: QuizItemDTO): QuizFormData {
  const base = {
    type: dto.type,
    question: (dto.body as any)?.question ?? "",
    image: dto.imageS3Url ?? null,
    explanation: dto.explanation ?? "",
  } as QuizFormData;

  if (dto.type === "MULTIPLE_CHOICE") {
    const b = dto.body as any;
    return {
      ...base,
      choices: (b.choices || []).map((t: string, i: number) => ({ id: `c${i}`, text: t })),
      correctIndex: typeof b.answerIndex === "number" ? b.answerIndex : 0,
    };
  }
  if (dto.type === "OX") {
    const b = dto.body as any;
    return {
      ...base,
      choices: [],
      correctIndex: null,
      correctBool: Boolean(b.answer),
    };
  }
  // SA
  const b = dto.body as any;
  return {
    ...base,
    choices: [],
    correctIndex: null,
    shortAnswer: b.answer ?? "",
  };
}

export default function QuizPreviewPage() {
  const nav = useNavigate();
  const { id } = useParams<{ id: string }>();
  const quizBookId = Number(id);

  const [loading, setLoading] = useState(false);
  const [quizzes, setQuizzes] = useState<QuizFormData[]>([]);
  const [index, setIndex] = useState(0);
  const total = quizzes.length;
  const current = quizzes[index];

  const load = async () => {
    if (!quizBookId) return;
    setLoading(true);
    try {
      const res = await getQuizzes(quizBookId);
      if (!res.success || !res.data) throw new Error(res.message || "퀴즈를 가져오지 못했습니다.");
      const mapped = (res.data.quizzes || []).map(dtoToPreview);
      setQuizzes(mapped);
      setIndex(0);
    } catch (e) {
      console.error(e);
      alert("퀴즈 미리보기를 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizBookId]);

  const canPrev = index > 0;
  const canNext = index < total - 1;

  const pageDots = useMemo(
    () =>
      quizzes.map((_, i) => (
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
      )),
    [quizzes, index]
  );

  return (
    <div className="flex flex-col px-6 py-6">
      {/* 상단 헤더 */}
      <div className="mb-4 flex items-start justify-between">
        <div>
          <div className="text-[15px] font-semibold text-gray-800">퀴즈 미리보기</div>
          <div className="text-xs text-gray-500">
            {total === 0 ? "0 / 0" : `${index + 1} / ${total}`}
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <button
            className="inline-flex items-center gap-2 rounded-lg border border-pink-300 bg-pink-50/40 px-3 py-1.5 text-pink-700 hover:bg-pink-50"
            onClick={() => nav(`/quizzes/${quizBookId}/edit`)}
          >
            <PenLine className="h-4 w-4" />
            편집모드
          </button>

          <button
            className="inline-flex items-center gap-2 rounded-lg bg-[#A942DD] px-3 py-1.5 font-medium text-white shadow hover:bg-[#912acc]"
            onClick={load}
            title="서버에서 다시 불러오기"
          >
            <Save className="h-4 w-4" />
            새로고침
          </button>
        </div>
      </div>

      {/* 콘텐츠 */}
      <div className="rounded-xl border border-[#E5D5EE] bg-white p-4 shadow-sm min-h-[320px]">
        {loading ? (
          <div className="grid h-48 place-items-center text-sm text-gray-500">불러오는 중...</div>
        ) : total === 0 ? (
          <div className="grid h-48 place-items-center text-sm text-gray-500">
            미리볼 퀴즈가 없습니다.
          </div>
        ) : (
          <QuizPreviewCard quiz={current} questionNumber={index + 1} />
        )}
      </div>

      {/* 하단 네비게이션 */}
      <div className="mt-8 flex flex-col items-center gap-4">
        {/* 페이지 번호 */}
        <div className="flex items-center gap-2 text-xs flex-wrap justify-center">{pageDots}</div>

        {/* 이전 / 다음 */}
        <div className="flex w-full max-w-sm items-center justify-between text-sm">
          <button
            className="inline-flex items-center gap-1 rounded-lg border border-pink-300 bg-white px-3 py-1.5 text-pink-700 hover:bg-pink-50 disabled:opacity-40"
            disabled={!canPrev}
            onClick={() => canPrev && setIndex(index - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
            이전
          </button>

          <button
            className="inline-flex items-center gap-1 rounded-lg border border-pink-300 bg-white px-3 py-1.5 text-pink-700 hover:bg-pink-50 disabled:opacity-40"
            disabled={!canNext}
            onClick={() => canNext && setIndex(index + 1)}
          >
            다음
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
