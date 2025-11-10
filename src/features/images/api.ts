// src/features/quizbook/uploadImage.ts
import { api } from '@/lib/api';
import type { ApiResponse } from '@/types/api';

export async function uploadImage(file: File) {
    const formData = new FormData();
    formData.append('image', file);

    const res = await api<ApiResponse<{ imageS3Key: string; imageUrl: string }>>('/web/images', {
        method: 'POST',
        body: formData,
    });

    if (res.err || !res.data) {
        throw new Error(res.message || '이미지 업로드 실패');
    }

    return res.data;
}
