import { useState } from 'react'
import { Wand2 } from 'lucide-react'
import { generateAiQuizzes } from '@/features/quiz/edit/api'
import type { QuizItemDTO } from '@/features/quiz/edit/types'

interface AiQuizGeneratorButtonProps {
    // 선택한 퀴즈들을 퀴즈북에 실제로 추가하는 로직은 부모에서 처리
    onAddQuizzes: (quizzes: QuizItemDTO[]) => Promise<void> | void
}

export function AiQuizGeneratorButton({ onAddQuizzes }: AiQuizGeneratorButtonProps) {
    // 1단계 다이얼로그 (입력)
    const [inputOpen, setInputOpen] = useState(false)
    const [prompt, setPrompt] = useState('')
    const [referenceUrl, setReferenceUrl] = useState('')
    const [count, setCount] = useState(5)
    const [loading, setLoading] = useState(false)
    const [promptError, setPromptError] = useState(false)

    // 2단계 다이얼로그 (결과)
    const [resultOpen, setResultOpen] = useState(false)
    const [generated, setGenerated] = useState<QuizItemDTO[]>([])
    const [selectedIndexes, setSelectedIndexes] = useState<number[]>([])
    const [saving, setSaving] = useState(false)

    const openInputDialog = () => {
        setInputOpen(true)
    }

    const closeInputDialog = () => {
        if (loading) return
        setInputOpen(false)
    }

    const closeResultDialog = () => {
        if (saving) return
        setResultOpen(false)
    }

    // AI 퀴즈 생성 요청
    const handleGenerate = async () => {
        if (!prompt && !referenceUrl) {
            setPromptError(true)
            return
        }

        try {
            setLoading(true)
            setPromptError(false)
            const data = await generateAiQuizzes({
                prompt: prompt,
                url: referenceUrl || undefined,
                questionCount: count,
            })

            setGenerated(data.quizzes)
            setSelectedIndexes([])
            setInputOpen(false)
            setResultOpen(true)
        } catch (e) {
            console.error(e)
            alert('AI 퀴즈 생성에 실패했습니다. 잠시 후 다시 시도해주세요.')
        } finally {
            setLoading(false)
        }
    }

    // 결과 다이얼로그: 개별 선택 토글
    const toggleSelect = (index: number) => {
        setSelectedIndexes((prev) =>
            prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
        )
    }

    // 전체 선택 / 해제
    const toggleSelectAll = () => {
        if (selectedIndexes.length === generated.length) {
            setSelectedIndexes([])
        } else {
            setSelectedIndexes(generated.map((_, idx) => idx))
        }
    }

    // 선택한 퀴즈들을 부모로 넘김
    const handleAddSelected = async () => {
        if (selectedIndexes.length === 0) return

        const selectedQuizzes = selectedIndexes.map((idx) => generated[idx])

        try {
            setSaving(true)
            await onAddQuizzes(selectedQuizzes)

            alert(`${selectedIndexes.length}개의 퀴즈가 퀴즈북에 추가되었습니다.`)
            setResultOpen(false)
            setGenerated([])
            setSelectedIndexes([])
        } catch (e) {
            console.error(e)
            alert('퀴즈 추가 중 오류가 발생했습니다.')
        } finally {
            setSaving(false)
        }
    }

    const allSelected =
        generated.length > 0 && selectedIndexes.length === generated.length


    const renderQuizDetail = (quiz: QuizItemDTO) => {
        const body = quiz.body; // 한번 변수로 빼주기

        switch (body.type) {
            case "MULTIPLE_CHOICE":
                // 여기서 body는 QuizBodyMCQ 로 좁혀짐
                return (
                    <ol className="mb-2 ml-4 list-decimal space-y-1 text-gray-700">
                        {body.choices.map((choice, idx) => (
                            <li
                                key={idx}
                                className={
                                    idx === body.answerIndex
                                        ? "font-semibold text-emerald-600"
                                        : undefined
                                }
                            >
                                {choice}
                            </li>
                        ))}
                    </ol>
                );

            case "OX":
                // 여기서는 body가 QuizBodyOX
                return (
                    <p className="mb-2 text-gray-700">
                        정답:{" "}
                        <span className="font-semibold">
                            {body.answer ? "O" : "X"}
                        </span>
                    </p>
                );

            case "SHORT_ANSWER":
                // 여기서는 body가 QuizBodySA
                return (
                    <p className="mb-2 text-gray-700">
                        정답 예시:{" "}
                        <span className="font-semibold">{body.answer}</span>
                    </p>
                );
        }
    };

    return (
        <>
            {/* 기존 버튼 대체 */}
            <button
                onClick={openInputDialog}
                className="inline-flex items-center gap-2 rounded-xl border border-[#A942DD]/30 bg-[#A942DD]/10 px-3 py-2 text-[#A942DD] hover:bg-[#A942DD]/20"
            >
                <Wand2 className="h-4 w-4" /> AI 퀴즈 생성
            </button>

            {/* 1단계: AI 퀴즈 생성 다이얼로그 */}
            {inputOpen && (
                <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
                    <div className="relative w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl">
                        <button
                            className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
                            onClick={closeInputDialog}
                            disabled={loading}
                        >
                            ✕
                        </button>

                        <h2 className="mb-1 text-xl font-semibold">AI 퀴즈 생성</h2>
                        <p className="mb-6 text-sm text-gray-500">
                            링크나 프롬프트를 입력하여 자동으로 퀴즈를 생성하세요.
                        </p>

                        {/* 프롬프트 */}
                        <div className="mb-4">
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                              프롬프트
                            </label>
                            <textarea
                              value={prompt}
                              onChange={(e) => {
                                setPrompt(e.target.value)
                                if (promptError) setPromptError(false)
                              }}
                              rows={3}
                              placeholder="예: 한국사 조선시대에 대한 퀴즈를 만들어주세요."
                              className={`w-full resize-none rounded-lg border px-3 py-2 text-sm outline-none ${
                                promptError
                                  ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500'
                                  : 'focus:border-[#A942DD] focus:ring-1 focus:ring-[#A942DD]'
                              }`}
                            />
                            {promptError && (
                              <p className="mt-1 text-xs text-red-500">
                                프롬프트 입력은 필수입니다.
                              </p>
                            )}
                            {!promptError && (
                              <p className="mt-1 text-xs text-gray-400">
                                어떤 주제의 퀴즈를 만들고 싶은지 자세히 설명해 주세요.
                              </p>
                            )}
                        </div>

                        {/* 참고 링크 */}
                        <div className="mb-4">
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                                참고 링크 (선택사항)
                            </label>
                            <input
                                type="url"
                                value={referenceUrl}
                                onChange={(e) => setReferenceUrl(e.target.value)}
                                placeholder="https://example.com/article"
                                className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-[#A942DD] focus:ring-1 focus:ring-[#A942DD]"
                            />
                            <p className="mt-1 text-xs text-gray-400">
                                웹페이지 링크를 입력하면 해당 내용을 기반으로 퀴즈를 생성합니다.
                            </p>
                        </div>

                        {/* 생성 문제 수 */}
                        <div className="mb-2">
                            <div className="mb-1 flex items-center justify-between">
                                <span className="text-sm font-medium text-gray-700">
                                    생성할 문제 수
                                </span>
                                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700">
                                    {count}개
                                </span>
                            </div>
                            <input
                                type="range"
                                min={1}
                                max={20}
                                value={count}
                                onChange={(e) => setCount(Number(e.target.value))}
                                className="w-full"
                            />
                            <p className="mt-1 text-xs text-gray-400">
                                1개부터 20개까지 선택 가능합니다.
                            </p>
                        </div>

                        {/* 안내 */}
                        <div className="mt-4 rounded-xl bg-[#F9F5FF] p-3 text-xs text-gray-600">
                            <p className="mb-1 font-semibold">AI 퀴즈 생성 안내</p>
                            <ul className="list-disc space-y-0.5 pl-4">
                                <li>링크와 프롬프트 중 하나 이상을 입력해주세요.</li>
                                <li>생성된 퀴즈를 검토한 후 원하는 문제만 선택할 수 있습니다.</li>
                                <li>객관식, OX, 주관식 문제가 랜덤으로 생성됩니다.</li>
                            </ul>
                        </div>

                        <div className="mt-6 flex justify-end gap-2">
                            <button
                                className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100"
                                onClick={closeInputDialog}
                                disabled={loading}
                            >
                                취소
                            </button>
                            <button
                                className="inline-flex items-center gap-2 rounded-lg bg-[#A942DD] px-4 py-2 text-sm font-medium text-white hover:bg-[#9333c9] disabled:cursor-not-allowed disabled:opacity-60"
                                onClick={handleGenerate}
                                disabled={loading}
                            >
                                {loading ? '생성 중…' : '퀴즈 생성하기'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* 로딩 오버레이 */}
            {loading && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                    <div className="flex flex-col items-center gap-6 rounded-2xl bg-white p-8 shadow-2xl">
                        {/* 애니메이션 로딩 아이콘 */}
                        <div className="relative h-20 w-20">
                            <div className="absolute inset-0 animate-spin rounded-full border-4 border-[#A942DD]/20"></div>
                            <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-[#A942DD]" style={{ animationDuration: '1s' }}></div>
                            <div className="absolute inset-2 animate-pulse rounded-full bg-[#A942DD]/10"></div>
                            <Wand2 className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 text-[#A942DD] animate-pulse" />
                        </div>

                        {/* 로딩 텍스트 */}
                        <div className="text-center">
                            <h3 className="mb-2 text-xl font-semibold text-gray-900">
                                AI 퀴즈 생성 중
                            </h3>
                            <p className="text-sm text-gray-500">
                                잠시만 기다려주세요...
                            </p>
                        </div>

                        {/* 프로그레스 바 */}
                        <div className="relative w-64 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                                className="absolute inset-0 bg-gradient-to-r from-[#A942DD] to-[#9333c9]"
                                style={{
                                    animation: 'progress 1.5s ease-in-out infinite',
                                }}
                            ></div>
                        </div>
                    </div>

                    <style>{`
                        @keyframes progress {
                            0% {
                                transform: translateX(-100%);
                            }
                            50% {
                                transform: translateX(0%);
                            }
                            100% {
                                transform: translateX(100%);
                            }
                        }
                    `}</style>
                </div>
            )}

            {/* 2단계: 결과 선택 다이얼로그 */}
            {resultOpen && (
                <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
                    <div className="relative flex h-[80vh] w-full max-w-3xl flex-col rounded-2xl bg-white p-6 shadow-xl">
                        <button
                            className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
                            onClick={closeResultDialog}
                            disabled={saving}
                        >
                            ✕
                        </button>

                        <h2 className="mb-1 text-xl font-semibold">AI 퀴즈 생성 완료</h2>
                        <p className="mb-4 text-sm text-gray-500">
                            원하는 문제를 선택해서 퀴즈북에 추가하세요.
                        </p>

                        {/* 전체 선택 */}
                        <div className="mb-3 flex items-center gap-2 border-b pb-2 text-sm">
                            <label className="flex cursor-pointer items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={allSelected}
                                    onChange={toggleSelectAll}
                                />
                                <span>전체 선택</span>
                            </label>
                            <span className="ml-auto text-xs text-gray-500">
                                {selectedIndexes.length} / {generated.length}개 선택됨
                            </span>
                        </div>

                        {/* 퀴즈 리스트 */}
                        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                            {generated.map((quiz, index) => {
                                const selected = selectedIndexes.includes(index)

                                return (
                                    <div
                                        key={index}
                                        className={`relative flex gap-3 rounded-xl border p-3 text-sm transition-colors ${selected
                                            ? 'border-[#A942DD] bg-[#F9F5FF]'
                                            : 'border-gray-200 bg-gray-50'
                                            }`}
                                    >
                                        <div className="pt-1">
                                            <input
                                                type="checkbox"
                                                checked={selected}
                                                onChange={() => toggleSelect(index)}
                                            />
                                        </div>

                                        <div className="flex-1">
                                            <div className="mb-1 flex items-center gap-2">
                                                <span className="text-xs font-semibold text-gray-500">
                                                    문제 {index + 1}
                                                </span>
                                                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-[#A942DD]">
                                                    {quiz.type === 'MULTIPLE_CHOICE'
                                                        ? '객관식'
                                                        : quiz.type === 'OX'
                                                            ? 'OX'
                                                            : '주관식'}
                                                </span>
                                            </div>

                                            <p className="mb-2 font-medium text-gray-900">
                                                {quiz.body.question}
                                            </p>


                                            {renderQuizDetail(quiz)}

                                            {quiz.explanation && (
                                                <p className="mt-1 text-xs text-gray-500">
                                                    해설: {quiz.explanation}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>

                        {/* 하단 버튼 */}
                        <div className="mt-4 flex justify-end gap-2">
                            <button
                                className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100"
                                onClick={closeResultDialog}
                                disabled={saving}
                            >
                                취소
                            </button>
                            <button
                                className="inline-flex items-center gap-2 rounded-lg bg-[#A942DD] px-4 py-2 text-sm font-medium text-white hover:bg-[#9333c9] disabled:cursor-not-allowed disabled:opacity-60"
                                onClick={handleAddSelected}
                                disabled={saving || selectedIndexes.length === 0}
                            >
                                {saving
                                    ? '추가 중…'
                                    : `선택한 퀴즈 추가 (${selectedIndexes.length}개)`}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
