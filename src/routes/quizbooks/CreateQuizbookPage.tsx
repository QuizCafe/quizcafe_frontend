// src/routes/quizbooks/CreateQuizbookPage.tsx
import { useMemo, useState, useCallback, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, Plus, X, Upload, Image as ImageIcon } from 'lucide-react';
import { postCreateQuizbook } from '@/features/quizbook/api';
import { uploadImage } from '@/features/images/api';
import type { Difficulty } from '@/features/quizbook/types';

function formatKoreanDate(d = new Date()) {
    return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`;
}

const DIFF_LABEL: Record<Difficulty, string> = {
    EASY: '쉬움',
    MEDIUM: '보통',
    HARD: '어려움',
};

export default function CreateQuizbookPage() {
    const nav = useNavigate();

    const [title, setTitle] = useState('');
    const [desc, setDesc] = useState('');
    const [difficulty, setDifficulty] = useState<Difficulty>('MEDIUM');
    const [tagInput, setTagInput] = useState('');
    const [tags, setTags] = useState<string[]>([]);

    // 이미지 관련 상태
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [imageS3Key, setImageS3Key] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);

    const [submitting, setSubmitting] = useState(false);

    const canSubmit = title.trim().length > 0 && !submitting;

    const difficultyBadgeClass = useMemo(() => {
        switch (difficulty) {
            case 'EASY':
                return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
            case 'HARD':
                return 'bg-rose-50 text-rose-700 border border-rose-200';
            default:
                return 'bg-amber-50 text-amber-700 border border-amber-200';
        }
    }, [difficulty]);

    /** ---------- 태그 ---------- */
    const addTag = useCallback((raw: string) => {
        const t = raw.trim();
        if (!t) return;
        setTags(prev => {
            if (prev.includes(t) || prev.length >= 10) return prev;
            return [...prev, t];
        });
        setTagInput('');
    }, []);

    const removeTag = useCallback((t: string) => {
        setTags(prev => prev.filter(x => x !== t));
    }, []);

    const onTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addTag(tagInput);
        }
    };

    /** ---------- 이미지 업로드 ---------- */
    const onSelectImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
            alert('JPEG, PNG 형식의 이미지만 업로드할 수 있습니다.');
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            alert('최대 10MB 이하의 이미지만 업로드할 수 있습니다.');
            return;
        }

        setUploading(true);
        try {
            const res = await uploadImage(file);
            setImageFile(file);
            setImageUrl(res.imageUrl);
            setImageS3Key(res.imageS3Key);
        } catch (err) {
            console.error(err);
            alert('이미지 업로드에 실패했습니다.');
        } finally {
            setUploading(false);
        }
    };

    /** ---------- 퀴즈북 생성 ---------- */
    const onSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!canSubmit) return;
        setSubmitting(true);
        try {
            const { data, message, err } = await postCreateQuizbook({
                title: title,
                description: desc || undefined,
                tags,
                difficulty,
                coverImageS3Key: imageS3Key ?? undefined,
            });
            if (err || !data) throw new Error(message || '생성 실패');
            nav(`/quizzes/${data.id}/edit`, { replace: true });
        } catch (err) {
            console.error(err);
            alert('퀴즈북 생성에 실패했습니다.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="mx-auto max-w-[1152px] px-6 py-8">
            <h1 className="text-2xl font-bold mb-2">새 퀴즈북 만들기</h1>
            <p className="text-sm text-gray-500 mb-6">퀴즈북의 기본 정보를 입력해주세요</p>

            <form onSubmit={onSubmit} className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
                {/* 좌측 폼 */}
                <section className="rounded-xl border bg-white shadow-sm p-6">
                    <h2 className="text-base font-semibold">퀴즈북 정보</h2>

                    {/* 제목 */}
                    <div className="mt-4">
                        <label className="text-sm font-medium">
                            퀴즈북 제목 <span className="text-rose-500">*</span>
                        </label>
                        <input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            maxLength={100}
                            placeholder="퀴즈북의 제목을 입력하세요"
                            className="mt-2 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#A942DD]/30"
                        />
                        <div className="mt-1 text-xs text-gray-400">{title.length}/100자</div>
                    </div>

                    {/* 설명 */}
                    <div className="mt-5">
                        <label className="text-sm font-medium">퀴즈북 설명</label>
                        <textarea
                            value={desc}
                            onChange={(e) => setDesc(e.target.value)}
                            maxLength={500}
                            placeholder="퀴즈북에 대한 설명을 입력하세요"
                            rows={5}
                            className="mt-2 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#A942DD]/30"
                        />
                        <div className="mt-1 text-xs text-gray-400">{desc.length}/500자</div>
                    </div>

                    {/* 썸네일 이미지 */}
                    <div className="mt-6">
                        <label className="text-sm font-medium">썸네일 이미지</label>
                        <div className="mt-2 flex flex-col gap-3">
                            {imageUrl ? (
                                <div className="relative w-60 h-36 overflow-hidden rounded-lg border">
                                    <img
                                        src={imageUrl}
                                        alt="썸네일 미리보기"
                                        className="w-full h-full object-cover"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setImageFile(null);
                                            setImageUrl(null);
                                            setImageS3Key(null);
                                        }}
                                        className="absolute top-1 right-1 bg-black/60 text-white text-xs px-1.5 py-0.5 rounded"
                                    >
                                        제거
                                    </button>
                                </div>
                            ) : (
                                <label className="w-60 h-36 border rounded-lg flex flex-col items-center justify-center text-gray-400 hover:bg-gray-50 cursor-pointer">
                                    {uploading ? (
                                        <span className="text-sm">업로드 중...</span>
                                    ) : (
                                        <>
                                            <Upload className="w-6 h-6 mb-1" />
                                            <span className="text-xs">이미지 선택</span>
                                        </>
                                    )}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={onSelectImage}
                                        className="hidden"
                                    />
                                </label>
                            )}
                        </div>
                        <p className="mt-1 text-xs text-gray-400">JPEG, PNG / 최대 10MB</p>
                    </div>

                    {/* 난이도 */}
                    <div className="mt-6">
                        <label className="text-sm font-medium">난이도</label>
                        <div className="mt-2 grid grid-cols-3 gap-3">
                            {(['EASY', 'MEDIUM', 'HARD'] as Difficulty[]).map((d) => {
                                const active = difficulty === d;
                                const base =
                                    'flex items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm transition';
                                const on =
                                    d === 'EASY'
                                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                                        : d === 'HARD'
                                            ? 'border-rose-300 bg-rose-50 text-rose-800'
                                            : 'border-amber-300 bg-amber-50 text-amber-800';
                                const off = 'border-gray-200 text-gray-600 hover:bg-gray-50';
                                return (
                                    <button
                                        type="button"
                                        key={d}
                                        onClick={() => setDifficulty(d)}
                                        className={`${base} ${active ? on : off}`}
                                        aria-pressed={active}
                                    >
                                        <Star className="h-4 w-4" />
                                        {DIFF_LABEL[d]}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* 태그 */}
                    <div className="mt-6">
                        <label className="text-sm font-medium">태그</label>
                        <div className="mt-2 flex gap-2">
                            <input
                                value={tagInput}
                                onChange={(e) => setTagInput(e.target.value)}
                                onKeyDown={onTagKeyDown}
                                placeholder="태그를 입력하고 Enter를 누르세요"
                                className="flex-1 rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#A942DD]/30"
                            />
                            <button
                                type="button"
                                onClick={() => addTag(tagInput)}
                                className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm bg-white hover:bg-gray-50"
                            >
                                <Plus className="h-4 w-4" />
                                추가
                            </button>
                        </div>
                        <p className="mt-1 text-xs text-gray-400">태그는 최대 10개까지 추가할 수 있습니다</p>

                        {tags.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                                {tags.map((t) => (
                                    <span
                                        key={t}
                                        className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs bg-gray-50"
                                    >
                                        #{t}
                                        <button
                                            type="button"
                                            onClick={() => removeTag(t)}
                                            aria-label={`${t} 태그 제거`}
                                            className="ml-1 rounded-full p-0.5 hover:bg-gray-100"
                                        >
                                            <X className="h-3.5 w-3.5" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                {/* 우측 미리보기 */}
                <aside className="rounded-xl border bg-white shadow-sm p-6 h-fit">
                    <h3 className="text-base font-semibold mb-4">미리보기</h3>

                    <div className="space-y-3">
                        {imageUrl ? (
                            <img
                                src={imageUrl}
                                alt="미리보기 썸네일"
                                className="w-full h-40 object-cover rounded-lg border"
                            />
                        ) : (
                            <div className="w-full h-40 rounded-lg border flex items-center justify-center text-gray-300">
                                <ImageIcon className="w-8 h-8" />
                            </div>
                        )}

                        <div>
                            <div className="text-xs text-gray-500">퀴즈북 제목</div>
                            <div className="mt-1 text-sm font-medium">{title || ' '}</div>
                            <div className="mt-1 text-xs text-gray-400">
                                {desc ? desc : '퀴즈북 설명이 여기에 표시됩니다.'}
                            </div>
                        </div>

                        <span
                            className={`inline-flex w-min items-center gap-1 rounded-md px-2 py-1 text-xs ${difficultyBadgeClass}`}
                        >
                            <Star className="h-3.5 w-3.5" />
                            {DIFF_LABEL[difficulty]}
                        </span>

                        <dl className="mt-2 grid grid-cols-2 gap-y-2 text-sm">
                            <dt className="text-gray-500">문제 수</dt>
                            <dd className="text-right">0개</dd>
                            <dt className="text-gray-500">예상 소요 시간</dt>
                            <dd className="text-right">-분</dd>
                            <dt className="text-gray-500">생성일</dt>
                            <dd className="text-right">{formatKoreanDate()}</dd>
                        </dl>

                        <button
                            type="submit"
                            disabled={!canSubmit}
                            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#A942DD] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                        >
                            <Plus className="h-4 w-4" />
                            퀴즈북 생성하기
                        </button>

                        <p className="text-[11px] text-gray-400 text-center">
                            생성 후 퀴즈를 추가할 수 있습니다.
                        </p>
                    </div>
                </aside>
            </form>
        </div>
    );
}
