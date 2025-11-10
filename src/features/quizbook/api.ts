import { api } from '@/lib/api';
import type { CreateQuizbookReq, Quizbook, QuizbookDetail, QuizbookId } from './types';
import type { ApiResponse } from '@/types/api';

export async function postCreateQuizbook(body: CreateQuizbookReq) {
    return api<ApiResponse<QuizbookId>>('/web/quiz-books', {
        method: 'POST',
        body: JSON.stringify(body),
    });
}

export async function getQuizbook(id: number) {
    return api<ApiResponse<QuizbookDetail>>(`/web/quiz-books/${id}`, {
        method: 'GET',

    })
}
