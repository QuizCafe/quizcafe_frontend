import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus, Image as ImageIcon, Save, Eye, Wand2, HelpCircle, X, Trash2, Image, Star, TagIcon } from "lucide-react";
import type { QuizbookDetail } from "@/features/quizbook/types";
import { getQuizbook } from "@/features/quizbook/api";

type QuizType = "MCQ" | "OX" | "SA";
interface ChoiceItem { id: string; text: string; }
interface NewQuizForm {
  type: QuizType;
  question: string;
  image?: string | null;
  choices: ChoiceItem[];
  correctIndex: number | null;
  correctBool?: boolean | null;
  shortAnswer?: string;
  explanation?: string;
}
interface QuizSavedItem { id: string; form: NewQuizForm; }

const uid = () => Math.random().toString(36).slice(2, 10);
const initialForm: NewQuizForm = {
  type: "MCQ",
  question: "",
  image: null,
  choices: [0, 1, 2, 3].map(() => ({ id: uid(), text: "" })),
  correctIndex: 0,
  explanation: "",
  correctBool: true,
  shortAnswer: "",
};

const DIFF_LABEL: Record<QuizbookDetail["difficulty"], string> = {
  EASY: "쉬움",
  MEDIUM: "보통",
  HARD: "어려움",
}

const diffClassMap: Record<string, string> = {
  쉬움: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  보통: "bg-amber-50 text-amber-700 ring-amber-200",
  어려움: "bg-rose-50 text-rose-700 ring-rose-200",
};


export default function QuizEditPage() {
  const [form, setForm] = useState<NewQuizForm>(initialForm);
  const [items, setItems] = useState<QuizSavedItem[]>([]);
  const [book, setBook] = useState<QuizbookDetail | null>(null);
  const [loadingBook, setLoadingBook] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const { id } = useParams<{ id: string }>();
  const bookId = Number(id)
  const nav = useNavigate();

  const totalTime = useMemo(() => items.length, [items.length]);

  const onChangeType = (t: QuizType) => {
    setForm((prev) => {
      if (t === "MCQ") {
        return { ...prev, type: t, choices: [0, 1, 2, 3].map(() => ({ id: uid(), text: "" })), correctIndex: 0 };
      }
      if (t === "OX") return { ...prev, type: t, correctBool: true };
      return { ...prev, type: t, shortAnswer: "" };
    });
  };

  const onUploadImage = async (file: File) => {
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, image: reader.result as string }));
    reader.readAsDataURL(file);
  };

  const addQuestion = () => {
    if (!form.question.trim()) return alert("질문을 입력하세요.");
    if (form.type === "MCQ" && (!form.choices.every((c) => c.text.trim()) || form.correctIndex == null))
      return alert("객관식 문제의 선택지와 정답을 입력하세요.");
    if (form.type === "SA" && !form.shortAnswer?.trim()) return alert("주관식 정답을 입력하세요.");

    const saved: QuizSavedItem = { id: uid(), form };
    setItems((arr) => [...arr, saved]);
    setForm({ ...initialForm });
  };

  const removeItem = (id: string) => setItems((arr) => arr.filter((i) => i.id !== id));

  const onSave = async () => {
    if (items.length === 0) return alert("추가된 퀴즈가 없습니다.");
    setSaving(true);
    await new Promise((r) => setTimeout(r, 600));
    setSaving(false);
    alert(`${items.length}개의 퀴즈가 저장되었습니다.`);
  };

  const handlePreviewClick = () => {
    nav(`/preview`);
  };

  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoadingBook(true);
      try {
        const res = await getQuizbook(bookId);
        if (!res.success || !res.data) throw new Error(res.message || "퀴즈북 정보를 가져오지 못했습니다.");
        setBook(res.data);
      } catch (e) {
        console.error(e);
        alert("퀴즈북 정보를 가져오지 못했습니다.");
      } finally {
        setLoadingBook(false);
      }
    })();
  }, [bookId])

  return (
    <div className="mx-auto max-w-[1200px] p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold break-words">
            {loadingBook ? "불러오는 중..." : (book?.title ?? "-")}
          </h1>

          <p className="mt-1 text-sm text-gray-500 break-words">
            {book?.description || ""}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {book && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ring-1 ring-inset ${diffClassMap[book.difficulty] || ""}`}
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
                <TagIcon className="h-3.5 w-3.5" />
                #{t}
              </span>
            ))}
          </div>
        </div>
        <button
          onClick={() => alert("AI로 퀴즈를 생성합니다 (미구현)")}
          className="inline-flex items-center gap-2 rounded-xl border border-[#A942DD]/30 bg-[#A942DD]/10 px-3 py-2 text-[#A942DD] hover:bg-[#A942DD]/20"
        >
          <Wand2 className="h-4 w-4" /> AI 퀴즈 생성
        </button>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <motion.div layout className="col-span-12 rounded-2xl border border-[#A942DD]/30 bg-white/70 p-5 shadow-sm md:col-span-8">
          <h2 className="mb-4 text-lg font-semibold">새 퀴즈 추가</h2>

          <div className="mb-4 grid grid-cols-3 gap-3">
            <TypeChip full active={form.type === "MCQ"} onClick={() => onChangeType("MCQ")}>
              객관식
            </TypeChip>
            <TypeChip full active={form.type === "OX"} onClick={() => onChangeType("OX")}>
              OX
            </TypeChip>
            <TypeChip full active={form.type === "SA"} onClick={() => onChangeType("SA")}>
              주관식
            </TypeChip>
          </div>

          <label className="mb-1 block text-sm font-medium text-gray-700">질문</label>
          <input
            id="question-input"
            value={form.question}
            onChange={(e) => setForm((f) => ({ ...f, question: e.target.value }))}
            placeholder="퀴즈 질문을 입력하세요"
            className="mb-4 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 outline-none ring-[#A942DD]/40 focus:ring"
          />

          <div className="mb-4">
            <label className="mb-1 block text-sm font-medium text-gray-700">문제 이미지 (선택사항)</label>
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
                  <img src={form.image} alt="preview" className="h-16 w-24 rounded-md object-cover" />
                  <button
                    className="absolute -right-2 -top-2 rounded-full bg-white p-1 shadow"
                    onClick={() => setForm((f) => ({ ...f, image: null }))}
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

          {form.type === "MCQ" && (
            <div className="mb-4">
              <label className="mb-2 block text-sm font-medium text-gray-700">선택지</label>
              <div className="space-y-2">
                {form.choices.map((c, idx) => (
                  <label key={c.id} className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="correct"
                      checked={form.correctIndex === idx}
                      onChange={() => setForm((f) => ({ ...f, correctIndex: idx }))}
                      className="accent-[#A942DD]"
                    />
                    <input
                      value={c.text}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          choices: f.choices.map((cc, i) => (i === idx ? { ...cc, text: e.target.value } : cc)),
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
              <label className="mb-2 block text-sm font-medium text-gray-700">정답 선택</label>
              <div className="mb-4 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, correctBool: true }))}
                  className={`rounded-lg px-4 py-2 ${form.correctBool ? "bg-green-500 text-white" : "bg-white text-gray-700 border border-gray-200"
                    }`}
                >
                  O
                </button>
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, correctBool: false }))}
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

          {form.type === "SA" && (
            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium text-gray-700">정답(주관식)</label>
              <input
                value={form.shortAnswer}
                onChange={(e) => setForm((f) => ({ ...f, shortAnswer: e.target.value }))}
                placeholder="정답을 입력하세요"
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 outline-none ring-[#A942DD]/40 focus:ring"
              />
            </div>
          )}

          <div className="mb-6">
            <label className="mb-1 block text-sm font-medium text-gray-700">해설 (선택사항)</label>
            <textarea
              value={form.explanation}
              onChange={(e) => setForm((f) => ({ ...f, explanation: e.target.value }))}
              rows={4}
              placeholder="정답에 대한 해설을 입력하세요"
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 outline-none ring-[#A942DD]/40 focus:ring"
            />
          </div>

          <div className="flex justify-end">
            <button
              onClick={addQuestion}
              className="inline-flex items-center gap-2 rounded-xl bg-[#A942DD] px-4 py-2 text-white shadow hover:bg-[#912acc]"
            >
              <Plus className="h-4 w-4" /> 퀴즈 추가
            </button>
          </div>
        </motion.div>

        <div className="col-span-12 md:col-span-4">
          <div className="sticky top-6 rounded-2xl border border-[#A942DD]/30 bg-white/70 p-5 shadow-sm">
            <h3 className="text-lg font-semibold">퀴즈 목록</h3>

            {items.length === 0 ? (
              <div className="mt-6 grid place-items-center rounded-xl border border-dashed border-gray-200 p-6 text-center">
                <HelpCircle className="h-8 w-8 text-gray-400" />
                <p className="mt-2 text-sm text-gray-500">아직 퀴즈가 없습니다.<br />첫 번째 퀴즈를 추가해보세요!</p>
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {items.map((it, idx) => (
                  <li key={it.id} className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-medium text-gray-600">{idx + 1}번</span>
                        <span className="rounded-md bg-gray-100 px-2 py-[2px] text-xs font-medium text-gray-700">
                          {it.form.type === "MCQ" && "객관식"}
                          {it.form.type === "OX" && "OX"}
                          {it.form.type === "SA" && "주관식"}
                        </span>
                        {it.form.image && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#2563EB]/10 px-2 py-[2px] text-xs text-[#2563EB]">
                            <Image className="h-3 w-3" /> 이미지
                          </span>
                        )}
                      </div>
                      <button
                        className="rounded-md p-1 text-gray-400 hover:text-red-600"
                        onClick={() => removeItem(it.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-2 text-sm text-gray-800">{it.form.question}</p>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-6 rounded-xl bg-gray-50 p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">총 퀴즈 수</span>
                <span className="font-semibold">{items.length}개</span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-gray-500">예상 소요 시간</span>
                <span className="font-semibold">{totalTime}분</span>
              </div>
            </div>

            <div className="mt-4 grid gap-3">
              <button
                disabled={items.length === 0}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#A942DD]/30 bg-[#A942DD]/10 px-4 py-2 text-[#A942DD] hover:bg-[#A942DD]/20 disabled:opacity-60"
                onClick={handlePreviewClick}
              >
                <Eye className="h-4 w-4" /> 미리보기
              </button>
              <button
                onClick={onSave}
                disabled={saving}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#A942DD] px-4 py-2 font-medium text-white shadow hover:bg-[#912acc] disabled:opacity-60"
              >
                <Save className="h-4 w-4" /> {saving ? "저장 중..." : "저장하기"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TypeChip({ active, onClick, children, full }: { active?: boolean; onClick?: () => void; children: React.ReactNode; full?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl px-5 py-2 text-sm font-medium transition w-full ${active ? "bg-[#A942DD] text-white shadow" : "bg-white text-gray-700 ring-1 ring-inset ring-gray-200 hover:bg-gray-50"
        }`}
    >
      {children}
    </button>
  );
}
