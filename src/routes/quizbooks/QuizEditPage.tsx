// src/routes/quizzes/QuizEditPage.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Plus,
  Image as ImageIcon,
  HelpCircle,
  X,
  Trash2,
  Image,
  Star,
  TagIcon,
  Edit3,
  CheckCircle2,
} from "lucide-react";
import type { QuizBookDetail } from "@/features/quizbook/types";
import {
  getQuizbook,
  publishQuizBook,
  unpublishQuizBook,
} from "@/features/quizbook/api";

import type {
  QuizType,
  QuizItemDTO,
  QuizCreateRequest,
} from "@/features/quiz/edit/types";
import {
  getQuizzes,
  getQuiz,
  createQuiz,
  updateQuiz,
  deleteQuiz,
} from "@/features/quiz/edit/api";
import { uploadImage } from "@/features/images/api";
import { AiQuizGeneratorButton } from "@/components/quiz/AiQuizGeneratorButton";

interface ChoiceItem {
  id: string;
  text: string;
}
interface NewQuizForm {
  type: QuizType;
  question: string;
  image?: string | null;
  imageS3Key?: string | null;
  choices: ChoiceItem[]; // MCQ
  correctIndex: number | null; // MCQ
  correctBool?: boolean | null; // OX
  shortAnswer?: string; // SA
  explanation?: string;
}

const uid = () => Math.random().toString(36).slice(2, 10);
const initialForm: NewQuizForm = {
  type: "MULTIPLE_CHOICE",
  question: "",
  image: null,
  imageS3Key: null,
  choices: [0, 1, 2, 3].map(() => ({ id: uid(), text: "" })),
  correctIndex: 0,
  explanation: "",
  correctBool: true,
  shortAnswer: "",
};

const diffClassMap: Record<string, string> = {
  쉬움: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  보통: "bg-amber-50 text-amber-700 ring-amber-200",
  어려움: "bg-rose-50 text-rose-700 ring-rose-200",
};

const MIN_QUIZ_FOR_PUBLISH = 5;

export default function QuizEditPage() {
  const [form, setForm] = useState<NewQuizForm>(initialForm);

  // 서버에서 온 목록(간략 정보 포함 DTO)
  const [items, setItems] = useState<QuizItemDTO[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const [book, setBook] = useState<QuizBookDetail | null>(null);
  const [loadingBook, setLoadingBook] = useState(false);
  const [loadingList, setLoadingList] = useState(false);
  const [_imageUploading, setImageUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [publishing, setPublishing] = useState(false);
  const [publishDialog, setPublishDialog] = useState<
    "publish" | "unpublish" | null
  >(null);

  const fileRef = useRef<HTMLInputElement | null>(null);
  const { id } = useParams<{ id: string }>();
  const bookId = Number(id);
  const nav = useNavigate();

  const totalTime = useMemo(() => items.length, [items.length]);

  const isPublished = !!book?.isPublished;

  // ------- DTO → 폼 매핑 -------
  const dtoToForm = (dto: QuizItemDTO): NewQuizForm => {
    const base = {
      type: dto.type,
      question: (dto.body as any)?.question ?? "",
      image: dto.imageS3Url ?? null, // 미리보기도 URL로
      imageS3Key: dto.imageS3Url ?? null, // 전송용 URL
      explanation: dto.explanation ?? "",
    };
    if (dto.type === "MULTIPLE_CHOICE") {
      const b = dto.body as any;
      return {
        ...base,
        choices: (b.choices || []).map((t: string) => ({ id: uid(), text: t })),
        correctIndex: b.answerIndex ?? 0,
        correctBool: undefined,
        shortAnswer: "",
      };
    }
    if (dto.type === "OX") {
      const b = dto.body as any;
      return {
        ...base,
        choices: [],
        correctIndex: null,
        correctBool: Boolean(b.answer),
        shortAnswer: "",
      };
    }
    // SA
    const b = dto.body as any;
    return {
      ...base,
      choices: [],
      correctIndex: null,
      correctBool: undefined,
      shortAnswer: b.answer ?? "",
    };
  };
  // ------- 타입 전환 -------
  const onChangeType = (t: QuizType) => {
    setForm((prev) => {
      if (t === "MULTIPLE_CHOICE") {
        return {
          ...prev,
          type: t,
          choices: [0, 1, 2, 3].map(() => ({ id: uid(), text: "" })),
          correctIndex: 0,
          shortAnswer: "",
          correctBool: undefined,
        };
      }
      if (t === "OX")
        return {
          ...prev,
          type: t,
          choices: [],
          correctIndex: null,
          correctBool: true,
          shortAnswer: "",
        };
      return {
        ...prev,
        type: t,
        choices: [],
        correctIndex: null,
        shortAnswer: "",
        correctBool: undefined,
      };
    });
  };

  const onUploadImage = async (file: File) => {
    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
      alert('JPEG, PNG 형식의 이미지만 업로드할 수 있습니다.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert('최대 10MB 이하의 이미지만 업로드할 수 있습니다.');
      return;
    }

    try {
      setImageUploading(true);
      const { imageS3Key, imageUrl } = await uploadImage(file); // { imageS3Key, imageUrl }
      setForm((f) => ({ ...f, image: imageUrl, imageS3Key: imageS3Key }));
    } catch (e: any) {
      console.error(e);
      alert(e?.message || "이미지 업로드 중 오류가 발생했습니다.");
    } finally {
      setImageUploading(false);
    }
  };

  // ------- 퀴즈북 정보 불러오기 -------
  const loadBook = async () => {
    if (!bookId) return;
    setLoadingBook(true);
    try {
      const res = await getQuizbook(bookId);
      if (!res.success || !res.data) throw new Error(res.message);
      setBook(res.data);
    } catch (e) {
      console.error(e);
      alert("퀴즈북 정보를 가져오지 못했습니다.");
    } finally {
      setLoadingBook(false);
    }
  };

  // ------- 목록 불러오기 -------
  const loadList = async () => {
    if (!bookId) return;
    setLoadingList(true);
    try {
      const res = await getQuizzes(bookId);
      if (!res.success || !res.data) throw new Error(res.message);
      setItems(res.data.quizzes ?? []);
    } catch (e) {
      console.error(e);
      alert("퀴즈 목록을 가져오지 못했습니다.");
    } finally {
      setLoadingList(false);
    }
  };

  // ------- 항목 클릭(토글) : 동일 아이템 재클릭 → 해제 & 추가 모드 -------
  const onClickItem = async (qid: number) => {
    if (selectedId === qid) {
      // 선택 취소 + 폼 초기화(=추가 모드)
      setSelectedId(null);
      setForm({ ...initialForm });
      return;
    }
    setSelectedId(qid);
    try {
      const res = await getQuiz(bookId, qid);
      if (!res.success || !res.data) throw new Error(res.message);
      setForm(dtoToForm(res.data));
    } catch (e) {
      console.error(e);
      alert("퀴즈 정보를 불러오지 못했습니다.");
      // 실패 시 선택 해제
      setSelectedId(null);
      setForm({ ...initialForm });
    }
  };

  function buildPayloadFromForm(form: NewQuizForm): QuizCreateRequest {
    const common = {
      imageS3Key: form.imageS3Key || null, // ← 업로드 결과를 그대로
      explanation: form.explanation || undefined,
    };

    if (form.type === "MULTIPLE_CHOICE") {
      return {
        type: "MULTIPLE_CHOICE",
        question: form.question,
        choices: form.choices.map((c) => c.text),
        answerIndex: form.correctIndex ?? 0,
        ...common,
      };
    }
    if (form.type === "OX") {
      return {
        type: "OX",
        question: form.question,
        answer: Boolean(form.correctBool),
        ...common,
      };
    }
    return {
      type: "SHORT_ANSWER",
      question: form.question,
      answer: form.shortAnswer ?? "",
      ...common,
    };
  }

  // ------- 추가/수정 공통 핸들러 -------
  const onSubmit = async () => {
    // 공통 검증
    if (!form.question.trim()) return alert("질문을 입력하세요.");
    if (
      form.type === "MULTIPLE_CHOICE" &&
      (!form.choices.every((c) => c.text.trim()) || form.correctIndex == null)
    )
      return alert("객관식 문제의 선택지와 정답을 입력하세요.");
    if (form.type === "SHORT_ANSWER" && !form.shortAnswer?.trim())
      return alert("주관식 정답을 입력하세요.");

    setSaving(true);
    try {
      const payload = buildPayloadFromForm(form);

      if (selectedId == null) {
        // ✅ 생성: 최상위 필드로 전송
        const res = await createQuiz(bookId, payload);
        if (!res.success) throw new Error(res.message || "퀴즈 생성 실패");
        await loadList();
        setForm({ ...initialForm });
      } else {
        // ✅ 수정: 최상위 필드로 전송
        const res = await updateQuiz(bookId, selectedId, payload);
        if (!res.success) throw new Error(res.message || "퀴즈 수정 실패");
        await loadList();
        setForm({ ...initialForm });
      }
      setSelectedId(null);
    } catch (e: any) {
      console.error(e);
      alert(e?.message || "저장 중 오류가 발생했습니다.");
    } finally {
      setSaving(false);
    }
  };

  // ------- 삭제 -------
  const onDelete = async (qid: number) => {
    if (!confirm("이 퀴즈를 삭제할까요?")) return;
    try {
      const res = await deleteQuiz(bookId, qid);
      if (!res.success) throw new Error(res.message || "삭제 실패");
      if (selectedId === qid) {
        setSelectedId(null);
        setForm({ ...initialForm });
      }
      await loadList();
    } catch (e: any) {
      console.error(e);
      alert(e?.message || "삭제 중 오류가 발생했습니다.");
    }
  };

  // ------- 배포 / 배포 취소 -------
  const handlePublish = async () => {
    if (!bookId) return;
    if (items.length < MIN_QUIZ_FOR_PUBLISH) return;

    setPublishing(true);
    try {
      const res = await publishQuizBook(bookId);
      if (!res) throw new Error("퀴즈북 배포 실패");
      await loadBook();
      setPublishDialog("publish");
    } catch (e: any) {
      console.error(e);
      alert(e?.message || "퀴즈북 배포 중 오류가 발생했습니다.");
    } finally {
      setPublishing(false);
    }
  };

  const handleUnpublish = async () => {
    if (!bookId) return;

    setPublishing(true);
    try {
      const res = await unpublishQuizBook(bookId);
      if (!res) throw new Error("퀴즈북 배포 취소 실패");
      await loadBook();
      setPublishDialog("unpublish");
    } catch (e: any) {
      console.error(e);
      alert(e?.message || "퀴즈북 배포 취소 중 오류가 발생했습니다.");
    } finally {
      setPublishing(false);
    }
  };

  const handlePreviewClick = () => nav(`/quizzes/${bookId}/preview`);

  const handleAddQuizzesFromAI = async (quizzes: QuizItemDTO[]) => {
    // AI로 생성된 각 퀴즈를 DTO에서 폼으로 변환 후 payload로 변환
    await Promise.all(
      quizzes.map((quiz) => {
        const quizForm = dtoToForm(quiz);
        const payload = buildPayloadFromForm(quizForm);
        return createQuiz(bookId, payload);
      }),
    )
    await loadList()
  }

  // ------- 초기 로딩 -------
  useEffect(() => {
    if (!bookId) return;
    loadBook();
    loadList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookId]);

  // const canPublishNow =
  //     !isPublished && items.length >= MIN_QUIZ_FOR_PUBLISH && !publishing;
  const publishButtonDisabled =
    (!isPublished && items.length < MIN_QUIZ_FOR_PUBLISH) || publishing;
  const publishButtonLabel = isPublished ? "배포 취소하기" : "배포하기";
  const publishButtonOnClick = isPublished ? handleUnpublish : handlePublish;

  return (
    <>
      <div className="mx-auto max-w-[1200px] p-2">
        {/* 헤더 */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold break-words">
              {loadingBook ? "불러오는 중..." : book?.title ?? "-"}
            </h1>
            <p className="mt-1 text-sm text-gray-500 break-words">
              {book?.description || ""}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {book && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ring-1 ring-inset ${diffClassMap[book.difficulty] || ""
                    }`}
                >
                  <Star className="h-3.5 w-3.5" />
                  {book.difficulty}
                </span>
              )}
              {book?.tags?.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-700"
                >
                  <TagIcon className="h-3.5 w-3.5" />#{t}
                </span>
              ))}
            </div>
          </div>

          <AiQuizGeneratorButton onAddQuizzes={handleAddQuizzesFromAI} />
        </div>

        {/* 본문 */}
        <div className="grid grid-cols-12 gap-6 items-start">
          {/* 좌: 에디터 */}
          <motion.div
            layout
            className="col-span-12 rounded-2xl border border-[#A942DD]/30 bg-white/70 p-5 shadow-sm md:col-span-8"
          >
            <h2 className="mb-4 text-lg font-semibold">
              {selectedId ? "퀴즈 수정" : "새 퀴즈 추가"}
            </h2>

            <div className="mb-4 grid grid-cols-3 gap-3">
              <TypeChip
                full
                active={form.type === "MULTIPLE_CHOICE"}
                onClick={() => onChangeType("MULTIPLE_CHOICE")}
              >
                객관식
              </TypeChip>
              <TypeChip
                full
                active={form.type === "OX"}
                onClick={() => onChangeType("OX")}
              >
                OX
              </TypeChip>
              <TypeChip
                full
                active={form.type === "SHORT_ANSWER"}
                onClick={() => onChangeType("SHORT_ANSWER")}
              >
                주관식
              </TypeChip>
            </div>

            <label className="mb-1 block text-sm font-medium text-gray-700">
              질문
            </label>
            <input
              id="question-input"
              value={form.question}
              onChange={(e) =>
                setForm((f) => ({ ...f, question: e.target.value }))
              }
              placeholder="퀴즈 질문을 입력하세요"
              className="mb-4 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 outline-none ring-[#A942DD]/40 focus:ring"
            />

            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium text-gray-700">
                문제 이미지 (선택사항)
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#A942DD]/30 bg-white px-3 py-2 text-sm text-[#A942DD] hover:bg-[#A942DD]/10"
                >
                  <ImageIcon className="h-4 w-4" /> 이미지 업로드
                </button>
                {form.image && (
                  <div className="relative">
                    <img
                      src={form.image}
                      alt="preview"
                      className="h-16 w-24 rounded-md object-cover"
                    />
                    <button
                      className="absolute -right-2 -top-2 rounded-full bg-white p-1 shadow"
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          image: null,
                          imageS3Key: null,
                        }))
                      }
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onUploadImage(file);
                }}
              />
            </div>

            {form.type === "MULTIPLE_CHOICE" && (
              <div className="mb-4">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  선택지
                </label>
                <div className="space-y-2">
                  {form.choices.map((c, idx) => (
                    <label key={c.id} className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="correct"
                        checked={form.correctIndex === idx}
                        onChange={() =>
                          setForm((f) => ({ ...f, correctIndex: idx }))
                        }
                        className="accent-[#A942DD]"
                      />
                      <input
                        value={c.text}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            choices: f.choices.map((cc, i) =>
                              i === idx ? { ...cc, text: e.target.value } : cc
                            ),
                          }))
                        }
                        placeholder={`선택지 ${idx + 1}`}
                        className="flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 outline-none ring-[#A942DD]/40 focus:ring"
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}

            {form.type === "OX" && (
              <div className="mb-4">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  정답 선택
                </label>
                <div className="mb-4 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setForm((f) => ({ ...f, correctBool: true }))
                    }
                    className={`rounded-lg px-4 py-2 ${form.correctBool
                      ? "bg-green-500 text-white"
                      : "bg-white text-gray-700 border border-gray-200"
                      }`}
                  >
                    O
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((f) => ({ ...f, correctBool: false }))
                    }
                    className={`rounded-lg px-4 py-2 ${form.correctBool === false
                      ? "bg-red-700 text-white"
                      : "bg-white text-gray-700 border border-gray-200"
                      }`}
                  >
                    X
                  </button>
                </div>
              </div>
            )}

            {form.type === "SHORT_ANSWER" && (
              <div className="mb-4">
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  정답(주관식)
                </label>
                <input
                  value={form.shortAnswer}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, shortAnswer: e.target.value }))
                  }
                  placeholder="정답을 입력하세요"
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 outline-none ring-[#A942DD]/40 focus:ring"
                />
              </div>
            )}

            <div className="mb-6">
              <label className="mb-1 block text-sm font-medium text-gray-700">
                해설 (선택사항)
              </label>
              <textarea
                value={form.explanation}
                onChange={(e) =>
                  setForm((f) => ({ ...f, explanation: e.target.value }))
                }
                rows={4}
                placeholder="정답에 대한 해설을 입력하세요"
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 outline-none ring-[#A942DD]/40 focus:ring"
              />
            </div>

            <div className="flex justify-end">
              <button
                onClick={onSubmit}
                disabled={saving}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-white shadow disabled:opacity-60 ${selectedId
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-[#A942DD] hover:bg-[#912acc]"
                  }`}
              >
                {selectedId ? (
                  <>
                    <Edit3 className="h-4 w-4" /> 퀴즈 수정
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" /> 퀴즈 추가
                  </>
                )}
              </button>
            </div>
          </motion.div>

          {/* 우: 목록 */}
          <div className="col-span-12 md:col-span-4">
            <div className="sticky top-6 max-h-[calc(100vh-120px)] rounded-2xl border border-[#A942DD]/30 bg-white/70 p-5 shadow-sm flex flex-col">
              <h3 className="text-lg font-semibold">퀴즈 목록</h3>

              {loadingList ? (
                <div className="mt-6 grid place-items-center rounded-xl border border-dashed border-gray-200 p-6 text-center text-sm text-gray-500 flex-1 overflow-y-auto">
                  불러오는 중...
                </div>
              ) : items.length === 0 ? (
                <div className="mt-6 grid place-items-center rounded-xl border border-dashed border-gray-200 p-6 text-center flex-1 overflow-y-auto">
                  <HelpCircle className="h-8 w-8 text-gray-400" />
                  <p className="mt-2 text-sm text-gray-500">
                    아직 퀴즈가 없습니다.
                    <br />
                    첫 번째 퀴즈를 추가해보세요!
                  </p>
                </div>
              ) : (
                <ul className="mt-4 space-y-3 flex-1 overflow-y-auto pr-1">
                  {items.map((dto, idx) => {
                    const active = selectedId === dto.id;
                    return (
                      <li
                        key={dto.id}
                        className={`rounded-xl border bg-white p-3 shadow-sm transition ${active
                          ? "border-[#A942DD] ring-1 ring-[#A942DD]/40"
                          : "border-gray-200"
                          }`}
                      >
                        <button
                          className="w-full text-left"
                          onClick={() => onClickItem(dto.id)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-sm">
                              <span className="font-medium text-gray-600">
                                {idx + 1}번
                              </span>
                              <span className="rounded-md bg-gray-100 px-2 py-[2px] text-xs font-medium text-gray-700">
                                {dto.type === "MULTIPLE_CHOICE" && "객관식"}
                                {dto.type === "OX" && "OX"}
                                {dto.type === "SHORT_ANSWER" && "주관식"}
                              </span>
                              {dto.imageS3Url && (
                                <span className="inline-flex items-center gap-1 rounded-md bg-[#2563EB]/10 px-2 py-[2px] text-xs text-[#2563EB]">
                                  <Image className="h-3 w-3" /> 이미지
                                </span>
                              )}
                            </div>
                            <button
                              className="rounded-md p-1 text-gray-400 hover:text-red-600"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDelete(dto.id);
                              }}
                              aria-label="remove quiz"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="mt-2 line-clamp-2 text-sm text-gray-800">
                            {(dto.body as any)?.question}
                          </p>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}

              <div className="mt-6 rounded-xl bg-gray-50 p-4 text-sm shrink-0">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">총 퀴즈 수</span>
                  <span className="font-semibold">{items.length}개</span>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-gray-500">예상 소요 시간</span>
                  <span className="font-semibold">{totalTime}분</span>
                </div>
              </div>

              <div className="mt-4 grid gap-3 shrink-0">
                <button
                  disabled={items.length === 0}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#A942DD]/30 bg-[#A942DD]/10 px-4 py-2 text-[#A942DD] hover:bg-[#A942DD]/20 disabled:opacity-60"
                  onClick={handlePreviewClick}
                >
                  미리보기
                </button>

                <button
                  onClick={publishButtonOnClick}
                  disabled={publishButtonDisabled}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2 font-medium text-white shadow transition ${isPublished
                    ? "bg-rose-500 hover:bg-rose-600"
                    : "bg-[#A942DD] hover:bg-[#912acc]"
                    } ${publishButtonDisabled
                      ? "opacity-60 cursor-not-allowed hover:bg-[#A942DD]"
                      : ""
                    }`}
                >
                  {publishButtonLabel}
                </button>

                {!isPublished && (
                  <p className="mt-1 text-[11px] text-right text-gray-500">
                    퀴즈 {MIN_QUIZ_FOR_PUBLISH}개 이상 등록하면 배포할 수 있어요. (
                    현재 {items.length}개)
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 배포 / 배포 취소 완료 다이얼로그 */}
      {publishDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl"
          >
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50">
              <CheckCircle2 className="h-7 w-7 text-emerald-500" />
            </div>
            <h3 className="text-lg font-semibold">
              {publishDialog === "publish"
                ? "퀴즈북이 배포되었어요!"
                : "퀴즈북 배포가 취소되었어요"}
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              {publishDialog === "publish"
                ? "이제 다른 유저들이 이 퀴즈북을 풀 수 있어요."
                : "이 퀴즈북은 더 이상 공개되지 않습니다."}
            </p>
            <button
              onClick={() => setPublishDialog(null)}
              className="mt-4 inline-flex items-center justify-center rounded-xl bg-[#A942DD] px-4 py-2 text-sm font-medium text-white hover:bg-[#912acc]"
            >
              확인
            </button>
          </motion.div>
        </div>
      )}
    </>
  );
}

function TypeChip({
  active,
  onClick,
  children,
}: {
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl px-5 py-2 text-sm font-medium transition w-full ${active
        ? "bg-[#A942DD] text-white shadow"
        : "bg-white text-gray-700 ring-1 ring-inset ring-gray-200 hover:bg-gray-50"
        }`}
    >
      {children}
    </button>
  );
}
