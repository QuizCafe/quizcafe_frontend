// src/routes/quizbooks/CreateQuizbookPage.tsx
import { useMemo, useState, useCallback, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, X, Upload, Image as ImageIcon } from 'lucide-react';
import { postCreateQuizbook } from '@/features/quizbook/api';
import { uploadImage } from '@/features/images/api';
import type { DifficultyUI } from '@/features/quizbook/types';
import { toApiDifficulty } from '@/features/quizbook/types';

function formatKoreanDate(d = new Date()) {
    return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`;
}

export default function CreateQuizbookPage() {
    const nav = useNavigate();

    const [title, setTitle] = useState('');
    const [desc, setDesc] = useState('');
    const [difficulty, setDifficulty] = useState<DifficultyUI>('보통');
    const [tagInput, setTagInput] = useState('');
    const [tags, setTags] = useState<string[]>([]);

    // 이미지 관련 상태
    const [_imageFile, setImageFile] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [imageS3Key, setImageS3Key] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);

    const [submitting, setSubmitting] = useState(false);

    const canSubmit = title.trim().length > 0 && !submitting;

    const difficultyBadgeClass = useMemo(() => {
        switch (difficulty) {
            case '쉬움':
                return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
            case '어려움':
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
                difficulty: toApiDifficulty(difficulty),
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
        <div className="mx-auto max-w-[1200px] p-2">
            <div className="mb-6">
                <h1 className="text-2xl font-bold">새 퀴즈북 만들기</h1>
                <p className="mt-1 text-sm text-gray-500">퀴즈북의 기본 정보를 입력해주세요</p>
            </div>

            <form onSubmit={onSubmit} className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
                {/* 좌측 폼 */}
                <section className="rounded-2xl border border-[#A942DD]/30 bg-white/70 shadow-sm p-5">
                    <h2 className="text-lg font-semibold">퀴즈북 정보</h2>

                    {/* 제목 */}
                    <div className="mt-4">
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            퀴즈북 제목 <span className="text-rose-500">*</span>
                        </label>
                        <input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            maxLength={100}
                            placeholder="퀴즈북의 제목을 입력하세요"
                            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 outline-none ring-[#A942DD]/40 focus:ring"
                        />
                        <div className="mt-1 text-xs text-gray-400">{title.length}/100자</div>
                    </div>

                    {/* 설명 */}
                    <div className="mt-5">
                        <label className="mb-1 block text-sm font-medium text-gray-700">퀴즈북 설명</label>
                        <textarea
                            value={desc}
                            onChange={(e) => setDesc(e.target.value)}
                            maxLength={500}
                            placeholder="퀴즈북에 대한 설명을 입력하세요"
                            rows={5}
                            className="w-full resize-none rounded-lg border border-gray-200 bg-white px-3 py-2 outline-none ring-[#A942DD]/40 focus:ring"
                        />
                        <div className="mt-1 text-xs text-gray-400">{desc.length}/500자</div>
                    </div>

                    {/* 썸네일 이미지 */}
                    <div className="mt-6">
                        <label className="mb-1 block text-sm font-medium text-gray-700">썸네일 이미지</label>
                        <div className="mt-2 flex flex-col gap-3">
                            {imageUrl ? (
                                <div className="relative w-60 h-36 overflow-hidden rounded-lg border border-gray-200">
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
                                        className="absolute top-2 right-2 rounded-full bg-white p-1 shadow"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                </div>
                            ) : (
                                <label className="w-60 h-36 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-400 hover:border-[#A942DD]/50 hover:bg-[#A942DD]/5 cursor-pointer transition">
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
                        <label className="mb-1 block text-sm font-medium text-gray-700">난이도</label>
                        <div className="mt-2 grid grid-cols-3 gap-3">
                            {(['쉬움', '보통', '어려움'] as DifficultyUI[]).map((d) => {
                                const active = difficulty === d;
                                const base =
                                    'flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ring-1 ring-inset';
                                const on =
                                    d === '쉬움'
                                        ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                                        : d === '어려움'
                                            ? 'bg-rose-50 text-rose-700 ring-rose-200'
                                            : 'bg-amber-50 text-amber-700 ring-amber-200';
                                const off = 'bg-white text-gray-700 ring-gray-200 hover:bg-gray-50';
                                return (
                                    <button
                                        type="button"
                                        key={d}
                                        onClick={() => setDifficulty(d)}
                                        className={`${base} ${active ? on : off}`}
                                        aria-pressed={active}
                                    >
                                        {d}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* 태그 */}
                    <div className="mt-6">
                        <label className="mb-1 block text-sm font-medium text-gray-700">태그</label>
                        <div className="mt-2 flex gap-2">
                            <input
                                value={tagInput}
                                onChange={(e) => setTagInput(e.target.value)}
                                onKeyDown={onTagKeyDown}
                                placeholder="태그를 입력하고 Enter를 누르세요"
                                className="flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none ring-[#A942DD]/40 focus:ring"
                            />
                            <button
                                type="button"
                                onClick={() => addTag(tagInput)}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#A942DD]/30 bg-white px-3 py-2 text-sm text-[#A942DD] hover:bg-[#A942DD]/10"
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
                                        className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-700"
                                    >
                                        #{t}
                                        <button
                                            type="button"
                                            onClick={() => removeTag(t)}
                                            aria-label={`${t} 태그 제거`}
                                            className="ml-1 rounded-full p-0.5 hover:bg-gray-200"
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
                <aside className="rounded-2xl border border-[#A942DD]/30 bg-white/70 shadow-sm p-5 h-fit sticky top-6">
                    <h3 className="text-lg font-semibold mb-4">미리보기</h3>

                    <div className="space-y-4">
                        {imageUrl ? (
                            <img
                                src={imageUrl}
                                alt="미리보기 썸네일"
                                className="w-full h-40 object-cover rounded-lg border border-gray-200"
                            />
                        ) : (
                            <div className="w-full h-40 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-300">
                                <ImageIcon className="w-8 h-8" />
                            </div>
                        )}

                        <div>
                            <div className="text-xs text-gray-500 mb-1">퀴즈북 제목</div>
                            <div className="text-sm font-semibold text-gray-900">{title || '제목을 입력하세요'}</div>
                            <div className="mt-2 text-xs text-gray-500 leading-relaxed">
                                {desc ? desc : '퀴즈북 설명이 여기에 표시됩니다.'}
                            </div>
                        </div>

                        <span
                            className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs ring-1 ring-inset ${difficultyBadgeClass}`}
                        >
                            {difficulty}
                        </span>

                        {tags.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                                {tags.map((t) => (
                                    <span
                                        key={t}
                                        className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-700"
                                    >
                                        #{t}
                                    </span>
                                ))}
                            </div>
                        )}

                        <div className="rounded-xl bg-gray-50 p-4">
                            <dl className="grid grid-cols-2 gap-y-2 text-sm">
                                <dt className="text-gray-500">문제 수</dt>
                                <dd className="text-right font-semibold">0개</dd>
                                <dt className="text-gray-500">예상 소요 시간</dt>
                                <dd className="text-right font-semibold">-분</dd>
                                <dt className="text-gray-500">생성일</dt>
                                <dd className="text-right font-semibold">{formatKoreanDate()}</dd>
                            </dl>
                        </div>

                        <button
                            type="submit"
                            disabled={!canSubmit}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#A942DD] px-4 py-2 font-medium text-white shadow hover:bg-[#912acc] disabled:opacity-50 disabled:cursor-not-allowed"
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
